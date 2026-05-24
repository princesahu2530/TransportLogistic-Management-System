import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import { formatCurrency } from '../utils/format'

function ReportsPage({ reports, onRefresh }) {
  const totalRevenue = (reports?.shipments || []).reduce((sum, shipment) => sum + (shipment.cost || 0), 0)
  const totalDistance = (reports?.shipments || []).reduce((sum, shipment) => sum + (shipment.distance || 0), 0)

  return (
    <>
      <PageHeader title="Reports" subtitle="Delivery performance, revenue, driver rankings, and fleet usage." onRefresh={onRefresh} />
      <div className="stats-grid compact">
        <article className="stat-tile accent-green"><span>Shipment Revenue</span><strong>{formatCurrency(totalRevenue)}</strong><small>from report range</small></article>
        <article className="stat-tile accent-blue"><span>Total Distance</span><strong>{totalDistance} km</strong><small>planned shipment distance</small></article>
        <article className="stat-tile accent-amber"><span>Driver Records</span><strong>{reports?.driverStats?.length || 0}</strong><small>ranked by deliveries</small></article>
        <article className="stat-tile accent-red"><span>Vehicle Records</span><strong>{reports?.vehicleStats?.length || 0}</strong><small>sorted by trips</small></article>
      </div>

      <section className="panel">
        <div className="panel-head"><h2>Shipment Ledger</h2></div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Tracking</th><th>Route</th><th>Distance</th><th>Cost</th><th>Status</th></tr></thead>
            <tbody>
              {(reports?.shipments || []).map((shipment) => (
                <tr key={shipment._id}>
                  <td><strong>{shipment.trackingId}</strong><span>{shipment.title}</span></td>
                  <td>{shipment.source?.city} to {shipment.destination?.city}</td>
                  <td>{shipment.distance || 0} km</td>
                  <td>{formatCurrency(shipment.cost)}</td>
                  <td><StatusBadge value={shipment.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!reports?.shipments?.length && <EmptyState />}
        </div>
      </section>
    </>
  )
}

export default ReportsPage
