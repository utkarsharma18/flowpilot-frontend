import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Button, Notice } from './ui'
import { Result } from '../features/organizations/ManagementUi'
import { ApiError } from '../lib/api'

afterEach(cleanup)

describe('shared UI controls', () => {
  it('keeps ordinary buttons from submitting their enclosing form', () => {
    const submit = vi.fn()
    render(<form onSubmit={submit}><Button>Refresh</Button></form>)
    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }))
    expect(submit).not.toHaveBeenCalled()
  })

  it('announces errors and progress using distinct accessibility roles', () => {
    render(<><Notice tone="error">Save failed</Notice><Notice>Loading</Notice></>)
    expect(screen.getByRole('alert').textContent).toContain('Save failed')
    expect(screen.getByRole('status').textContent).toContain('Loading')
  })

  it('explains conflicts and displays the support reference', () => {
    render(<Result error={new ApiError(409, 'The workflow changed.', { traceId: 'fixture-reference' })} />)
    const message = screen.getByRole('alert').textContent
    expect(message).toContain('The workflow changed.')
    expect(message).toContain('Review the latest data')
    expect(message).toContain('fixture-reference')
  })
})
