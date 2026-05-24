import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import { apiRequest } from '../services/api'
import { formatDate } from '../utils/format'

function NotificationsPage({ notifications, onRefresh }) {
  const markAll = async () => {
    await apiRequest('/notifications/read-all', { method: 'PATCH' })
    onRefresh()
  }

  const markOne = async (id) => {
    await apiRequest(`/notifications/${id}/read`, { method: 'PATCH' })
    onRefresh()
  }

  return (
    <>
      <PageHeader title="Notifications" subtitle="Operational alerts for delayed shipments, assignments, and completed deliveries." actionLabel="Mark All Read" onAction={markAll} onRefresh={onRefresh} />
      <div className="notification-list">
        {notifications.map((notification) => (
          <article className={notification.read ? 'notification read' : 'notification'} key={notification._id}>
            <div>
              <strong>{notification.title}</strong>
              <p>{notification.message}</p>
              <span>{formatDate(notification.createdAt)}</span>
            </div>
            <StatusBadge value={notification.priority} />
            {!notification.read && <button type="button" onClick={() => markOne(notification._id)}>Mark read</button>}
          </article>
        ))}
      </div>
      {!notifications.length && <EmptyState />}
    </>
  )
}

export default NotificationsPage
