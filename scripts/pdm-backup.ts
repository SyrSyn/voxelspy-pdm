import { createHash, randomUUID } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { chmod, copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { openSync, closeSync, existsSync, readFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { basename, dirname, join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { isLocalBackupStack, validateBackupEndpoints } from '../src/features/pdm/backup-topology'
import { preparePortableImage, sealBackup, withPortableBackup } from './lib/pdm-portable-recovery'

process.umask(0o077)

interface Manifest { schemaVersion: 1; kind: 'voxelspy-pdm-backup'; installationId: string; createdAt: string; appImageId: string; retainedImage: string; files: Record<string,string>; counts: Record<string,number> }
const payloadFiles = ['database.dump','objects.tar','.env','.runtime.env','compose.yaml','installation.json','reconciliation.tar']
function run(command: string, args: string[], input?: Buffer, env?: NodeJS.ProcessEnv): string {
  const result = spawnSync(command, args, { encoding: 'utf8', input, env, maxBuffer: 8 * 1024 * 1024 })
  if (result.status !== 0) throw new Error(`${basename(command)} operation failed; inspect the private operator evidence.`)
  return result.stdout.trim()
}
function capture(command: string, args: string[], file: string, onCreated?: () => void, env?: NodeJS.ProcessEnv) {
  const descriptor = openSync(file, 'wx', 0o600)
  onCreated?.()
  try { const result = spawnSync(command, args, { stdio: ['ignore',descriptor,'pipe'], env }); if (result.status !== 0) throw new Error(`${basename(command)} backup operation failed.`) } finally { closeSync(descriptor) }
}
function feed(command: string, args: string[], file: string, env?: NodeJS.ProcessEnv) {
  const descriptor = openSync(file, 'r')
  try { const result = spawnSync(command, args, { stdio: [descriptor,'pipe','pipe'], encoding: 'utf8', env }); if (result.status !== 0) throw new Error(`${basename(command)} restore operation failed.`) } finally { closeSync(descriptor) }
}
async function hash(file: string) { const h=createHash('sha256'); for await(const bytes of createReadStream(file)) h.update(bytes); return h.digest('hex') }
function environment(text: string) {
  const values: Record<string,string> = {}
  for(const line of text.split('\n')) { if(!line || line.startsWith('#')) continue; const equal=line.indexOf('='); if(equal<1) throw new Error('Invalid private environment file.'); const key=line.slice(0,equal),value=line.slice(equal+1); if(!/^[A-Z][A-Z0-9_]*$/u.test(key) || /[\r\0]/u.test(value)) throw new Error('Invalid private environment field.'); values[key]=value }
  return values
}
async function saveEnvironment(path: string, values: Record<string,string>) { await writeFile(path,Object.entries(values).map(([k,v])=>`${k}=${v}`).join('\n')+'\n',{mode:0o600}); await chmod(path,0o600) }
function composeInvocation(stack: string, command: string[]) {
  const file = join(stack, '.env')
  const env = { ...process.env }
  const config = environment(readFileSync(file, 'utf8'))
  // Compose gives ambient variables priority over its explicit environment file.
  for (const key of Object.keys(env)) {
    if (key.startsWith('COMPOSE_') || Object.hasOwn(config, key)) delete env[key]
  }
  return {
    args: ['compose', '--project-directory', stack, '--project-name', basename(stack),
      '--env-file', file, '-f', join(stack, 'compose.yaml'), ...command],
    env,
  }
}
function compose(stack: string, command: string[], input?: Buffer) {
  const { args, env } = composeInvocation(stack, command)
  return run('docker', args, input, env)
}
async function marker(stack: string) { const value=JSON.parse(await readFile(join(stack,'installation.json'),'utf8')) as { id: string; name: string }; if(!/^[0-9a-f-]{36}$/u.test(value.id) || !isLocalBackupStack(value.name) || basename(stack)!==value.name) throw new Error('The stack installation marker is invalid.'); return value }
function safeArchive(file: string, allowed?: Set<string>) {
  const names=run('tar',['-tf',file]).split('\n')
  if(allowed && (names.length!==allowed.size || new Set(names).size!==allowed.size)) throw new Error('Backup archive must contain each required member exactly once.')
  for(const entry of names) { const name=entry.replace(/^\.\//u,''); if(name==='' || name==='.') continue; if(name.startsWith('/') || name.split('/').includes('..') || !/^[A-Za-z0-9._/-]+$/u.test(name) || (allowed && !allowed.has(name))) throw new Error('Unsafe or unexpected backup archive member.') }
  for(const entry of run('tar',['-tvf',file]).split('\n')) if(!entry.startsWith('-') && !entry.startsWith('d')) throw new Error('Backup archives may contain only ordinary files and directories.')
}
async function validateLocalStack(stack: string, name: string) {
  const config = JSON.parse(compose(stack, ['config','--format','json'])) as { services: Record<string,{container_name:string}>; volumes: Record<string,{name:string;external?:boolean}>; networks: Record<string,{name:string;external?:boolean}> }
  for(const [service, value] of Object.entries(config.services)) if(value.container_name !== (service==='app' ? name : `${name}-${service}`)) throw new Error('The marked stack has a foreign container binding.')
  for(const [volume,value] of Object.entries(config.volumes)) if(value.external || value.name !== `${name}-${volume}`) throw new Error('The marked stack has a foreign volume binding.')
  if(Object.keys(config.networks).length!==1 || config.networks.default?.external || config.networks.default?.name!==name) throw new Error('Only the isolated local stack network is supported.')
  const runtime=environment(await readFile(join(stack,'.runtime.env'),'utf8'))
  validateBackupEndpoints(name,runtime)
}
async function create(stack: string, output: string) {
  const install=await marker(stack)
  await validateLocalStack(stack,install.name)
  if(existsSync(output) || existsSync(`${output}.sha256`)) throw new Error('The backup destination already exists.')
  await mkdir(dirname(output),{recursive:true,mode:0o700}); const temporary=await mkdtemp(join(dirname(output),'.pdm-backup-')); await chmod(temporary,0o700)
  const active = new Map(['app','worker','storage'].map(service=>[service,run('docker',['inspect','--format','{{.State.Running}}',service==='app'?install.name:`${install.name}-${service}`])==='true']))
  const appImageId=run('docker',['inspect','--format','{{.Image}}',install.name]); if(!/^sha256:[a-f0-9]{64}$/u.test(appImageId)) throw new Error('Invalid application image identity.')
  const retainedImage=`voxelspy-pdm:backup-${randomUUID().replaceAll('-','')}`; run('docker',['tag',appImageId,retainedImage])
  let outputCreated=false
  try {
    compose(stack,['stop','app','worker'])
    const dump = composeInvocation(stack, ['exec','-T','postgres','pg_dump','-U','voxelspy_pdm','-d','voxelspy_pdm','--format=custom','--no-owner','--no-acl'])
    capture('docker', dump.args, join(temporary,'database.dump'), undefined, dump.env)
    const tables=JSON.parse(compose(stack,['exec','-T','postgres','psql','-U','voxelspy_pdm','-d','voxelspy_pdm','-Atc',"SELECT coalesce(json_agg(tablename ORDER BY tablename),'[]') FROM pg_tables WHERE schemaname='public'"])) as string[]
    if(!tables.length || tables.some(table=>!/^[a-z_][a-z0-9_]*$/u.test(table))) throw new Error('Unexpected backup table names.')
    const countQuery="SELECT json_object_agg(name,total) FROM ("+tables.map(table=>`SELECT '${table}' AS name,count(*) AS total FROM public."${table}"`).join(' UNION ALL ')+") counts"
    const counts=JSON.parse(compose(stack,['exec','-T','postgres','psql','-U','voxelspy_pdm','-d','voxelspy_pdm','-Atc',countQuery])) as Record<string,number>
    compose(stack,['stop','storage'])
    capture('docker',['cp',`${install.name}-storage:/data/.`,'-'],join(temporary,'objects.tar'))
    for(const file of ['.env','.runtime.env','compose.yaml']) { await copyFile(join(stack,file),join(temporary,file)); await chmod(join(temporary,file),0o600) }
    await copyFile(join(stack,'installation.json'),join(temporary,'installation.json'))
    await mkdir(join(stack,'private/reconciliation'),{recursive:true,mode:0o700})
    capture('tar',['-cf',join(temporary,'reconciliation.tar'),'-C',join(stack,'private/reconciliation'),'.'],join(temporary,'tar-operation.log'))
    await rm(join(temporary,'tar-operation.log'))
    const files: Record<string,string>={}; for(const file of payloadFiles) files[file]=await hash(join(temporary,file))
    const manifest: Manifest={schemaVersion:1,kind:'voxelspy-pdm-backup',installationId:install.id,createdAt:new Date().toISOString(),appImageId,retainedImage,files,counts}
    await writeFile(join(temporary,'manifest.json'),JSON.stringify(manifest,null,2)+'\n',{mode:0o600})
    capture('tar',['-cf','-','-C',temporary,...payloadFiles,'manifest.json'],output,()=>{outputCreated=true})
    await chmod(output,0o600)
    await writeFile(`${output}.sha256`,`${await hash(output)}  ${basename(output)}\n`,{mode:0o600,flag:'wx'})
    console.log(JSON.stringify({status:'backup-created',schemaVersion:1,sha256:await hash(output),counts}))
  } catch(error) {
    if(outputCreated) await rm(output,{force:true})
    throw error
  } finally {
    const recoveryErrors: string[]=[]
    for(const service of ['storage','app','worker']) if(active.get(service)) { try { compose(stack,['start',service]) } catch { recoveryErrors.push(service) } }
    try { await rm(temporary,{recursive:true,force:true}) } catch { recoveryErrors.push('private temporary cleanup') }
    if(recoveryErrors.length) throw new Error(`Backup recovery requires operator attention: ${recoveryErrors.join(', ')}.`)
  }
}
async function verify(bundle: string, temporary: string): Promise<Manifest> {
  safeArchive(bundle,new Set([...payloadFiles,'manifest.json']))
  run('tar',['-xf',bundle,'-C',temporary])
  const manifest=JSON.parse(await readFile(join(temporary,'manifest.json'),'utf8')) as Manifest
  if(manifest.schemaVersion!==1 || manifest.kind!=='voxelspy-pdm-backup' || !/^sha256:[a-f0-9]{64}$/u.test(manifest.appImageId) || !/^voxelspy-pdm:backup-[a-f0-9]{32}$/u.test(manifest.retainedImage)) throw new Error('Unsupported backup manifest.')
  if(Object.keys(manifest.files).sort().join(',')!==[...payloadFiles].sort().join(',')) throw new Error('Backup payload manifest differs from the required file set.')
  for(const file of payloadFiles) if(await hash(join(temporary,file))!==manifest.files[file]) throw new Error(`Backup payload checksum mismatch: ${file}`)
  safeArchive(join(temporary,'objects.tar')); safeArchive(join(temporary,'reconciliation.tar'))
  return manifest
}
function validateRestoreTarget(stack: string, ports: number[]) {
  const name=basename(stack)
  if(!/^voxelspy-pdm-restore-[a-z0-9-]+$/u.test(name) || existsSync(stack)) throw new Error('Restore requires a new, explicitly named isolated restore stack directory.')
  if(ports.length!==5 || new Set(ports).size!==5 || ports.some(port=>!Number.isSafeInteger(port)||port<1024||port>65535)) throw new Error('Specify five distinct review, database, storage, inbox and SMTP ports.')
  return name
}
async function guardRestorePorts(ports: number[]) {
  for (const port of ports) {
    await new Promise<void>((accept, reject) => {
      const server = createServer()
      server.once('error', () => reject(new Error(`Restore port ${port} is unavailable on IPv4 loopback.`)))
      server.listen({ host: '127.0.0.1', port, exclusive: true }, () => {
        server.close(error => error ? reject(error) : accept())
      })
    })
  }
}
function guardRestoreResources(name: string) {
  run('docker',['info','--format','{{.ServerVersion}}'])
  const resources = [
    ['container', name],
    ...['postgres','storage','mailpit','worker','migrate','jobs-migrate'].map(suffix => ['container', `${name}-${suffix}`]),
    ...['postgres','objects','storage-logs','mailpit'].map(suffix => ['volume', `${name}-${suffix}`]),
    ['network', name],
  ]
  for(const [kind,resource] of resources) {
    const check=spawnSync('docker',[kind!,'inspect',resource!],{stdio:'ignore'})
    if(check.status!==1) throw new Error('A restore target resource already exists or its identity could not be checked.')
  }
}
async function restore(bundle: string, stack: string, ports: number[]) {
  const name=validateRestoreTarget(stack,ports)
  await guardRestorePorts(ports)
  const temporary=await mkdtemp(join(dirname(bundle),'.pdm-restore-')); await chmod(temporary,0o700)
  try {
    const manifest=await verify(bundle,temporary)
    if(run('docker',['image','inspect',manifest.retainedImage,'--format','{{.Id}}'])!==manifest.appImageId) throw new Error('The retained exact application image is unavailable.')
    guardRestoreResources(name)
    await mkdir(stack,{mode:0o700})
    await mkdir(join(stack,'private/reconciliation'),{recursive:true,mode:0o700})
    const sourceEnv=environment(await readFile(join(temporary,'.env'),'utf8')); const sourceRuntime=environment(await readFile(join(temporary,'.runtime.env'),'utf8'))
    const runtimeKeys=['NODE_ENV','DATABASE_URL','BETTER_AUTH_SECRET','APP_BASE_URL','MAGIC_LINK_ENABLED','SMTP_HOST','SMTP_PORT','SMTP_SECURITY','EMAIL_FROM_ADDRESS','EMAIL_FROM_NAME','STORAGE_BUCKET','STORAGE_REGION','STORAGE_ENDPOINT','STORAGE_ACCESS_KEY_ID','STORAGE_SECRET_ACCESS_KEY','STORAGE_FORCE_PATH_STYLE','STORAGE_KEY_PREFIX','PDM_RECONCILIATION_DIR','OPS_ADMIN_USER_IDS','PGBOSS_SCHEMA','PGBOSS_USE_LISTEN_NOTIFY','PDM_PROJECT_REVISION_LIMIT','PDM_PROJECT_BYTE_LIMIT','PDM_INSTALLATION_ID','ORGANIZATIONS_CREATION_LIMIT','ORGANIZATIONS_MEMBERSHIP_LIMIT','ORGANIZATIONS_INVITATION_LIMIT','ORGANIZATIONS_INVITATION_TTL_SECONDS']
    const runtime=Object.fromEntries(runtimeKeys.filter(key=>sourceRuntime[key]!==undefined).map(key=>[key,sourceRuntime[key] ?? '']))
    const dbSource=new URL(runtime.DATABASE_URL ?? '')
    if(dbSource.username!=='voxelspy_pdm_app' || dbSource.pathname!=='/voxelspy_pdm' || !/^[a-f0-9]{48}$/u.test(decodeURIComponent(dbSource.password)) || !/^[a-f0-9]{48}$/u.test(sourceEnv.POSTGRES_PASSWORD ?? '')) throw new Error('Unsupported source database credentials or schema.')
    const env: Record<string,string>={POSTGRES_PASSWORD:sourceEnv.POSTGRES_PASSWORD ?? '',STORAGE_ACCESS_KEY_ID:runtime.STORAGE_ACCESS_KEY_ID ?? '',STORAGE_SECRET_ACCESS_KEY:runtime.STORAGE_SECRET_ACCESS_KEY ?? ''}
    runtime.NODE_ENV='production'; runtime.DATABASE_URL=`postgresql://voxelspy_pdm_app:${dbSource.password}@postgres:5432/voxelspy_pdm`; runtime.PGBOSS_DATABASE_URL=runtime.DATABASE_URL
    env.DATABASE_URL=runtime.DATABASE_URL; env.MIGRATION_DATABASE_URL=`postgresql://voxelspy_pdm:${env.POSTGRES_PASSWORD}@postgres:5432/voxelspy_pdm`
    runtime.STORAGE_ENDPOINT='http://storage:9000'; runtime.STORAGE_REGION='us-east-1'; runtime.SMTP_HOST='mailpit'; runtime.SMTP_PORT='1025'; runtime.SMTP_SECURITY='opportunistic'; runtime.MAGIC_LINK_ENABLED='true'; runtime.PDM_RECONCILIATION_DIR='/app/private/reconciliation'

    const id=randomUUID(); env.APP_IMAGE=manifest.retainedImage; env.APP_PORT=String(ports[0]); env.POSTGRES_PORT=String(ports[1]); env.STORAGE_PORT=String(ports[2]); env.MAILPIT_PORT=String(ports[3]); env.SMTP_HOST_PORT=String(ports[4]); env.APP_BASE_URL=`http://127.0.0.1:${ports[0]}`; env.PDM_INSTALLATION_ID=id
    runtime.APP_BASE_URL=env.APP_BASE_URL; runtime.PDM_INSTALLATION_ID=id
    await saveEnvironment(join(stack,'.env'),env); await saveEnvironment(join(stack,'.runtime.env'),runtime)
    await writeFile(join(stack,'installation.json'),JSON.stringify({schemaVersion:1,id,name,restoredFrom:manifest.installationId})+'\n',{mode:0o600})
    const template=await readFile(new URL('../compose.yaml',import.meta.url),'utf8')
    await writeFile(join(stack,'compose.yaml'),template.replaceAll('voxelspy-pdm',name).replace('context: .','context: '+resolve(new URL('..',import.meta.url).pathname)))
    const subnet=process.env.PDM_RESTORE_SUBNET
    if(subnet) {
      const match=/^(10\.\d{1,3}\.\d{1,3}\.0|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.0|192\.168\.\d{1,3}\.0)\/(24|25|26|27|28)$/u.exec(subnet)
      if(!match || subnet.split('/')[0]!.split('.').some(value=>Number(value)>255)) throw new Error('Restore subnet must be an explicit private IPv4 /24 to /28 network ending in .0, checked against local routes.')
      const configuration=JSON.parse(compose(stack,['config','--format','json'])) as {networks:Record<string,{ipam?:{config:{subnet:string}[]}}>}
      configuration.networks.default!.ipam={config:[{subnet}]}
      await writeFile(join(stack,'compose.yaml'),JSON.stringify(configuration,null,2)+'\n',{mode:0o600})
    }
    compose(stack,['config','-q']); compose(stack,['up','-d','postgres']); compose(stack,['create','storage'])
    feed('docker',['cp','-',`${name}-storage:/data`],join(temporary,'objects.tar'))
    // The initialization-only server accepts Unix sockets before database creation, but disables TCP.
    const readiness = composeInvocation(stack, ['exec','-T','postgres','pg_isready','-h','127.0.0.1','-p','5432','-U','voxelspy_pdm','-d','voxelspy_pdm'])
    for(let attempt=0;attempt<60;attempt++) { const result=spawnSync('docker', readiness.args, { env: readiness.env }); if(result.status===0) break; await new Promise(resolveWait=>setTimeout(resolveWait,500)); if(attempt===59) throw new Error('Restore database did not become ready.') }
    const restoreDump = composeInvocation(stack, ['exec','-T','postgres','pg_restore','-U','voxelspy_pdm','-d','voxelspy_pdm','--no-owner','--no-acl','--exit-on-error'])
    feed('docker', restoreDump.args, join(temporary,'database.dump'), restoreDump.env)
    const appPassword=decodeURIComponent(new URL(runtime.DATABASE_URL ?? '').password)
    if(!/^[a-f0-9]{48}$/u.test(appPassword)) throw new Error('The restore runtime password format is unsupported.')
    const immutable=JSON.parse(compose(stack,['exec','-T','postgres','psql','-U','voxelspy_pdm','-d','voxelspy_pdm','-Atc',"SELECT coalesce(json_agg(tablename ORDER BY tablename),'[]') FROM pg_tables WHERE schemaname='public' AND tablename IN ('pdm_revision','pdm_review','pdm_comment','audit_event','pdm_artifact','pdm_artifact_comment')"])) as string[]
    if(immutable.length<4 || immutable.some(table=>!/^pdm_(revision|review|comment|artifact|artifact_comment)$|^audit_event$/u.test(table))) throw new Error('Immutable history tables are incomplete.')
    const grants=`CREATE ROLE voxelspy_pdm_app LOGIN PASSWORD '${appPassword}'; GRANT CONNECT ON DATABASE voxelspy_pdm TO voxelspy_pdm_app; REVOKE CREATE ON SCHEMA public FROM PUBLIC; GRANT USAGE ON SCHEMA public,pgboss TO voxelspy_pdm_app; GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA public,pgboss TO voxelspy_pdm_app; GRANT USAGE,SELECT ON ALL SEQUENCES IN SCHEMA public,pgboss TO voxelspy_pdm_app; GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public,pgboss TO voxelspy_pdm_app; REVOKE UPDATE,DELETE ON ${immutable.join(',')} FROM voxelspy_pdm_app;`
    compose(stack,['exec','-T','postgres','psql','-v','ON_ERROR_STOP=1','-U','voxelspy_pdm','-d','voxelspy_pdm'],Buffer.from(grants))
    run('tar',['-xf',join(temporary,'reconciliation.tar'),'-C',join(stack,'private/reconciliation')])
    compose(stack,['up','-d','--no-build','storage','mailpit','app'])
    await writeFile(join(stack,'private/restore-manifest.json'),JSON.stringify({schemaVersion:1,sourceManifest:manifest,bundleSha256:await hash(bundle),targetInstallationId:id,workerStarted:false},null,2)+'\n',{mode:0o600})
    console.log(JSON.stringify({status:'restored-awaiting-verification',installationId:id,sourceCounts:manifest.counts,workerStarted:false}))
  } finally { await rm(temporary,{recursive:true,force:true}) }
}
const [command,first,second,...remaining]=process.argv.slice(2)
try {
  if(command==='create' && first && second) await create(resolve(first),resolve(second))
  else if(command==='verify' && first) { const temporary=await mkdtemp(join(dirname(resolve(first)),'.pdm-verify-')); try {const manifest=await verify(resolve(first),temporary); console.log(JSON.stringify({status:'verified',counts:manifest.counts}))} finally {await rm(temporary,{recursive:true,force:true})} }
  else if(command==='restore' && first && second) await restore(resolve(first),resolve(second),remaining.map(Number))
  else if(command==='seal' && first && second && remaining.length===1) {
    const sha256=await sealBackup(resolve(first),resolve(second),resolve(remaining[0]!),verify)
    console.log(JSON.stringify({status:'portable-sealed',sha256}))
  }
  else if(command==='restore-portable' && first && second && remaining.length===7) {
    const [digest,target,...portArgs]=remaining
    const stack=resolve(target!), ports=portArgs.map(Number)
    const name=validateRestoreTarget(stack,ports)
    await guardRestorePorts(ports)
    await withPortableBackup(resolve(first),resolve(second),digest!,verify,async(bundle,backup)=>{
      guardRestoreResources(name)
      await preparePortableImage(bundle,backup)
      await restore(bundle,stack,ports)
    })
  }
  else throw new Error('Usage: bun scripts/pdm-backup.ts create STACK BUNDLE | verify BUNDLE | restore BUNDLE NEW_RESTORE_STACK APP_PORT DB_PORT STORAGE_PORT INBOX_PORT SMTP_PORT | seal BUNDLE RECIPIENT_PUBLIC_KEY ENCRYPTED_OUTPUT | restore-portable ENCRYPTED_BUNDLE GPG_HOME EXPECTED_SHA256 NEW_RESTORE_STACK APP_PORT DB_PORT STORAGE_PORT INBOX_PORT SMTP_PORT')
} catch(error) { console.error(error instanceof Error ? error.message : 'Backup operation failed.'); process.exitCode=1 }
