import Icon from './Icon'

function PageHeader({ title, subtitle, actionLabel, onAction, onRefresh }) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="page-actions">
        {onRefresh && (
          <button className="icon-button" type="button" onClick={onRefresh} title="Refresh">
            <Icon name="refresh" />
          </button>
        )}
        {actionLabel && (
          <button className="button primary" type="button" onClick={onAction}>
            <Icon name="plus" />
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  )
}

export default PageHeader
