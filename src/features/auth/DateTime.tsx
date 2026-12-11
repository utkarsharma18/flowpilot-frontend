import { useSession } from './session'

function formatter(timeZone?: string) {
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit',
    timeZoneName: 'short', timeZone,
  }
  try {
    return new Intl.DateTimeFormat(undefined, options)
  } catch (error) {
    if (!(error instanceof RangeError)) throw error
    return new Intl.DateTimeFormat(undefined, { ...options, timeZone: undefined })
  }
}

export function DateTime({ value }: { value: string }) {
  const session = useSession()
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return <span>Date unavailable</span>
  const zone = session.status === 'signed-in' ? session.profile.timezone ?? undefined : undefined
  return <time dateTime={value}>{formatter(zone).format(date)}</time>
}
