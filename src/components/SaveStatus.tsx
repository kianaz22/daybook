interface SaveStatusProps {
  status: 'idle' | 'saving' | 'saved' | 'error'
  message?: string
}

export function SaveStatus({ status, message }: SaveStatusProps) {
  if (status === 'idle') return null

  const text =
    message ??
    (status === 'saving'
      ? 'Saving…'
      : status === 'saved'
        ? 'Saved'
        : 'Could not save')

  return (
    <p
      className={[
        'text-sm',
        status === 'error' ? 'text-danger' : 'text-muted',
      ].join(' ')}
      aria-live="polite"
    >
      {text}
    </p>
  )
}
