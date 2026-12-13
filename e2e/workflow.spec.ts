import { randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'

test('registers, creates an organization, launches a workflow and completes its task', async ({ page }) => {
  const suffix = randomUUID()
  const email = 'e2e-' + suffix + '@example.test'
  const password = randomUUID()
  const slug = 'e2e-' + suffix

  await page.goto('/register')
  await page.getByLabel('Full name').fill('E2E Owner')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText('Account created. Sign in to continue.')).toBeVisible()
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible()

  await page.goto('/organizations')
  await page.getByLabel('Name', { exact: true }).fill('E2E Operations')
  await page.getByLabel('Slug').fill(slug)
  await page.getByRole('button', { name: 'Create organization' }).click()
  await expect(page.getByRole('heading', { name: 'E2E Operations' })).toBeVisible()
  const orgPath = new URL(page.url()).pathname

  // Set up a published definition through the real API so the browser can focus on operating it.
  const login = await page.request.post('/api/auth/login', { data: { email, password } })
  expect(login.ok()).toBeTruthy()
  const { accessToken } = await login.json()
  const headers = { Authorization: 'Bearer ' + accessToken }
  const profile = await page.request.get('/api/users/me', { headers })
  expect(profile.ok()).toBeTruthy()
  const { id: assignee } = await profile.json()
  async function post(path: string, data?: object) {
    const response = await page.request.post('/api' + orgPath + path, { headers, data })
    expect(response.ok(), path + ' returned HTTP ' + response.status()).toBeTruthy()
    return response.json()
  }
  const { id: template } = await post('/workflow-templates', { name: 'Collect test receipt' })
  const definition = '/workflow-templates/' + template
  const start = await post(definition + '/nodes', { nodeKey: 'start', nodeType: 'START', name: 'Start' })
  const task = await post(definition + '/nodes', {
    nodeKey: 'receipt', nodeType: 'TASK', name: 'Upload receipt',
    config: { assignee: { type: 'USER', id: assignee } },
  })
  const end = await post(definition + '/nodes', { nodeKey: 'end', nodeType: 'END', name: 'Accepted' })
  await post(definition + '/edges', { edgeKey: 'collect', sourceNodeId: start.id, targetNodeId: task.id })
  await post(definition + '/edges', { edgeKey: 'finish', sourceNodeId: task.id, targetNodeId: end.id })
  await post(definition + '/publish')

  const navigation = page.getByRole('navigation', { name: 'Organization navigation' })
  await navigation.getByRole('link', { name: 'Workflow runs' }).click()
  await page.getByLabel('Published version').selectOption({ label: 'Collect test receipt · Version 1' })
  await page.getByRole('button', { name: 'Launch workflow' }).click()
  await expect(page.getByText('Pinned version')).toBeVisible()
  await expect(page.getByText('Running', { exact: true })).toBeVisible()
  const runUrl = page.url()

  await navigation.getByRole('link', { name: 'My tasks' }).click()
  await page.getByRole('link', { name: 'Upload receipt' }).click()
  await page.getByRole('button', { name: 'Complete task' }).click()
  await expect(page.getByText('Completed', { exact: true }).first()).toBeVisible()
  await page.goto(runUrl)
  await expect(page.getByText('Last position: Accepted. Run completed.')).toBeVisible()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page.getByRole('heading', { name: 'Sign in to FlowPilot' })).toBeVisible()
})
