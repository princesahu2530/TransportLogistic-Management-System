import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import { formatDate, percent } from '../utils/format'

function DashboardPage({ dashboard, loading, onRefresh }) {
  const stats = dashboard?.stats || {}
  const trendMax = Math.max(...(dashboard?.monthlyTrend || []).map((item) => item.created), 1)

  return (
    <>
      <PageHeader
        title="Operations Dashboard"
        subtitle="A real-time view of shipments, drivers, fleet readiness, and delivery health."
        onRefresh={onRefresh}
      />

      <div className="stats-grid">
        <StatCard label="Total Shipments" value={stats.totalShipments || 0} detail={`${stats.activeDeliveries || 0} active deliveries`} />
        <StatCard label="Fleet Ready" value={stats.availableVehicles || 0} detail={`${stats.totalVehicles || 0} vehicles total`} accent="green" />
        <StatCard label="Drivers Available" value={stats.availableDrivers || 0} detail={`${stats.totalDrivers || 0} active drivers`} accent="amber" />
        <StatCard label="Delayed" value={stats.delayedDeliveries || 0} detail={`${stats.deliveryGrowth || 0}% delivery growth`} accent="red" />
      </div>

      <div className="dashboard-grid">
        <section className="panel wide">
          <div className="panel-head">
            <h2>Monthly Movement</h2>
            <span>{loading ? 'Loading...' : 'Last 6 months'}</span>
          </div>
          <div className="bar-chart">
            {(dashboard?.monthlyTrend || []).map((item) => (
              <div className="bar-group" key={item.month}>
                <div className="bar-stack">
                  <span style={{ height: `${percent(item.created, trendMax)}%` }} />
                  <i style={{ height: `${percent(item.delivered, trendMax)}%` }} />
                </div>
                <small>{item.month}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Fleet Utilization</h2>
          </div>
          <div className="util-list">
            {(dashboard?.vehicleUtilization || []).map((item) => (
              <div key={item.name}>
                <span style={{ background: item.color }} />
                <strong>{item.name}</strong>
                <em>{item.value}</em>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="dashboard-grid">
        <section className="panel wide">
          <div className="panel-head">
            <h2>Recent Shipments</h2>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tracking</th>
                  <th>Route</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {(dashboard?.recentShipments || []).map((shipment) => (
                  <tr key={shipment._id}>
                    <td><strong>{shipment.trackingId}</strong><span>{shipment.title}</span></td>
                    <td>{shipment.source?.city} to {shipment.destination?.city}</td>
                    <td><StatusBadge value={shipment.priority} /></td>
                    <td><StatusBadge value={shipment.status} /></td>
                    <td>{formatDate(shipment.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!dashboard?.recentShipments?.length && <EmptyState />}
          </div>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Top Drivers</h2>
          </div>
          <div className="driver-rank">
            {(dashboard?.topDrivers || []).map((driver, index) => (
              <div key={driver._id}>
                <b>{index + 1}</b>
                <span>
                  <strong>{driver.name}</strong>
                  <small>{driver.successfulDeliveries}/{driver.totalDeliveries} successful</small>
                </span>
                <em>{driver.performanceScore}%</em>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}

export default DashboardPage
