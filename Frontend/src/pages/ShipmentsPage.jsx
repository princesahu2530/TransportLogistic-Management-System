import { useState } from 'react'
import EmptyState from '../components/EmptyState'
import FilterBar from '../components/FilterBar'
import Modal from '../components/Modal'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import { priorities, shipmentStatuses, workflowStages } from '../data/navigation'
import { apiRequest } from '../services/api'
import { formatCurrency, formatDate } from '../utils/format'

const emptyShipment = {
  title: '',
  description: '',
  priority: 'medium',
  cargo: { type: 'General Goods', weight: 1, unit: 'tons', quantity: 1 },
  source: { address: '', city: '', state: '' },
  destination: { address: '', city: '', state: '' },
  distance: 0,
  customerName: '',
  customerPhone: '',
  cost: 0,
}

function ShipmentsPage({ shipments, vehicles, drivers, filters, setFilters, onRefresh }) {
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(emptyShipment)
  const [statusForm, setStatusForm] = useState({ status: 'in_transit', workflowStage: 'in_transit', note: '' })
  const [assignForm, setAssignForm] = useState({ vehicleId: '', driverId: '' })
  const [saving, setSaving] = useState(false)

  const createShipment = async (event) => {
    event.preventDefault()
    setSaving(true)
    await apiRequest('/shipments', { method: 'POST', body: JSON.stringify(form) })
    setSaving(false)
    setModal(null)
    setForm(emptyShipment)
    onRefresh()
  }

  const updateStatus = async (event) => {
    event.preventDefault()
    setSaving(true)
    await apiRequest(`/shipments/${modal._id}/status`, { method: 'PATCH', body: JSON.stringify(statusForm) })
    setSaving(false)
    setModal(null)
    onRefresh()
  }

  const assignShipment = async (event) => {
    event.preventDefault()
    setSaving(true)
    await apiRequest(`/shipments/${modal._id}/assign`, { method: 'POST', body: JSON.stringify(assignForm) })
    setSaving(false)
    setModal(null)
    onRefresh()
  }

  return (
    <>
      <PageHeader title="Shipments" subtitle="Create, assign, track, and update every delivery workflow." actionLabel="New Shipment" onAction={() => setModal('create')} onRefresh={onRefresh} />
      <FilterBar
        search={filters.search}
        onSearch={(search) => setFilters({ ...filters, search })}
        filters={[
          { label: 'All statuses', value: filters.status, onChange: (status) => setFilters({ ...filters, status }), options: shipmentStatuses },
          { label: 'All priorities', value: filters.priority, onChange: (priority) => setFilters({ ...filters, priority }), options: priorities },
        ]}
      />

      <div className="shipment-board">
        {['pending', 'assigned', 'in_transit', 'delivered'].map((status) => (
          <section className="board-column" key={status}>
            <h3>{status.replaceAll('_', ' ')}</h3>
            {shipments.filter((shipment) => shipment.status === status).slice(0, 4).map((shipment) => (
              <article className="shipment-card" key={shipment._id}>
                <div>
                  <strong>{shipment.trackingId}</strong>
                  <StatusBadge value={shipment.priority} />
                </div>
                <p>{shipment.title}</p>
                <span>{shipment.source?.city} to {shipment.destination?.city}</span>
              </article>
            ))}
          </section>
        ))}
      </div>

      <section className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Shipment</th>
                <th>Route</th>
                <th>Driver / Vehicle</th>
                <th>Cost</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {shipments.map((shipment) => (
                <tr key={shipment._id}>
                  <td><strong>{shipment.trackingId}</strong><span>{shipment.title}</span></td>
                  <td>{shipment.source?.city} to {shipment.destination?.city}<span>{formatDate(shipment.estimatedDelivery)}</span></td>
                  <td>{shipment.assignedDriver?.name || 'Unassigned'}<span>{shipment.assignedVehicle?.vehicleNumber || 'No vehicle'}</span></td>
                  <td>{formatCurrency(shipment.cost)}</td>
                  <td><StatusBadge value={shipment.status} /></td>
                  <td className="row-actions">
                    <button type="button" onClick={() => { setModal(shipment); setAssignForm({ vehicleId: '', driverId: '' }) }}>Assign</button>
                    <button type="button" onClick={() => { setModal({ ...shipment, mode: 'status' }); setStatusForm({ status: shipment.status, workflowStage: shipment.workflowStage || 'in_transit', note: '' }) }}>Status</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!shipments.length && <EmptyState />}
        </div>
      </section>

      {modal === 'create' && (
        <Modal title="Create Shipment" onClose={() => setModal(null)}>
          <form className="grid-form" onSubmit={createShipment}>
            <label>Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
            <label>Priority<select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>{priorities.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Cargo Type<input value={form.cargo.type} onChange={(e) => setForm({ ...form, cargo: { ...form.cargo, type: e.target.value } })} /></label>
            <label>Weight<input type="number" value={form.cargo.weight} onChange={(e) => setForm({ ...form, cargo: { ...form.cargo, weight: Number(e.target.value) } })} /></label>
            <label>Source City<input value={form.source.city} onChange={(e) => setForm({ ...form, source: { ...form.source, city: e.target.value } })} required /></label>
            <label>Source Address<input value={form.source.address} onChange={(e) => setForm({ ...form, source: { ...form.source, address: e.target.value } })} required /></label>
            <label>Destination City<input value={form.destination.city} onChange={(e) => setForm({ ...form, destination: { ...form.destination, city: e.target.value } })} required /></label>
            <label>Destination Address<input value={form.destination.address} onChange={(e) => setForm({ ...form, destination: { ...form.destination, address: e.target.value } })} required /></label>
            <label>Customer<input value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} /></label>
            <label>Cost<input type="number" value={form.cost} onChange={(e) => setForm({ ...form, cost: Number(e.target.value) })} /></label>
            <button className="button primary form-submit" disabled={saving} type="submit">{saving ? 'Saving...' : 'Create shipment'}</button>
          </form>
        </Modal>
      )}

      {modal?._id && modal.mode !== 'status' && (
        <Modal title={`Assign ${modal.trackingId}`} onClose={() => setModal(null)}>
          <form className="stack-form" onSubmit={assignShipment}>
            <label>Vehicle<select value={assignForm.vehicleId} onChange={(e) => setAssignForm({ ...assignForm, vehicleId: e.target.value })}><option value="">Select vehicle</option>{vehicles.map((vehicle) => <option value={vehicle._id} key={vehicle._id}>{vehicle.vehicleNumber}</option>)}</select></label>
            <label>Driver<select value={assignForm.driverId} onChange={(e) => setAssignForm({ ...assignForm, driverId: e.target.value })}><option value="">Select driver</option>{drivers.map((driver) => <option value={driver._id} key={driver._id}>{driver.name}</option>)}</select></label>
            <button className="button primary" disabled={saving} type="submit">Assign shipment</button>
          </form>
        </Modal>
      )}

      {modal?.mode === 'status' && (
        <Modal title={`Update ${modal.trackingId}`} onClose={() => setModal(null)}>
          <form className="stack-form" onSubmit={updateStatus}>
            <label>Status<select value={statusForm.status} onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}>{shipmentStatuses.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Workflow<select value={statusForm.workflowStage} onChange={(e) => setStatusForm({ ...statusForm, workflowStage: e.target.value })}>{workflowStages.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Note<textarea value={statusForm.note} onChange={(e) => setStatusForm({ ...statusForm, note: e.target.value })} /></label>
            <button className="button primary" disabled={saving} type="submit">Update status</button>
          </form>
        </Modal>
      )}
    </>
  )
}

export default ShipmentsPage
