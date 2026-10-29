import { getStorage } from '../src/integrations/storage/storage.server'
import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import { createHash, randomUUID } from 'node:crypto'

if (process.env.PDM_TEST_ALLOW_MUTATIONS !== 'isolated-local-fixtures') throw new Error('Browser mutations require the explicitly marked isolated fixture environment.')

async function objectInventory() { const result = await getStorage().listObjects({ prefix: "revisions/", limit: 1000 }); return result }

const mailpit = process.env.PDM_TEST_MAILPIT_URL ?? 'http://127.0.0.1:3061'
const fixture = `solid tetra
facet normal 0 0 -1
outer loop
vertex 0 0 0
vertex 0 10 0
vertex 10 0 0
endloop
endfacet
facet normal 0 -1 0
outer loop
vertex 0 0 0
vertex 10 0 0
vertex 0 0 10
endloop
endfacet
facet normal -1 0 0
outer loop
vertex 0 0 0
vertex 0 0 10
vertex 0 10 0
endloop
endfacet
facet normal 1 1 1
outer loop
vertex 10 0 0
vertex 0 10 0
vertex 0 0 10
endloop
endfacet
endsolid tetra
`
const digest = (value: string) => createHash('sha256').update(value).digest('hex')
async function login(page: Page, email: string) {
  await page.goto('/app')
  await page.getByLabel('Email address', { exact: true }).fill(email)
  for (let attempt = 0; attempt < 3; attempt++) {
    const waiting = page.waitForResponse(response => response.url().includes('/api/auth/sign-in/magic-link'))
    await page.getByRole('button', { name: 'Send sign-in link', exact: true }).click()
    const response = await waiting
    if (response.status() !== 429) break
    const seconds = Math.max(1, Math.min(60, Number(response.headers()['x-retry-after'] ?? '60')))
    await page.waitForTimeout(seconds * 1000 + 250)
  }
  await expect(page.getByRole('status')).toContainText('Sign-in link captured')
  let link = ''
  await expect.poll(async () => {
    const list = await (await page.request.get(`${mailpit}/api/v1/messages`)).json()
    for (const message of list.messages ?? []) {
      if (!message.To?.some((to: { Address: string }) => to.Address === email)) continue
      const full = await (await page.request.get(`${mailpit}/api/v1/message/${message.ID}`)).json()
      link = String(full.Text).match(/https?:\/\/[^\s<>]+\/api\/auth\/magic-link\/verify\?[^\s<>]+/u)?.[0] ?? ''
      if (link) break
    }
    return Boolean(link)
  }).toBe(true)
  await page.goto(link)
  await expect(page.getByRole('button', { name: 'Sign out', exact: true })).toBeVisible()
  await expect(page.getByRole('status')).toContainText('Workspace is up to date')
}
async function createWorkspace(page: Page, name: string, slug: string) {
  await page.getByText('Create a private workspace', { exact: true }).click()
  await page.getByLabel('Workspace name', { exact: true }).fill(name)
  await page.getByLabel('Workspace slug', { exact: true }).fill(slug)
  await page.getByRole('button', { name: 'Create workspace', exact: true }).click()
  await expect(page.getByRole('combobox', { name: 'Current workspace', exact: true })).toContainText(name)
  await expect(page.getByRole('status')).toContainText('Workspace is up to date')
}
async function post(request: APIRequestContext, baseURL: string, path: string, data: unknown) {
  return request.post(`/api/pdm/${path}`, { headers: { origin: baseURL }, data })
}
async function upload(request: APIRequestContext, baseURL: string, projectId: string, name: string, contents: string, key = randomUUID(), extra: Record<string, string> = {}) {
  return request.post(`/api/pdm/revisions?projectId=${projectId}`, { headers: { origin: baseURL, 'content-type': 'application/octet-stream', 'x-model-name': encodeURIComponent(name), 'x-request-key': key, 'x-expected-digest': digest(contents), ...extra }, data: Buffer.from(contents) })
}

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
  if(!operatorUrl || new URL(operatorUrl).hostname!=='127.0.0.1' || new URL(operatorUrl).port!=='55440') throw new Error('Rollback qualification requires the marked isolated local operator database.')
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
  const appPool=new pg.Pool({connectionString:process.env.DATABASE_URL})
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
