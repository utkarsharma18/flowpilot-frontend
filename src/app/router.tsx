import { useEffect, useRef, useState } from 'react'
import { useOrganizations } from '../features/organizations/model'
import { Activity, ArrowRight, GitFork, LayoutGrid } from 'lucide-react'
import { createBrowserRouter, Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { Button, PageHeading } from '../components/ui'
import { BackendStatus } from '../features/status/BackendStatus'
import { AuthPage, RequireSession } from '../features/auth/AuthPages'
import { signOut, useSession } from '../features/auth/session'
import { Organizations, OrganizationLayout, OrganizationOverview } from '../features/organizations/OrganizationPages'
import { Members } from '../features/organizations/Members'
import { Teams } from '../features/organizations/Teams'
import { WorkflowAccess, WorkflowLibrary, WorkflowOrganizations } from '../features/workflows/Library'
import { RuntimeAccess, RuntimeOrganizations, RunPage, RunsPage } from '../features/execution/Runs'
import { NotificationsPage } from '../features/execution/Notifications'
import { ReportsPage } from '../features/execution/Reports'
import { SlaPage } from '../features/execution/SlaPage'
import { TaskPage, TasksPage } from '../features/execution/Tasks'
import { sections } from './sections'

const navigation = [
  { path: '/', label: 'Overview', icon: LayoutGrid },
  ...sections,
  { path: '/status', label: 'System status', icon: Activity },
]

function Layout() {
  const { pathname } = useLocation()
  const scroll = useRef<HTMLDivElement>(null)
  const main = useRef<HTMLElement>(null)
  const previousPath = useRef(pathname)
  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    scroll.current?.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [pathname])
  const session = useSession()
  const navigate = useNavigate()
  const currentOrg = routeOrganization(pathname)
  const current = navigation.find(item => item.path === pathname || (item.path !== '/' && pathname.startsWith(item.path + '/')))?.label
    ?? (pathname === '/login' ? 'Sign in' : pathname === '/register' ? 'Create account' : 'Page')
  return (
    <div className="shell">
      <a className="skip-link" href="#main">Skip to content</a>
      <aside className="sidebar">
        <Link className="brand" to="/"><span className="brand-icon"><GitFork size={21} /></span>FlowPilot</Link>
        <nav aria-label="Main navigation">
          {navigation.map(({ path, label, icon: Icon }) => (
            <NavLink key={path} to={path} end={path === '/'}><Icon size={18} />{label}</NavLink>
          ))}
        </nav>
      </aside>
      <div className="workspace">
        <header className="topbar"><span>Workspace</span><span aria-hidden="true">/</span><strong>{current}</strong>
          {session.status === 'signed-in' && <OrganizationSwitcher key={currentOrg} currentId={currentOrg} />}
          <div className="account-actions">{session.status === 'signed-in' ? <>
            <span>{session.profile.fullName}</span>
            <Button onClick={() => {
              void signOut().catch(() => undefined)
              void navigate('/login', { replace: true })
            }}>Sign out</Button>
          </> : session.status === 'anonymous' && pathname !== '/login' &&
            <Link className="text-link" to="/login">Sign in</Link>}</div>
        </header>
        <div ref={scroll} className="workspace-scroll">
          <main ref={main} id="main" className="content" tabIndex={-1}><Outlet /></main>
        </div>
      </div>
    </div>
  )
}

const routeOrganization = (pathname: string) => /^\/organizations\/([^/]+)/.exec(pathname)?.[1] ?? ''

function OrganizationSwitcher({ currentId }: { currentId: string }) {
  const orgs = useOrganizations()
  const navigate = useNavigate()
  const [selection, setSelection] = useState(currentId)
  const selected = orgs.data?.find(org => org.id === selection)
  if (!orgs.data?.length) return null
  return <form className="organization-switcher" onSubmit={event => {
    event.preventDefault()
    if (selected && selected.id !== currentId) void navigate('/organizations/' + encodeURIComponent(selected.id))
  }}>
    <label className="organization-switcher">Organization
      <select value={selected?.id ?? ''} onChange={event => setSelection(event.target.value)}>
        <option value="" disabled>Choose organization</option>
        {orgs.data.map(org => <option key={org.id} value={org.id}>{org.name} ({org.slug})</option>)}
      </select>
    </label>
    <Button type="submit" disabled={!selected || selected.id === currentId}>Switch</Button>
  </form>
}

function Overview() {
  return (
    <>
      <PageHeading title="Workflow overview" description="Explore FlowPilot’s workspace and check the connection to its backend." />
      <div className="overview">
        <BackendStatus />
        <section aria-labelledby="workspace-heading" className="modules">
          <h2 id="workspace-heading">Workspace sections</h2>
          {sections.map(({ path, label, description, icon: Icon, color }) => (
            <Link className="panel module-link" key={path} to={path}>
              <span className={`tile-icon ${color}`}><Icon size={20} /></span>
              <span><strong>{label}</strong><small>{description}</small></span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          ))}
        </section>
      </div>
    </>
  )
}

function Unavailable({ title, description }: { title: string; description: string }) {
  return <><PageHeading title={title} description={description} /><Link className="text-link" to="/">Back to overview</Link></>
}

export const router = createBrowserRouter([{
  element: <Layout />,
  children: [
    { index: true, element: <Overview /> },
    { path: 'status', element: <><PageHeading title="System status" description="Check whether the backend is responding." /><BackendStatus /></> },
    { path: 'login', element: <AuthPage key="login" /> },
    { path: 'register', element: <AuthPage key="register" registration /> },
    { element: <RequireSession />, children: [
      { path: 'organizations', children: [
        { index: true, element: <Organizations /> },
        { path: ':orgId', element: <OrganizationLayout />, children: [
          { index: true, element: <OrganizationOverview /> },
          { path: 'members', element: <Members /> },
          { path: 'teams', element: <Teams /> },
          { path: 'sla', element: <SlaPage /> },
          { path: 'analytics', element: <ReportsPage /> },
          { path: 'audit', element: <ReportsPage audit /> },
          { path: 'notifications', element: <NotificationsPage /> },
          { element: <RuntimeAccess />, children: [
            { path: 'runs', element: <RunsPage /> },
            { path: 'runs/:runId', element: <RunPage /> },
            { path: 'tasks', element: <TasksPage /> },
            { path: 'tasks/:taskId', element: <TaskPage /> },
          ] },
          { path: 'workflows', element: <WorkflowAccess />, children: [
            { index: true, element: <WorkflowLibrary /> },
            { path: ':templateId', lazy: async () => ({ Component: (await import('../features/workflows/Designer')).WorkflowDesigner }) },
          ] },
        ] },
      ] },
      { path: 'workflows', element: <WorkflowOrganizations /> },
      { path: 'runs', element: <RuntimeOrganizations section="runs" /> },
      { path: 'tasks', element: <RuntimeOrganizations section="tasks" /> },
    ] },
    { path: '*', element: <Unavailable title="Page not found" description="Check the address or return to the overview." /> },
  ],
  errorElement: <main className="content"><Unavailable title="Unable to load this page" description="Return to the overview and try again." /></main>,
}])
