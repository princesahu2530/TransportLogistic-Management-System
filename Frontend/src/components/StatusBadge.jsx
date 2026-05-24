import { titleCase } from '../utils/format'

function StatusBadge({ value, tone }) {
  const status = value || tone || 'default'
  return <span className={`badge badge-${status}`}>{titleCase(value || tone || 'Default')}</span>
}

export default StatusBadge
