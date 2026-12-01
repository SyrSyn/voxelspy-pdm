import { getStorage } from '../src/integrations/storage/storage.server'
import { expect, test } from '@playwright/test'
import { createHash, randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { boxStl, crossingStl, degenerateStl } from './fixtures/models'
import { cuboidStep } from './fixtures/step'
import { fixture, digest, login, createWorkspace, post, upload } from './helpers'

if (process.env.PDM_TEST_ALLOW_MUTATIONS !== 'isolated-local-fixtures') throw new Error('Browser mutations require the explicitly marked isolated fixture environment.')

test.beforeEach(({page})=>{page.setDefaultTimeout(30000)})

async function objectInventory() { const result = await getStorage().listObjects({ prefix: "revisions/", limit: 1000 }); return result }

test('private immutable revision and review journey with owner, editor, viewer and outsider', async ({ page, browser, baseURL }, testInfo) => {
  test.setTimeout(180000)
  const id = randomUUID().slice(0, 8)
  const offOrigin: string[] = []; const pageErrors: string[] = []
  page.on('request', request => { if (new URL(request.url()).origin !== baseURL) offOrigin.push(request.url()) })
  page.on('pageerror', error => pageErrors.push(error.message))
  await login(page, `owner-${id}@example.invalid`)
  await createWorkspace(page, `Review ${id}`, `review-${id}`)
  await page.getByLabel('New project name', { exact: true }).fill('Model review')
  await page.getByRole('button', { name: 'Create project', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Model review', exact: true })).toBeVisible()
  let state = await (await page.request.get('/api/pdm/state')).json()
  const workspaceId = state.workspaceId as string; const projectId = state.selectedProject.id as string
  await page.getByText('Add an immutable revision', { exact: true }).click()
  await page.getByLabel('Local model file', { exact: true }).setInputFiles({ name: 'baseline.stl', mimeType: 'model/stl', buffer: Buffer.from(fixture) })
  await expect(page.getByText(digest(fixture), { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Upload and create revision', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('Immutable revision created')
  state = await (await page.request.get(`/api/pdm/state?workspaceId=${workspaceId}&projectId=${projectId}`)).json()
  expect(state.revisions).toHaveLength(1)
  const baseline = state.revisions[0]
  expect(baseline.digest).toBe(digest(fixture))
  const candidateBytes = fixture.replaceAll('10', '12')
  const candidateKey = randomUUID()
  const candidateResponse = await page.request.post(`/api/pdm/revisions?projectId=${projectId}&parentId=${baseline.id}`, { headers: { origin: baseURL!, 'content-type': 'application/octet-stream', 'x-model-name': 'candidate.stl', 'x-request-key': candidateKey, 'x-expected-digest': digest(candidateBytes) }, data: Buffer.from(candidateBytes) })
  expect(candidateResponse.status()).toBe(201)
  const candidate = await candidateResponse.json()
  const configuredLimit=(await(await page.request.get(`/api/pdm/state?workspaceId=${workspaceId}&projectId=${projectId}`)).json()).limits.revisionCount
  if(configuredLimit>64)throw new Error('Quota acceptance requires an isolated fixture allowance of at most64 revisions.')
  for(let index=2;index<configuredLimit;index++){const fill=await upload(page.request,baseURL!,projectId,`quota-${index}.stl`,fixture);expect(fill.status()).toBe(201)}
  const objectsAfterPair = await objectInventory()
  const replay = await page.request.post(`/api/pdm/revisions?projectId=${projectId}&parentId=${baseline.id}`, { headers: { origin: baseURL!, 'content-type': 'application/octet-stream', 'x-model-name': 'candidate.stl', 'x-request-key': candidateKey, 'x-expected-digest': digest(candidateBytes) }, data: Buffer.from(candidateBytes) })
  expect(replay.status()).toBe(200)
  expect((await replay.json()).id).toBe(candidate.id)
  expect(await objectInventory()).toEqual(objectsAfterPair)
  const wrongDigest = await upload(page.request, baseURL!, projectId, 'candidate.stl', candidateBytes, candidateKey, { 'x-expected-digest': '0'.repeat(64) })
  expect(wrongDigest.status()).toBe(409)
  expect(await objectInventory()).toEqual(objectsAfterPair)
  const overQuota = await upload(page.request, baseURL!, projectId, 'over-quota.stl', fixture)
  expect(overQuota.status()).toBe(409)
  expect(await objectInventory()).toEqual(objectsAfterPair)

  await page.reload()
  await page.getByRole('radio', { name: `Baseline baseline.stl ${baseline.id.slice(0, 8)}`, exact: true }).check()
  await page.getByRole('radio', { name: `Candidate candidate.stl ${candidate.id.slice(0, 8)}`, exact: true }).check()
  await page.getByText('Legacy review comparison', { exact: true }).click()
  await page.getByRole('button', { name: 'Download pair and compare locally', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Local comparison evidence', exact: true })).toBeVisible({ timeout: 60000 })
  await page.getByRole('button', { name: 'Attach review evidence', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('Review evidence attached immutably')
  state = await (await page.request.get('/api/pdm/state')).json()
  const review = state.reviews[0]
  const report = await page.request.get(`/api/pdm/reviews/${review.id}/download`)
  expect(report.status()).toBe(200)
  const reportText = await report.text(); expect(digest(reportText)).toBe(review.digest)
  const evidence = JSON.parse(reportText)
  expect(evidence.baseline.revisionId).toBe(baseline.id)
  expect(evidence.candidate.revisionId).toBe(candidate.id)
  expect(evidence.baseline.provenance.sourceUnit).toBe('millimetre')
  expect(evidence.analysis.outcome.state).toBe('complete')
  await page.getByLabel(`Append comment to review ${review.id.slice(0,8)}`, { exact: true }).fill('Verified exact revision pair.')
  await page.getByRole('button', { name: 'Append comment', exact: true }).click()
  await expect(page.getByText('Verified exact revision pair.', { exact: true })).toBeVisible()

  // Real authenticated outsider: current membership gates each independent operation.
  const outsiderContext = await browser.newContext({ baseURL })
  const outsider = await outsiderContext.newPage()
  await login(outsider, `outsider-${id}@example.invalid`)
  expect((await outsider.request.get(`/api/pdm/state?workspaceId=${workspaceId}&projectId=${projectId}`)).status()).toBe(403)
  expect((await outsider.request.get(`/api/pdm/revisions/${baseline.id}/download`)).status()).toBe(403)
  expect((await outsider.request.get(`/api/pdm/reviews/${review.id}/download`)).status()).toBe(403)
  expect((await upload(outsider.request, baseURL!, projectId, 'forbidden.stl', fixture)).status()).toBe(403)
  expect((await post(outsider.request, baseURL!, `reviews?projectId=${projectId}`, evidence)).status()).toBe(403)
  expect(await objectInventory()).toEqual(objectsAfterPair)

  // Owner invitation creates a real verified Viewer membership via the native plugin.
  await page.getByText('Members and invitations (1)', { exact: true }).click()
  await page.getByLabel('Invite email', { exact: true }).fill(`outsider-${id}@example.invalid`)
  await page.getByRole('button', { name: 'Create invitation', exact: true }).click()
  const invitation = await page.getByLabel('Private invitation link', { exact: true }).inputValue()
  await outsider.goto(invitation)
  await outsider.getByRole('button', { name: 'Accept invitation', exact: true }).click()
  await expect(outsider.getByRole('heading', { name: 'Model review', exact: true })).toBeVisible()
  expect((await outsider.request.get(`/api/pdm/revisions/${baseline.id}/download`)).status()).toBe(200)
  expect((await upload(outsider.request, baseURL!, projectId, 'viewer-write.stl', fixture)).status()).toBe(403)
  expect((await post(outsider.request, baseURL!, `reviews?projectId=${projectId}`, evidence)).status()).toBe(403)

  // Membership revocation takes effect on the next direct request.
  await page.reload(); await page.getByText('Members and invitations (2)', { exact: true }).click()
  await page.getByRole('button', { name: 'Remove member', exact: true }).click()
  await expect.poll(async () => (await outsider.request.get(`/api/pdm/revisions/${baseline.id}/download`)).status()).toBe(403)
  await createWorkspace(outsider, `Foreign ${id}`, `foreign-${id}`)
  const foreignState = await (await outsider.request.get('/api/pdm/state')).json()
  const foreignProjectResponse = await post(outsider.request, baseURL!, 'projects', { workspaceId: foreignState.workspaceId, name: 'Foreign private model' })
  expect(foreignProjectResponse.status()).toBe(201)
  const foreignProject = await foreignProjectResponse.json()
  const foreignUpload = await upload(outsider.request, baseURL!, foreignProject.id, 'foreign.stl', fixture)
  expect(foreignUpload.status()).toBe(201)
  const foreignRevision = await foreignUpload.json()
  expect((await page.request.get(`/api/pdm/revisions/${foreignRevision.id}/download`)).status()).toBe(403)
  expect((await page.request.get(`/api/pdm/state?workspaceId=${foreignState.workspaceId}`)).status()).toBe(403)
  const foreignReference = structuredClone(evidence); foreignReference.candidate.revisionId = foreignRevision.id
  expect((await post(page.request, baseURL!, `reviews?projectId=${projectId}`, foreignReference)).status()).toBe(409)
  await outsiderContext.close()

  // A distinct Editor can add records but cannot manage membership or archive.
  const editorContext = await browser.newContext({ baseURL }); const editorPage = await editorContext.newPage()
  await login(editorPage, `editor-${id}@example.invalid`)
  await page.reload(); await page.getByText('Members and invitations (1)', { exact: true }).click()
  await page.getByLabel('Invite email', { exact: true }).fill(`editor-${id}@example.invalid`)
  await page.getByRole('combobox', { name: 'Access', exact: true }).selectOption('admin')
  await page.getByRole('button', { name: 'Create invitation', exact: true }).click()
  const editorInvitation = await page.getByLabel('Private invitation link', { exact: true }).inputValue()
  await editorPage.goto(editorInvitation); await editorPage.getByRole('button', { name: 'Accept invitation', exact: true }).click()
  await expect(editorPage.getByRole('heading', { name: 'Model review', exact: true })).toBeVisible()
  const editorProject = await post(editorPage.request, baseURL!, 'projects', { workspaceId, name: 'Editor model' })
  expect(editorProject.status()).toBe(201)
  expect((await upload(editorPage.request, baseURL!, (await editorProject.json()).id, 'editor.stl', fixture)).status()).toBe(201)
  const deniedAdmin = await editorPage.request.post('/api/auth/organization/invite-member', { headers: { origin: baseURL! }, data: { organizationId: workspaceId, email: `forbidden-${id}@example.invalid`, role: 'member' } })
  expect(deniedAdmin.status()).toBe(403)
  expect((await post(editorPage.request, baseURL!, 'archive', { projectId, archived: true, expectedVersion: 1 })).status()).toBe(403)
  await editorContext.close()
  const beforeArchive = await (await page.request.get(`/api/pdm/state?workspaceId=${workspaceId}&projectId=${projectId}`)).json()
  await page.getByRole('button', { name: 'Archive project', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Restore project', exact: true })).toBeVisible()
  expect((await post(page.request, baseURL!, 'archive', { projectId, archived: false, expectedVersion: beforeArchive.selectedProject.version })).status()).toBe(409)
  expect((await page.request.get(`/api/pdm/revisions/${baseline.id}/download`)).status()).toBe(200)
  expect((await upload(page.request, baseURL!, projectId, 'archived.stl', fixture)).status()).toBe(409)
  const afterArchive = await (await page.request.get(`/api/pdm/state?workspaceId=${workspaceId}&projectId=${projectId}`)).json()
  expect(afterArchive.revisions).toEqual(beforeArchive.revisions)
  expect(afterArchive.reviews).toEqual(beforeArchive.reviews)
  expect(afterArchive.comments).toEqual(beforeArchive.comments)
  await page.getByRole('button', { name: 'Restore project', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Archive project', exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
  expect(pageErrors).toEqual([])
  // Mailpit probes are test-only requests; all application page traffic remains same-origin.
  expect(offOrigin).toEqual([])
  await testInfo.attach('acceptance-summary', { body: JSON.stringify({ workspaceId, projectId, baselineId: baseline.id, candidateId: candidate.id, reviewId: review.id }), contentType: 'application/json' })
})

function gltfFixture(offset: number): string {
  const positions = new Float32Array([0,0,0,1,0,0,0,1,0])
  const indices = new Uint16Array([0,1,2])
  const bytes = Buffer.concat([Buffer.from(positions.buffer), Buffer.from(indices.buffer)])
  return JSON.stringify({asset:{version:'2.0'},buffers:[{uri:`data:application/octet-stream;base64,${bytes.toString('base64')}`,byteLength:bytes.length}],bufferViews:[{buffer:0,byteOffset:0,byteLength:36},{buffer:0,byteOffset:36,byteLength:6}],accessors:[{bufferView:0,componentType:5126,count:3,type:'VEC3',min:[0,0,0],max:[1,1,0]},{bufferView:1,componentType:5123,count:3,type:'SCALAR'}],meshes:[{primitives:[{attributes:{POSITION:0},indices:1}]}],nodes:[{mesh:0,translation:[0,0,offset]}],scenes:[{nodes:[0]}],scene:0})
}

test('embedded glTF provenance survives worker comparison and exact review attachment', async ({ page, baseURL }) => {
  test.setTimeout(180000)
  const id = randomUUID().slice(0,8)
  await login(page,`embedded-${id}@example.invalid`)
  await createWorkspace(page,`Embedded ${id}`,`embedded-${id}`)
  const initial = await (await page.request.get('/api/pdm/state')).json()
  const projectResponse = await post(page.request,baseURL!,'projects',{workspaceId:initial.workspaceId,name:'Embedded frames'})
  expect(projectResponse.status()).toBe(201)
  const project = await projectResponse.json()
  const rows=[]
  for(const [index,offset] of [0,0.01].entries()) {
    const response=await upload(page.request,baseURL!,project.id,`embedded-${index}.gltf`,gltfFixture(offset))
    expect(response.status()).toBe(201)
    const revision=await response.json(); expect(revision.provenance.sourceResolution).toEqual({unit:'embedded',axis:'embedded'}); rows.push(revision)
  }
  await page.reload()
  await page.getByRole('radio',{name:`Baseline embedded-0.gltf ${rows[0].id.slice(0,8)}`,exact:true}).check()
  await page.getByRole('radio',{name:`Candidate embedded-1.gltf ${rows[1].id.slice(0,8)}`,exact:true}).check()
  await page.getByText('Legacy review comparison', { exact: true }).click()
  await page.getByRole('button',{name:'Download pair and compare locally',exact:true}).click()
  await expect(page.getByRole('heading',{name:'Local comparison evidence',exact:true})).toBeVisible({timeout:60000})
  await page.getByRole('button',{name:'Attach review evidence',exact:true}).click()
  await expect(page.getByRole('status')).toContainText('Review evidence attached immutably')
  const state=await(await page.request.get('/api/pdm/state')).json()
  const evidence=await(await page.request.get(`/api/pdm/reviews/${state.reviews[0].id}/download`)).json()
  expect(evidence.trust).toEqual({kind:'client-submitted',computationVerified:false,sourceBindingsVerified:true})
  expect(evidence.baseline.provenance.sourceResolution).toEqual({unit:'embedded',axis:'embedded'})
  expect(evidence.candidate.provenance.sourceResolution).toEqual({unit:'embedded',axis:'embedded'})
  const tampered=structuredClone(evidence);tampered.baseline.warnings.push({code:'invented.warning',severity:'info',message:'Not from the importer'})
  expect((await post(page.request,baseURL!,`reviews?projectId=${project.id}`,tampered)).status()).toBe(409)
  const oversized=await page.request.post(`/api/pdm/reviews?projectId=${project.id}`,{headers:{origin:baseURL!,'content-type':'application/json'},data:Buffer.alloc(2*1024*1024+1,32)})
  expect(oversized.status()).toBe(413)
  const misleading=structuredClone(evidence); misleading.limitations=['Server certified']
  const submitted=await post(page.request,baseURL!,`reviews?projectId=${project.id}`,misleading);expect(submitted.status()).toBe(201)
  const stored=await(await page.request.get(`/api/pdm/reviews/${(await submitted.json()).id}/download`)).json()
  expect(stored.limitations.join(' ')).not.toContain('Server certified')
  expect(stored.limitations.join(' ')).toContain('did not recompute or certify')
})

test('failed database commit cleans only its newly generated object and history refuses mutation', async ({ page, baseURL }) => {
  test.setTimeout(180000)
  const {default:pg}=await import('pg')
  const operatorUrl=process.env.PDM_OPERATOR_DATABASE_URL
  const runtimeUrl=process.env.DATABASE_URL
  if(!operatorUrl || !runtimeUrl) throw new Error('Rollback qualification requires the verified isolated fixture database.')
  const pool=new pg.Pool({connectionString:operatorUrl})
  const id=randomUUID().slice(0,8)
  await login(page,`rollback-${id}@example.invalid`)
  await createWorkspace(page,`Rollback ${id}`,`rollback-${id}`)
  const initial=await(await page.request.get('/api/pdm/state')).json()
  const project=await(await post(page.request,baseURL!,'projects',{workspaceId:initial.workspaceId,name:'Rollback fixture'})).json()
  const before=await objectInventory()
  const constraint=`pdm_fixture_${id}`
  const workspaceLiteral=String(initial.workspaceId).replaceAll("'","''")
  try {
    await pool.query(`ALTER TABLE audit_event ADD CONSTRAINT ${constraint} CHECK (NOT(action='pdm.revision.create' AND subject_id='${workspaceLiteral}')) NOT VALID`)
    const rejected=await upload(page.request,baseURL!,project.id,'rollback.stl',fixture)
    expect(rejected.status()).toBe(503)
    expect(await objectInventory()).toEqual(before)
    const state=await(await page.request.get(`/api/pdm/state?workspaceId=${initial.workspaceId}&projectId=${project.id}`)).json()
    expect(state.revisions).toHaveLength(0)
  } finally { await pool.query(`ALTER TABLE audit_event DROP CONSTRAINT IF EXISTS ${constraint}`) }
  const successful=await upload(page.request,baseURL!,project.id,'retained.stl',fixture)
  expect(successful.status()).toBe(201)
  const revision=await successful.json()
  await expect(pool.query('UPDATE pdm_revision SET source_name=source_name WHERE id=$1',[revision.id])).rejects.toThrow(/immutable/u)
  const appPool=new pg.Pool({connectionString:runtimeUrl})
  try { await expect(appPool.query('UPDATE pdm_revision SET source_name=source_name WHERE id=$1',[revision.id])).rejects.toThrow(/permission denied/u) } finally { await appPool.end() }
  const source=await pool.query('SELECT object_key FROM pdm_revision WHERE id=$1',[revision.id])
  const key=source.rows[0].object_key as string
  try {
    await getStorage().putObject(key,Buffer.from('oversized corrupt fixture'),{contentLength:25})
    expect((await page.request.get(`/api/pdm/revisions/${revision.id}/download`)).status()).toBe(503)
  } finally { await getStorage().putObject(key,Buffer.from(fixture),{contentLength:Buffer.byteLength(fixture)}) }
  expect((await page.request.get(`/api/pdm/revisions/${revision.id}/download`)).status()).toBe(200)
  await pool.end()
})


test('project toolkit stages and saves all tools, reopens exact sessions and respects Viewer access', async ({ page, browser, baseURL }, testInfo) => {
  test.setTimeout(300000)
  const id=randomUUID().slice(0,8)
  const requests:string[]=[];const errors:string[]=[]
  page.on('request',request=>{if(new URL(request.url()).origin!==baseURL)requests.push(request.url())})
  page.on('pageerror',error=>errors.push(error.message))
  await login(page,`suite-owner-${id}@example.invalid`)
  await createWorkspace(page,`Suite ${id}`,`suite-${id}`)
  let workspaceId='';let inspectProject='';let inspectSource='';let inspectArtifact=''
  for(const tool of ['compare','inspect','mesh-health','measure-section','clearance-fit','printability','file-forensics','convert']) {
    await page.getByLabel('New project name',{exact:true}).fill(`Suite ${tool}`)
    await page.getByRole('button',{name:'Create project',exact:true}).click()
    await expect(page.getByRole('heading',{name:`Suite ${tool}`,exact:true})).toBeVisible()
    const initial=await(await page.request.get('/api/pdm/state')).json();workspaceId=initial.workspaceId
    const project=initial.projects.find((item:{name:string})=>item.name===`Suite ${tool}`)
    const pair=tool==='compare'||tool==='clearance-fit'
    const precise = ['measure-section','clearance-fit','printability','compare'].includes(tool)
    const input = tool==='mesh-health'?crossingStl:tool==='printability'?boxStl([0,0,0],[100,20,20]):precise?boxStl([0,0,0],[10,10,10]):fixture
    const source=await upload(page.request,baseURL!,project.id,'source.stl',input,randomUUID(),precise||tool==='mesh-health'?{}:{'x-source-unit':'inch'})
    expect(source.status()).toBe(201);const first=await source.json()
    let second:any
    if(pair) {const result=await upload(page.request,baseURL!,project.id,'candidate.stl',tool==='clearance-fit'?boxStl([0,0,15],[10,10,25]):boxStl([0,0,0],[10.1,10,10]));expect(result.status()).toBe(201);second=await result.json()}
    await page.reload()
    await page.locator('.project-list button').filter({hasText:`Suite ${tool}`}).click()
    await expect(page.getByRole('heading',{name:`Suite ${tool}`,exact:true})).toBeVisible()
    await expect(page.locator('.project-list button').filter({hasText:`Suite ${tool}`})).toHaveAttribute('aria-current','page')
    const workspace=page.getByRole('region',{name:'Project tools',exact:true})
    await workspace.getByRole('combobox',{name:'Tool',exact:true}).selectOption(tool)
    await workspace.getByRole('combobox',{name:pair?'First tool source revision':'Tool source revision',exact:true}).selectOption(first.id)
    if(pair)await workspace.getByRole('combobox',{name:'Second tool source revision',exact:true}).selectOption(second.id)
    expect(await workspace.locator('iframe').count()).toBe(0)
    // Native keyboard activation opens the exact source boundary.
    await workspace.getByRole('button',{name:'Open tool with selected revisions',exact:true}).focus()
    await page.keyboard.press('Enter')
    const frame=page.frameLocator('iframe.tool-frame')
    await expect(frame.getByText(/Loaded exact revision/)).toBeVisible({timeout:30000})
    await expect(workspace.getByRole('region',{name:'Exact tool source bindings',exact:true})).toContainText(first.digest)
    const execute=tool==='compare'?'Validate and compare':tool==='file-forensics'?'Validate and analyze':tool==='inspect'||tool==='mesh-health'?'Validate and inspect':tool==='measure-section'||tool==='convert'?'Load model':tool==='clearance-fit'?'Check clearance':'Assess printability'
    if(tool==='printability') {
      await frame.getByLabel('Check against a build volume').check()
      for(const axis of ['x','y','z'])await frame.locator(`#printability-build-volume-${axis}`).fill('50')
    }
    await frame.getByRole('button',{name:execute,exact:true}).click()
    if(tool==='clearance-fit'){
      await expect(frame.locator('[aria-labelledby="clearance-distance-title"]')).toContainText('5 mm')
      await expect(frame.getByRole('note',{name:'Clearance from sampling bound'})).toContainText('Insufficient evidence for the requested clearance')
    }
    if(tool==='printability')await expect(frame.locator('[aria-labelledby="printability-build-volume-title"]')).toContainText('Does not fit in any axis-aligned orientation.')
    if(tool==='file-forensics')await expect(frame.locator('[aria-labelledby="forensics-identity-title"]')).toContainText(first.digest)
    if(tool==='measure-section') {
      for(const point of [[0,0,0],[3,4,0]]) {
        for(const [index,axis]of ['x','y','z'].entries())await frame.locator(`#manual-${axis}`).fill(String(point[index]))
        await frame.getByRole('button',{name:'Snap to nearest surface point',exact:true}).click()
      }
      await expect(frame.locator('[aria-labelledby="measure-pending-title"]')).toContainText('5 mm')
      await frame.getByRole('button',{name:'Keep measurement',exact:true}).click()
      await frame.locator('#plane-offset').fill('5')
      await frame.getByRole('button',{name:'Run section',exact:true}).click()
      await expect(frame.locator('[aria-labelledby="section-loops-title"]')).toContainText('100 mm²')
    }
    if(tool==='convert') {
      await frame.getByRole('combobox',{name:'Format',exact:true}).selectOption('stl-binary')
      await frame.getByRole('combobox',{name:'Output unit',exact:true}).selectOption('inch')
      await frame.getByRole('combobox',{name:'Output up-axis',exact:true}).selectOption('right-handed-y-up')
    }
    if(tool==='mesh-health'){await frame.getByRole('button',{name:'Check self-intersections',exact:true}).click();await expect(frame.locator('[aria-labelledby="self-intersection-heading"]')).toContainText('1 intersecting or contacting triangle pairs observed')}
    if(tool==='compare') {
      await expect(frame.getByRole('heading',{name:'Comparison workbench',exact:true})).toBeVisible()
      await frame.locator('.review-panel > summary').click()
      await frame.getByLabel('Annotation label',{exact:true}).fill('Exact project note')
      await frame.getByLabel('Callout text',{exact:true}).fill('Retain this review annotation')
      await frame.getByLabel('Start / anchor (mm)',{exact:true}).fill('0,0,0')
      await frame.getByRole('button',{name:'Add annotation',exact:true}).click()
      await frame.getByRole('combobox',{name:'Annotation type',exact:true}).selectOption('distance')
      await frame.getByLabel('Annotation label',{exact:true}).fill('Five millimeter distance')
      await frame.getByLabel('Start / anchor (mm)',{exact:true}).fill('0,0,0')
      await frame.getByLabel('End point (mm)',{exact:true}).fill('3,4,0')
      await frame.getByRole('button',{name:'Add annotation',exact:true}).click()
      await frame.getByLabel('Saved view name',{exact:true}).fill('Project camera')
      await frame.getByRole('button',{name:'Save named view',exact:true}).click()
    }
    const nativeDownload=page.waitForEvent('download')
    await frame.getByRole('button',{name:tool==='compare'?'Save session':tool==='convert'?'Export and download':tool==='mesh-health'?'Download mesh health evidence':'Download evidence JSON',exact:true}).click()
    await nativeDownload
    await expect(workspace.getByRole('article',{name:'Staged local artifact',exact:true})).toBeVisible()
    let state=await(await page.request.get(`/api/pdm/state?workspaceId=${workspaceId}&projectId=${project.id}`)).json()
    expect(state.artifacts).toHaveLength(0)
    await workspace.getByRole('button',{name:'Save artifact to project',exact:true}).click()
    await expect(workspace.getByRole('button',{name:'Artifact saved',exact:true})).toBeVisible()
    state=await(await page.request.get(`/api/pdm/state?workspaceId=${workspaceId}&projectId=${project.id}`)).json()
    expect(state.artifacts).toHaveLength(1)
    const artifact=state.artifacts[0]
    expect(artifact.revisionIds).toEqual(pair?[first.id,second.id]:[first.id])
    expect(artifact.trust).toEqual({kind:'client-submitted',computationVerified:false,sourceBindingsVerified:true})
    const downloaded=await page.request.get(`/api/pdm/artifacts/${artifact.id}/download`)
    expect(downloaded.status()).toBe(200)
    expect(createHash('sha256').update(await downloaded.body()).digest('hex')).toBe(artifact.digest)
    if(tool!=='compare'&&tool!=='convert') {const evidence=JSON.parse((await downloaded.body()).toString());expect(evidence.kind).toBe('tool-evidence');expect(evidence.sources[0].digest).toBe(first.digest);expect(evidence.sources[0].provenance.sourceResolution).toEqual({unit:precise||tool==='mesh-health'?'declared':'user',axis:'declared'});if(tool==='inspect')expect(evidence.evidence.evidence.inspection.summary.bounds.dimensionsMillimetres).toEqual([254,254,254])}
    if(tool==='clearance-fit'){
      const { evidence: hosted } = await downloaded.json()
      expect(hosted.evidence).toMatchObject({
        result: { state: 'clear', minimumDistanceMillimetres: 5 },
        clearanceBound: { outcome: 'insufficient-evidence', lowerEstimateMillimetres: 0 },
      })
    }
    if(tool==='convert'){
      expect(artifact.metadata.export).toEqual({format:'stl-binary',targetUnit:'inch',targetAxis:'right-handed-y-up'})
      const {importModel,IMPORTER_SAFETY_LIMITS}=await import('@voxelspy/importers')
      const parsed=await importModel({contractVersion:1,targetModelId:'oracle.stl',format:'stl',sourceName:artifact.name,bytes:new Uint8Array(await downloaded.body()),options:{declaredUnit:'inch',declaredAxis:'right-handed-y-up',limits:{inputBytes:IMPORTER_SAFETY_LIMITS.inputBytes,triangleCount:IMPORTER_SAFETY_LIMITS.triangleCount}}})
      expect(parsed.ok,parsed.ok?undefined:parsed.message).toBe(true)
      if(parsed.ok){const {summarizeModelGeometry}=await import('@voxelspy/analysis');const bounds=summarizeModelGeometry(parsed.model).bounds;expect(bounds.available).toBe(true);if(bounds.available)for(const axis of [0,1,2]){expect(bounds.min[axis]).toBeCloseTo(0,4);expect(bounds.max[axis]).toBeCloseTo(254,4)}}
      expect(state.revisions).toHaveLength(1)
    }
    await workspace.getByLabel(`Comment on artifact ${artifact.id.slice(0,8)}`,{exact:true}).fill(`Retained ${tool} comment`)
    await workspace.getByRole('button',{name:'Append artifact comment',exact:true}).click()
    await expect(workspace.getByText(`Retained ${tool} comment`,{exact:true})).toBeVisible()
    if(tool==='compare') {
      await page.reload()
      await page.locator('.project-list button').filter({hasText:'Suite compare'}).click()
      await expect(page.getByRole('heading',{name:'Suite compare',exact:true})).toBeVisible()
      await expect(page.locator('.project-list button').filter({hasText:'Suite compare'})).toHaveAttribute('aria-current','page')
      await expect(workspace.getByRole('article',{name:'Staged local artifact',exact:true})).toHaveCount(0)
      await workspace.getByRole('button',{name:`Reopen comparison session ${artifact.id.slice(0,8)}`,exact:true}).click()
      const reopened=page.frameLocator('iframe.tool-frame')
      await expect(reopened.locator('.review-panel > summary')).toContainText('2 annotations',{timeout:30000})
      await reopened.locator('.review-panel > summary').click()
      await expect(reopened.getByRole('list',{name:'Review annotations'})).toContainText('Retain this review annotation')
      await expect(reopened.getByRole('button',{name:'Restore view Project camera',exact:true})).toBeVisible()
      await expect(reopened.getByRole('list',{name:'Review annotations'})).toContainText('Five millimeter distance')
      const resave=page.waitForEvent('download')
      await reopened.getByRole('button',{name:'Save session',exact:true}).click()
      const resaved=await resave
      expect(createHash('sha256').update(await readFile((await resaved.path())!)).digest('hex')).toBe(artifact.digest)
      await workspace.getByRole('button',{name:'Save artifact to project',exact:true}).click()
      await expect(workspace.getByRole('button',{name:'Artifact saved',exact:true})).toBeVisible()
      const reportDownload=page.waitForEvent('download')
      await reopened.getByRole('button',{name:'Export report',exact:true}).click();await reportDownload
      await expect(workspace.getByRole('article',{name:'Staged local artifact',exact:true})).toContainText('report-html')
      const reportBytes=await readFile((await (await reportDownload).path())!)
      expect(reportBytes.toString()).toContain('Exact project note')
      await workspace.getByRole('button',{name:'Save artifact to project',exact:true}).click()
      await expect(workspace.getByRole('button',{name:'Artifact saved',exact:true})).toBeVisible()
    }
    expect(await frame.locator('html').evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
    if(tool==='inspect'){inspectProject=project.id;inspectSource=first.id;inspectArtifact=artifact.id;await page.screenshot({path:testInfo.outputPath('project-inspect-artifact.png'),fullPage:true})}
    // A real selection change immediately destroys the iframe and all staged bytes.
    await workspace.getByRole('combobox',{name:'Tool',exact:true}).selectOption(tool==='inspect'?'printability':'inspect')
    await expect(workspace.locator('iframe')).toHaveCount(0)
    await expect(workspace.getByRole('article',{name:'Staged local artifact',exact:true})).toHaveCount(0)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  }
  const viewerContext=await browser.newContext({baseURL,viewport:page.viewportSize()??undefined,isMobile:testInfo.project.use.isMobile,hasTouch:testInfo.project.use.hasTouch,deviceScaleFactor:testInfo.project.use.deviceScaleFactor});const viewer=await viewerContext.newPage();viewer.setDefaultTimeout(30000)
  await login(viewer,`suite-viewer-${id}@example.invalid`)
  expect((await viewer.request.get(`/api/pdm/artifacts/${inspectArtifact}/download`)).status()).toBe(403)
  await page.getByText('Members and invitations (1)',{exact:true}).click()
  await page.getByLabel('Invite email',{exact:true}).fill(`suite-viewer-${id}@example.invalid`)
  await page.getByRole('button',{name:'Create invitation',exact:true}).click()
  await viewer.goto(await page.getByLabel('Private invitation link',{exact:true}).inputValue())
  await viewer.getByRole('button',{name:'Accept invitation',exact:true}).click()
  await viewer.locator('.project-list button').filter({hasText:'Suite inspect'}).click()
  await expect(viewer.getByRole('heading',{name:'Suite inspect',exact:true})).toBeVisible()
  await expect(viewer.locator('.project-list button').filter({hasText:'Suite inspect'})).toHaveAttribute('aria-current','page')
  const viewerTools=viewer.getByRole('region',{name:'Project tools',exact:true})
  await viewerTools.getByRole('combobox',{name:'Tool',exact:true}).selectOption('inspect')
  await viewerTools.getByRole('combobox',{name:'Tool source revision',exact:true}).selectOption(inspectSource)
  await viewerTools.getByRole('button',{name:'Open tool with selected revisions',exact:true}).click()
  const viewerFrame=viewer.frameLocator('iframe.tool-frame')
  await viewerFrame.getByRole('button',{name:'Validate and inspect',exact:true}).click()
  const viewerDownload=viewer.waitForEvent('download')
  await viewerFrame.getByRole('button',{name:'Download evidence JSON',exact:true}).click();await viewerDownload
  await expect(viewerTools.getByRole('button',{name:'Save artifact to project',exact:true})).toBeDisabled()
  expect((await post(viewer.request,baseURL!,'artifact-comments',{artifactId:inspectArtifact,text:'Forbidden viewer write'})).status()).toBe(403)
  expect((await viewer.request.get(`/api/pdm/artifacts/${inspectArtifact}/download`)).status()).toBe(200)
  // A current authority failure removes the active iframe and local staging.
  await page.reload();await page.getByText('Members and invitations (2)',{exact:true}).click()
  await page.getByRole('button',{name:'Remove member',exact:true}).click()
  await viewerTools.getByRole('button',{name:new RegExp(`Download saved artifact ${inspectArtifact.slice(0,8)}`)}).click()
  await expect(viewer.locator('iframe.tool-frame')).toHaveCount(0)
  await expect(viewer.getByRole('article',{name:'Staged local artifact',exact:true})).toHaveCount(0)
  await expect(viewer.getByRole('alert')).toContainText('unavailable')
  await viewerContext.close()
  expect(requests).toEqual([]);expect(errors).toEqual([])
  await testInfo.attach('tool-suite-summary',{body:JSON.stringify({workspaceId,inspectProject,inspectArtifact,allTools:8,exactSavedSessionReopened:true}),contentType:'application/json'})
})


test('project geometry oracles cover degenerate meshes, explicit conversion frames and embedded STEP offsets', async ({page,baseURL},testInfo)=>{
 test.setTimeout(300000)
 const id=randomUUID().slice(0,8)
 await login(page,`oracles-${id}@example.invalid`)
 await createWorkspace(page,`Oracles ${id}`,`oracles-${id}`)
 async function project(name:string){
  await page.getByLabel('New project name',{exact:true}).fill(name)
  await page.getByRole('button',{name:'Create project',exact:true}).click()
  await expect(page.getByRole('heading',{name,exact:true})).toBeVisible()
  const state=await(await page.request.get('/api/pdm/state')).json()
  return {workspaceId:state.workspaceId,id:state.projects.find((item:{name:string})=>item.name===name).id,name}
 }
 async function open(name:string,tool:string,ids:string[]){
  await page.reload();await page.locator('.project-list button').filter({hasText:name}).click()
  await expect(page.getByRole('heading',{name,exact:true})).toBeVisible()
  await expect(page.locator('.project-list button').filter({hasText:name})).toHaveAttribute('aria-current','page')
  const workspace=page.getByRole('region',{name:'Project tools',exact:true})
  await workspace.getByRole('combobox',{name:'Tool',exact:true}).selectOption(tool)
  await workspace.getByRole('combobox',{name:ids.length===2?'First tool source revision':'Tool source revision',exact:true}).selectOption(ids[0]!)
  if(ids.length===2)await workspace.getByRole('combobox',{name:'Second tool source revision',exact:true}).selectOption(ids[1]!)
  await workspace.getByRole('button',{name:'Open tool with selected revisions',exact:true}).click()
  const frame=page.frameLocator('iframe.tool-frame');await expect(frame.getByText(/Loaded exact revision/)).toBeVisible({timeout:60000})
  return {workspace,frame}
 }
 async function save(workspace:ReturnType<typeof page.getByRole>){
  await expect(workspace.getByRole('article',{name:'Staged local artifact',exact:true})).toBeVisible()
  await workspace.getByRole('button',{name:'Save artifact to project',exact:true}).click()
  await expect(workspace.getByRole('button',{name:'Artifact saved',exact:true})).toBeVisible()
 }
 const degenerate=await project('Degenerate source')
 const badResponse=await upload(page.request,baseURL!,degenerate.id,'degenerate.stl',degenerateStl);expect(badResponse.status()).toBe(201)
 const bad=await badResponse.json();const diagnostic=await open(degenerate.name,'mesh-health',[bad.id])
 await diagnostic.frame.getByRole('button',{name:'Validate and inspect',exact:true}).click()
 await diagnostic.frame.getByRole('button',{name:'Check self-intersections',exact:true}).click()
 await expect(diagnostic.frame.locator('[aria-labelledby="self-intersection-heading"]')).toContainText('Indeterminate: degenerate-triangle')
 let download=page.waitForEvent('download');await diagnostic.frame.getByRole('button',{name:'Download mesh health evidence',exact:true}).click();await download;await save(diagnostic.workspace)
 for(const format of ['glb','3mf']){
  const converted=await project(`Converted ${format}`)
  const uploaded=await upload(page.request,baseURL!,converted.id,'offset-box.stl',boxStl([5,7,11],[15,27,41]));expect(uploaded.status()).toBe(201)
  const revision=await uploaded.json();const current=await open(converted.name,'convert',[revision.id])
  await current.frame.getByRole('button',{name:'Load model',exact:true}).click()
  await current.frame.getByRole('combobox',{name:'Format',exact:true}).selectOption(format)
  if(format==='3mf')await current.frame.getByRole('combobox',{name:'Output unit',exact:true}).selectOption('inch')
  download=page.waitForEvent('download');await current.frame.getByRole('button',{name:'Export and download',exact:true}).click();await download;await save(current.workspace)
  const state=await(await page.request.get(`/api/pdm/state?workspaceId=${converted.workspaceId}&projectId=${converted.id}`)).json();const artifact=state.artifacts[0]
  expect(artifact.metadata.export).toEqual({format,targetUnit:format==='glb'?'metre':'inch',targetAxis:format==='glb'?'right-handed-y-up':'right-handed-z-up'})
  const output=await page.request.get(`/api/pdm/artifacts/${artifact.id}/download`);expect(output.status()).toBe(200)
  const {importModel,IMPORTER_SAFETY_LIMITS}=await import('@voxelspy/importers')
  const imported=await importModel({contractVersion:1,targetModelId:'oracle.converted',format,sourceName:artifact.name,bytes:new Uint8Array(await output.body()),options:{limits:{inputBytes:IMPORTER_SAFETY_LIMITS.inputBytes,triangleCount:IMPORTER_SAFETY_LIMITS.triangleCount}}})
  expect(imported.ok,imported.ok?undefined:imported.message).toBe(true)
  if(imported.ok){expect(imported.model.provenance.sourceUnit).toBe(format==='glb'?'metre':'inch');expect(imported.model.provenance.sourceAxis).toBe(format==='glb'?'right-handed-y-up':'right-handed-z-up');const {summarizeModelGeometry}=await import('@voxelspy/analysis');const bounds=summarizeModelGeometry(imported.model).bounds;expect(bounds.available).toBe(true);if(bounds.available)for(const axis of [0,1,2]){expect(bounds.min[axis]).toBeCloseTo([5,7,11][axis]!,4);expect(bounds.max[axis]).toBeCloseTo([15,27,41][axis]!,4)}}
 }
 const step=await project('Embedded STEP review')
 // Use the actual upload UI: embedded units stay read-only, default axis remains declared.
 await page.getByText('Add an immutable revision',{exact:true}).click()
 const source=cuboidStep({unit:'inch'})
 await page.getByLabel('Local model file',{exact:true}).setInputFiles({name:'offset.stp',mimeType:'model/step',buffer:Buffer.from(source)})
 await expect(page.getByRole('combobox',{name:'Unit (embedded in STEP)',exact:true})).toBeDisabled()
 await expect(page.getByText('STEP retains embedded units.',{exact:false})).toBeVisible()
 await page.getByRole('button',{name:'Upload and create revision',exact:true}).click()
 await expect(page.getByRole('status')).toContainText('Immutable revision created',{timeout:60000})
 let state=await(await page.request.get(`/api/pdm/state?workspaceId=${step.workspaceId}&projectId=${step.id}`)).json();const first=state.revisions[0]
 expect(first.provenance.sourceResolution).toEqual({unit:'embedded',axis:'declared'});expect(first.provenance.sourceUnit).toBe('inch');expect(first.digest).toBe(digest(source))
 // A replacement clears the prior selection; an explicit choice is retained as user provenance.
 await page.getByLabel('Local model file',{exact:true}).setInputFiles({name:'axis-choice.step',mimeType:'model/step',buffer:Buffer.from(source)})
 await page.getByRole('combobox',{name:'Source up-axis',exact:true}).selectOption('right-handed-y-up')
 await page.getByLabel('Local model file',{exact:true}).setInputFiles({name:'axis-choice-replaced.step',mimeType:'model/step',buffer:Buffer.from(source)})
 await expect(page.getByRole('combobox',{name:'Source up-axis',exact:true})).toHaveValue('right-handed-z-up')
 await page.getByRole('combobox',{name:'Source up-axis',exact:true}).selectOption('right-handed-y-up')
 const chosenUpload=page.waitForResponse(response=>response.url().includes('/api/pdm/revisions?')&&response.request().method()==='POST')
 await page.getByRole('button',{name:'Upload and create revision',exact:true}).click()
 const chosenResponse=await chosenUpload;expect(chosenResponse.status()).toBe(201)
 const chosen=await chosenResponse.json();expect(chosen.provenance.sourceResolution).toEqual({unit:'embedded',axis:'user'});expect(chosen.provenance.sourceAxis).toBe('right-handed-y-up');expect(chosen.digest).toBe(first.digest)
 await expect(page.getByRole('status')).toContainText('Immutable revision created')
 const retained=await(await page.request.get(`/api/pdm/revisions/${first.id}`)).json();expect(retained.provenance).toEqual(first.provenance)
 const next=await upload(page.request,baseURL!,step.id,'offset-next.step',cuboidStep({unit:'inch',origin:[6,7,11]}),randomUUID(),{'x-source-axis':'right-handed-z-up','x-source-axis-origin':'declared'});expect(next.status()).toBe(201);const second=await next.json()
 const inspection=await open(step.name,'inspect',[first.id]);await inspection.frame.getByRole('button',{name:'Validate and inspect',exact:true}).click()
 download=page.waitForEvent('download');await inspection.frame.getByRole('button',{name:'Download evidence JSON',exact:true}).click();const native=await download
 const report=JSON.parse(await readFile((await native.path())!,'utf8'))
 await testInfo.attach('step-inspection-provenance',{body:JSON.stringify({stored:first.provenance,native:report.provenance,iframeStatus:await inspection.frame.getByRole('status').allTextContents()}),contentType:'application/json'})
 report.evidence.inspection.summary.bounds.dimensionsMillimetres.forEach((value:number,index:number)=>expect(value).toBeCloseTo([254,508,762][index]!,5))
 const bounds=report.evidence.inspection.summary.bounds
 bounds.min.forEach((value:number,index:number)=>expect(value).toBeCloseTo([127,177.8,279.4][index]!,5))
 await save(inspection.workspace)
 const comparison=await open(step.name,'compare',[first.id,second.id]);await comparison.frame.getByRole('button',{name:'Validate and compare',exact:true}).click()
 await expect(comparison.frame.getByRole('heading',{name:'Comparison workbench',exact:true})).toBeVisible({timeout:60000})
 download=page.waitForEvent('download');await comparison.frame.getByRole('button',{name:'Export report',exact:true}).click();await download;await save(comparison.workspace)
 state=await(await page.request.get(`/api/pdm/state?workspaceId=${step.workspaceId}&projectId=${step.id}`)).json()
 const html=state.artifacts.find((item:{kind:string})=>item.kind==='report-html');expect(html.revisionIds).toEqual([first.id,second.id]);const output=await page.request.get(`/api/pdm/artifacts/${html.id}/download`);expect(output.status()).toBe(200);expect(output.headers()['content-disposition']).toContain('attachment')
 expect((await output.body()).toString()).toContain('offset.stp')
})
