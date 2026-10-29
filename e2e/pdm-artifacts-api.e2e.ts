import { expect, test, type APIRequestContext } from "@playwright/test";
import { randomUUID, createHash } from "node:crypto";
import { IDENTITY_MAT4, reportSchema, type GeometryProvenance } from "@voxelspy/contracts";
import { createSessionArchive } from "@voxelspy/session-archive";
import { storageConfig } from "../src/integrations/storage/config.server";
import { getStorage } from "../src/integrations/storage/storage.server";
import { SESSION_LIMITS } from "../src/features/pdm/artifact-validation";
import { cuboidStep } from "./fixtures/step";
import { login, fixture, upload, post } from "./helpers";

if(process.env.PDM_TEST_ALLOW_MUTATIONS!=="isolated-local-fixtures" || process.env.PDM_TEST_URL!=="http://127.0.0.1:3070") throw new Error("Artifact API qualification requires the explicit isolated loopback3070 fixture target.");
const sha=(bytes:Uint8Array)=>createHash("sha256").update(bytes).digest("hex");
interface Revision {id:string;sourceName:string;digest:string;sizeBytes:number;provenance:GeometryProvenance}
const inventory=async()=>{const value=await getStorage().listObjects({prefix:`${storageConfig().prefix}artifacts/`,limit:1000});return value};
async function sessionBytes(revisions:Revision[], originals:Uint8Array[]) {
 const method={id:"surface-distance",version:"1",parameters:{}},tolerance={distanceMillimetres:0.1};
 const baseline={modelId:"model.baseline",modelToComparison:IDENTITY_MAT4},candidate={modelId:"model.candidate",modelToComparison:IDENTITY_MAT4};
 const report=reportSchema.parse({contractVersion:1,id:"report.api-fixture",title:"Independent retained-source oracle",createdAt:"1970-01-01T00:00:00.000Z",generator:{id:"voxelspy",version:"1"},
  analysis:{request:{contractVersion:1,requestId:"request.api-fixture",baseline,candidate,method,tolerance},result:{contractVersion:1,requestId:"request.api-fixture",baseline,candidate,warnings:[],outcome:{state:"indeterminate",code:"fixture.uncomputed",reasons:["Integrity fixture does not certify geometry computation"],requestedMethod:method,requestedTolerance:tolerance,validation:[]}}},
  models:revisions.map((r,i)=>({modelId:i?candidate.modelId:baseline.modelId,role:i?"candidate":"baseline",displayName:i?"Candidate":"Baseline",sourceName:r.sourceName,sourceMediaType:"model/stl",sourcePath:i?"models/candidate.stl":"models/baseline.stl",sourceDigest:{algorithm:"sha256",value:r.digest},normalizationProvenance:r.provenance})),
  markups:[],findings:[],savedViews:[{contractVersion:1,id:"view.api",name:"API fixture",createdAt:"1970-01-01T00:00:00.000Z",frame:"comparison",camera:{position:[1,2,3],target:[0,0,0],up:[0,0,1],projection:{kind:"perspective",verticalFieldOfViewDegrees:35}},visibility:[{modelId:baseline.modelId,visible:true},{modelId:candidate.modelId,visible:true}],selectedFindingIds:[],selectedMarkupIds:[],selectedRegionIds:[],sectionPlanes:[],displayMode:"overlay"}],figures:[],review:{activeSavedViewId:"view.api",notes:"Synthetic source integrity oracle",status:"draft"}});
 return (await createSessionArchive({report,sourceModels:new Map([["models/baseline.stl",originals[0]],["models/candidate.stl",originals[1]]]),limits:SESSION_LIMITS})).bytes;
}

test("direct artifact API preserves exact bindings, private authority, replay, quota and archived history",async({page,browser,baseURL},info)=>{
 test.setTimeout(180000);
 if(baseURL!=="http://127.0.0.1:3070") throw Error("Wrong isolated fixture origin");
 const suffix=randomUUID().slice(0,8),origin=baseURL;
 await login(page,`artifact-api-${suffix}@example.invalid`);
 const authPost=(path:string,data:unknown)=>page.request.post(`/api/auth/${path}`,{headers:{origin},data});
 const workspaceResponse=await authPost("organization/create",{name:`Artifact API ${suffix}`,slug:`artifact-api-${suffix}`});expect(workspaceResponse.status()).toBe(200);
 const workspace=await workspaceResponse.json();
 const projectResponse=await post(page.request,origin,"projects",{workspaceId:workspace.id,name:"Artifact security fixture"});expect(projectResponse.status()).toBe(201);const project=await projectResponse.json();
 const originals=[fixture,fixture.replaceAll("10","12")];const revisions:Revision[]=[];
 for(const [index,content]of originals.entries()){const response=await upload(page.request,origin,project.id,`api-${index}.stl`,content);expect(response.status()).toBe(201);revisions.push(await response.json())}
 expect((await upload(page.request,origin,project.id,"missing-axis.step","malformed")).status()).toBe(400);
 expect((await upload(page.request,origin,project.id,"malformed.step","malformed",randomUUID(),{"x-source-axis":"right-handed-z-up"})).status()).toBe(422);

 const step=cuboidStep();const declaredKey=randomUUID();
 const declaredHeaders={"x-source-axis":"right-handed-z-up","x-source-axis-origin":"declared"};
 const declaredStep=await upload(page.request,origin,project.id,"declared.step",step,declaredKey,declaredHeaders);expect(declaredStep.status()).toBe(201);const declaredRecord=await declaredStep.json();expect(declaredRecord.provenance.sourceResolution.axis).toBe("declared");expect(declaredRecord.provenance.sourceResolution.unit).toBe("embedded");
 const declaredReplay=await upload(page.request,origin,project.id,"declared.step",step,declaredKey,declaredHeaders);expect(declaredReplay.status()).toBe(200);expect((await declaredReplay.json()).id).toBe(declaredRecord.id);
 expect((await upload(page.request,origin,project.id,"declared.step",step,declaredKey,{...declaredHeaders,"x-source-axis-origin":"user"})).status()).toBe(409);
 const userStep=await upload(page.request,origin,project.id,"user.step",step,randomUUID(),{...declaredHeaders,"x-source-axis-origin":"user"});expect(userStep.status()).toBe(201);expect((await userStep.json()).provenance.sourceResolution.axis).toBe("user");
 expect((await upload(page.request,origin,project.id,"bad-origin.step",step,randomUUID(),{...declaredHeaders,"x-source-axis-origin":"embedded"})).status()).toBe(400);
 expect((await upload(page.request,origin,project.id,"orphan-origin.step",step,randomUUID(),{"x-source-axis-origin":"declared"})).status()).toBe(400);
 const foreignWorkspaceResponse=await authPost("organization/create",{name:`Foreign ${suffix}`,slug:`foreign-api-${suffix}`});expect(foreignWorkspaceResponse.status()).toBe(200);
 const foreignWorkspace=await foreignWorkspaceResponse.json();const foreignProjectResponse=await post(page.request,origin,"projects",{workspaceId:foreignWorkspace.id,name:"Foreign binding fixture"});expect(foreignProjectResponse.status()).toBe(201);const foreignProject=await foreignProjectResponse.json();
 const foreignResponse=await upload(page.request,origin,foreignProject.id,"foreign.stl",fixture);expect(foreignResponse.status()).toBe(201);const foreign=await foreignResponse.json();
 const evidence=(rows:Revision[]=revisions.slice(0,1))=>Buffer.from(JSON.stringify({schemaVersion:1,kind:"tool-evidence",tool:"inspect",sources:rows.map(r=>({name:r.sourceName,digest:r.digest,provenance:r.provenance})),evidence:{fixture:"Source-binding oracle; unverified computation"}}));
 const save=(ctx:APIRequestContext,body:Uint8Array,options:{key?:string;kind?:string;tool?:string;ids?:string[];name?:string;metadata?:unknown;digest?:string}={})=>ctx.post(`/api/pdm/artifacts?projectId=${project.id}`,{headers:{origin,"content-type":"application/octet-stream","x-request-key":options.key??randomUUID(),"x-expected-digest":options.digest??sha(body),"x-artifact-name":encodeURIComponent(options.name??"evidence.json"),"x-artifact-kind":options.kind??"evidence-json","x-artifact-tool":options.tool??"inspect","x-revision-ids":JSON.stringify(options.ids??[revisions[0].id]),...(options.metadata?{"x-artifact-metadata":encodeURIComponent(JSON.stringify(options.metadata))}:{})},data:Buffer.from(body)});
 const content=evidence(),key=randomUUID();
 const beforeFirst=await inventory();
 const first=await save(page.request,content,{key});expect(first.status()).toBe(201);const artifact=await first.json();expect(artifact.trust).toMatchObject({kind:"client-submitted",computationVerified:false,sourceBindingsVerified:true});
 const afterFirst=await inventory();const newObject=afterFirst.objects.find(value=>!beforeFirst.objects.some(previous=>previous.key===value.key));expect(newObject?.key).toBeTruthy();
 const objectKey=newObject?.key;if(!objectKey)throw Error("New artifact object not found");
 // Corrupt only this newly created synthetic object's bytes, then restore in finally.
 try {await getStorage().putObject(objectKey,Buffer.from("corrupt"),{contentType:"application/octet-stream",contentLength:7});expect((await page.request.get(`/api/pdm/artifacts/${artifact.id}/download`)).status()).toBe(503);await getStorage().putObject(objectKey,Buffer.alloc(content.length),{contentType:"application/octet-stream",contentLength:content.length});expect((await page.request.get(`/api/pdm/artifacts/${artifact.id}/download`)).status()).toBe(503)} finally {await getStorage().putObject(objectKey,content,{contentType:"application/json",contentLength:content.length})}
 expect(sha(await(await page.request.get(`/api/pdm/artifacts/${artifact.id}/download`)).body())).toBe(artifact.digest);
 const stableAfterFirst=await inventory();const replay=await save(page.request,content,{key});expect(replay.status()).toBe(200);expect((await replay.json()).id).toBe(artifact.id);expect(await inventory()).toEqual(stableAfterFirst);
 for(const response of [await save(page.request,content,{key,name:"changed.json"}),await save(page.request,content,{digest:"a".repeat(64)}),await save(page.request,content,{ids:[foreign.id]})])expect([404,409]).toContain(response.status());
 const wrongProvenance=evidence([{...revisions[0],provenance:{...revisions[0].provenance,notes:["tampered interpretation"]}}]);expect((await save(page.request,wrongProvenance)).status()).toBe(422);
 const wrongSource=evidence([{...revisions[0],digest:foreign.digest,sourceName:foreign.sourceName}]);expect((await save(page.request,wrongSource)).status()).toBe(422);expect(await inventory()).toEqual(stableAfterFirst);
 // Real session archive verification checks source bytes and report provenance, not a claimed JSON digest alone.
 const archive=await sessionBytes(revisions,originals.map(value=>new TextEncoder().encode(value)));
 const sessionResponse=await save(page.request,archive,{kind:"comparison-session",tool:"compare",ids:revisions.map(r=>r.id),name:"review.voxelspy"});expect(sessionResponse.status()).toBe(201);const session=await sessionResponse.json();
 const alteredRows=[revisions[0],{...revisions[1],provenance:{...revisions[1].provenance,notes:["different source interpretation"]}}];const alteredSession=await sessionBytes(alteredRows,originals.map(value=>new TextEncoder().encode(value)));
 const beforeTamper=await inventory();expect((await save(page.request,alteredSession,{kind:"comparison-session",tool:"compare",ids:revisions.map(r=>r.id),name:"changed.voxelspy"})).status()).toBe(422);
 const corrupt=archive.slice();corrupt[50]^=1;expect((await save(page.request,corrupt,{kind:"comparison-session",tool:"compare",ids:revisions.map(r=>r.id),name:"corrupt.voxelspy"})).status()).toBe(422);
 expect((await save(page.request,Buffer.from(fixture),{kind:"converted-model",tool:"convert",name:"derived.stl"})).status()).toBe(400);
 expect((await save(page.request,Buffer.from(fixture),{kind:"converted-model",tool:"convert",name:"derived.stl",metadata:{export:{format:"gltf",targetUnit:"inch",targetAxis:"right-handed-z-up"}}})).status()).toBe(422);expect(await inventory()).toEqual(beforeTamper);
 const comment=await post(page.request,origin,"artifact-comments",{artifactId:artifact.id,text:"Append-only API qualification"});expect(comment.status()).toBe(201);
 const viewerContext=await browser.newContext({baseURL});const viewer=await viewerContext.newPage();const viewerEmail=`artifact-viewer-${suffix}@example.invalid`;await login(viewer,viewerEmail);
 expect((await save(viewer.request,content)).status()).toBe(403);
 const invitationResponse=await authPost("organization/invite-member",{organizationId:workspace.id,email:viewerEmail,role:"member"});expect(invitationResponse.status()).toBe(200);const invitation=await invitationResponse.json();
 const accepted=await viewer.request.post("/api/auth/organization/accept-invitation",{headers:{origin},data:{invitationId:invitation.id}});expect(accepted.status()).toBe(200);
 expect((await viewer.request.get(`/api/pdm/artifacts/${artifact.id}/download`)).status()).toBe(200);
 expect((await save(viewer.request,content)).status()).toBe(403);expect((await post(viewer.request,origin,"artifact-comments",{artifactId:artifact.id,text:"Forbidden viewer comment"})).status()).toBe(403);
 const removed=await authPost("organization/remove-member",{organizationId:workspace.id,memberIdOrEmail:viewerEmail});expect(removed.status()).toBe(200);expect((await viewer.request.get(`/api/pdm/artifacts/${artifact.id}/download`)).status()).toBe(403);await viewerContext.close();
 let state=await(await page.request.get(`/api/pdm/state?workspaceId=${workspace.id}&projectId=${project.id}`)).json();
 const beforeArchive=state;expect((await post(page.request,origin,"archive",{projectId:project.id,archived:true,expectedVersion:state.selectedProject.version})).status()).toBe(200);
 expect((await save(page.request,content)).status()).toBe(409);expect((await post(page.request,origin,"artifact-comments",{artifactId:artifact.id,text:"Archived"})).status()).toBe(409);
 for(const row of [artifact,session]){const downloaded=await page.request.get(`/api/pdm/artifacts/${row.id}/download`);expect(downloaded.status()).toBe(200);expect(sha(await downloaded.body())).toBe(row.digest);expect(downloaded.headers()["content-disposition"]).toContain("attachment;")}
 state=await(await page.request.get(`/api/pdm/state?workspaceId=${workspace.id}&projectId=${project.id}`)).json();expect(state.artifacts).toEqual(beforeArchive.artifacts);expect(state.artifactComments).toEqual(beforeArchive.artifactComments);
 expect((await post(page.request,origin,"archive",{projectId:project.id,archived:false,expectedVersion:state.selectedProject.version})).status()).toBe(200);
 // Operators may lower the existing project retention knobs for this fixture. No limit is weakened by this test.
 if(state.limits.artifactCount>32) throw Error("API quota acceptance requires a synthetic server artifact count ceiling at most32.");
 const current=state.artifacts.length;
 for(let i=current;i<state.limits.artifactCount;i++)expect((await save(page.request,content)).status()).toBe(201);
 const fullInventory=await inventory();expect((await save(page.request,content)).status()).toBe(409);expect(await inventory()).toEqual(fullInventory);
 await info.attach("artifact-api-acceptance",{body:JSON.stringify({projectId:project.id,workspaceId:workspace.id,artifactId:artifact.id,sessionId:session.id,sourceBindings:true,replay:true,sourceTamperRefused:true,sessionTamperRefused:true,derivedMetadataRequired:true,viewerWriteDenied:true,revocation:true,archivedHistory:true,quota:true}),contentType:"application/json"});
});
