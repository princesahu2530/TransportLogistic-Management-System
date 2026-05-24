import EmptyState from '../components/EmptyState'
import FilterBar from '../components/FilterBar'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import { formatDate } from '../utils/format'

function ActivityPage({ logs, filters, setFilters, onRefresh }) {
  return (
    <>
      <PageHeader title="Activity Logs" subtitle="Audit trail for shipment, vehicle, driver, and user events." onRefresh={onRefresh} />
      <FilterBar
        search={filters.search}
        onSearch={(search) => setFilters({ ...filters, search })}
        filters={[
          { label: 'All entities', value: filters.entity, onChange: (entity) => setFilters({ ...filters, entity }), options: ['shipment', 'vehicle', 'driver', 'user'] },
          { label: 'All actions', value: filters.action, onChange: (action) => setFilters({ ...filters, action }), options: ['created', 'updated', 'deleted', 'assigned', 'status_changed', 'login'] },
        ]}
      />
      <section className="timeline">
        {logs.map((log) => (
          <article key={log._id}>
            <span className="timeline-dot" />
            <div>
              <strong>{log.description}</strong>
              <p>{log.actorName} as {log.actorRole?.replaceAll('_', ' ')}</p>
            </div>
            <StatusBadge value={log.action} />
            <time>{formatDate(log.createdAt)}</time>
          </article>
        ))}
      </section>
      {!logs.length && <EmptyState />}
    </>
  )
}

export default ActivityPage
