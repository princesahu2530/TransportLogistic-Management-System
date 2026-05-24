function EmptyState({ title = 'No records found', message = 'Try changing filters or refresh the page.' }) {
  return (
    <div className="empty-state">
      <strong>{title}</strong>
      <span>{message}</span>
    </div>
  )
}

export default EmptyState
