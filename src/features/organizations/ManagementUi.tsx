import type { ReactNode } from 'react'
import { ApiError } from '../../lib/api'
import { Button, Notice } from '../../components/ui'
import type { Page } from './model'

export function Result({ pending, error, children }: { pending?: boolean; error: Error | null; children?: ReactNode }) {
  if (pending) return <Notice>Loading…</Notice>
  if (error) return <RequestError error={error} />
  return children
}

function RequestError({ error }: { error: Error }) {
  const api = error instanceof ApiError ? error : undefined
  const problem = api?.problem
  const fields = Array.isArray(problem?.errors) ? problem.errors : []
  const code = typeof problem?.code === 'string' ? problem.code : undefined
  const traceId = typeof problem?.traceId === 'string' ? problem.traceId : undefined
  return <Notice tone="error">
    <div className="request-error">
      <p>{error.message}</p>
      {api?.status === 403 && <p>Check your access to this organization with an administrator.</p>}
      {api?.status === 409 && <p>Review the latest data and your input before trying again.</p>}
      {fields.length > 0 && <ul>{fields.map((item, index) => {
        const entry: unknown = item
        if (!entry || typeof entry !== 'object') return null
        const fieldError = entry as Record<string, unknown>
        if (typeof fieldError.field !== 'string') return null
        const reason = typeof fieldError.message === 'string' ? fieldError.message
          : typeof fieldError.constraint === 'string' ? fieldError.constraint : 'Invalid value'
        return <li key={index}>{fieldError.field} ({reason})</li>
      })}</ul>}
      {code && <small>Error code {code}</small>}
      {traceId && <small>Support reference {traceId}</small>}
    </div>
  </Notice>
}

export function StatusFilter({ value, onChange, statuses }: {
  value: string
  onChange: (value: string) => void
  statuses: Record<string, string>
}) {
  return <label>Status<select value={value} onChange={event => onChange(event.target.value)}>
    <option value="">All statuses</option>
    {Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
  </select></label>
}

export function Pager({ data, onPage }: { data?: Page<unknown>; onPage: (page: number) => void }) {
  if (!data || (data.totalPages < 2 && data.page === 0)) return null
  return <nav className="actions pager" aria-label="Pagination">
    <Button disabled={data.page === 0} onClick={() => onPage(data.page - 1)}>Previous</Button>
    <span role="status">Page {data.page + 1} of {Math.max(data.page + 1, data.totalPages)}</span>
    <Button disabled={data.page + 1 >= data.totalPages} onClick={() => onPage(data.page + 1)}>Next</Button>
  </nav>
}

export const field = (form: HTMLFormElement, name: string) => String(new FormData(form).get(name) ?? '').trim()

