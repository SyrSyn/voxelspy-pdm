import { expect, type APIRequestContext, type Page } from "@playwright/test"
import { createHash, randomUUID } from "node:crypto"
if (process.env.PDM_TEST_ALLOW_MUTATIONS !== "isolated-local-fixtures") throw new Error("Browser mutations require the explicitly marked isolated fixture environment.")
const mailpit = process.env.PDM_TEST_MAILPIT_URL
const appOrigin = process.env.PDM_TEST_URL
if (!mailpit || !appOrigin) throw new Error('Explicit fixture URLs are required.')
export const fixture = `solid tetra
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
export const digest = (value: string) => createHash('sha256').update(value).digest('hex')
export async function login(page: Page, email: string) {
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
  const destination = new URL(link)
  if (destination.origin !== appOrigin || destination.pathname !== '/api/auth/magic-link/verify')
    throw new Error('The captured sign-in link does not belong to the approved fixture.')
  await page.goto(destination.href)
  await expect(page.getByRole('button', { name: 'Sign out', exact: true })).toBeVisible()
  await expect(page.getByRole('status')).toContainText('Workspace is up to date')
}
export async function createWorkspace(page: Page, name: string, slug: string) {
  await page.getByText('Create a private workspace', { exact: true }).click()
  await page.getByLabel('Workspace name', { exact: true }).fill(name)
  await page.getByLabel('Workspace slug', { exact: true }).fill(slug)
  await page.getByRole('button', { name: 'Create workspace', exact: true }).click()
  await expect(page.getByRole('combobox', { name: 'Current workspace', exact: true })).toContainText(name)
  await expect(page.getByRole('status')).toContainText('Workspace is up to date')
}
export async function post(request: APIRequestContext, baseURL: string, path: string, data: unknown) {
  return request.post(`/api/pdm/${path}`, { headers: { origin: baseURL }, data })
}
export async function upload(request: APIRequestContext, baseURL: string, projectId: string, name: string, contents: string, key = randomUUID(), extra: Record<string, string> = {}) {
  return request.post(`/api/pdm/revisions?projectId=${projectId}`, { headers: { origin: baseURL, 'content-type': 'application/octet-stream', 'x-model-name': encodeURIComponent(name), 'x-request-key': key, 'x-expected-digest': digest(contents), ...extra }, data: Buffer.from(contents) })
}
