import { useState } from 'react'
import EmptyState from '../components/EmptyState'
import FilterBar from '../components/FilterBar'
import Modal from '../components/Modal'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import { vehicleStatuses, vehicleTypes } from '../data/navigation'
import { apiRequest } from '../services/api'

const emptyVehicle = {
  vehicleNumber: '',
  type: 'truck',
  brand: '',
  model: '',
  year: 2024,
  capacity: { value: 1, unit: 'tons' },
  fuelType: 'diesel',
  currentStatus: 'available',
  fuelLevel: 100,
  odometer: 0,
}

function FleetPage({ vehicles, filters, setFilters, onRefresh }) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyVehicle)
  const [saving, setSaving] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    await apiRequest('/vehicles', { method: 'POST', body: JSON.stringify(form) })
    setSaving(false)
    setShowForm(false)
    setForm(emptyVehicle)
    onRefresh()
  }

  const changeStatus = async (vehicle, status) => {
    await apiRequest(`/vehicles/${vehicle._id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })
    onRefresh()
  }

  return (
    <>
      <PageHeader title="Fleet" subtitle="Monitor availability, fuel levels, vehicle health, and assignment status." actionLabel="Add Vehicle" onAction={() => setShowForm(true)} onRefresh={onRefresh} />
      <FilterBar
        search={filters.search}
        onSearch={(search) => setFilters({ ...filters, search })}
        filters={[
          { label: 'All status', value: filters.status, onChange: (status) => setFilters({ ...filters, status }), options: vehicleStatuses },
          { label: 'All types', value: filters.type, onChange: (type) => setFilters({ ...filters, type }), options: vehicleTypes },
        ]}
      />

      <div className="fleet-grid">
        {vehicles.map((vehicle) => (
          <article className="fleet-card" key={vehicle._id}>
            <div className="fleet-top">
              <span style={{ background: vehicle.color || '#3b82f6' }} />
              <div>
                <strong>{vehicle.vehicleNumber}</strong>
                <small>{vehicle.brand} {vehicle.model}</small>
              </div>
              <StatusBadge value={vehicle.currentStatus} />
            </div>
            <div className="meter">
              <div><span style={{ width: `${vehicle.fuelLevel || 0}%` }} /></div>
              <small>{vehicle.fuelLevel || 0}% fuel</small>
            </div>
            <div className="fleet-meta">
              <span>{vehicle.type}</span>
              <span>{vehicle.capacity?.value} {vehicle.capacity?.unit}</span>
              <span>{vehicle.currentLocation?.address || 'No location'}</span>
            </div>
            <select value={vehicle.currentStatus} onChange={(event) => changeStatus(vehicle, event.target.value)}>
              {vehicleStatuses.map((status) => <option key={status}>{status}</option>)}
            </select>
          </article>
        ))}
      </div>
      {!vehicles.length && <EmptyState />}

      {showForm && (
        <Modal title="Add Vehicle" onClose={() => setShowForm(false)}>
          <form className="grid-form" onSubmit={submit}>
            <label>Vehicle Number<input value={form.vehicleNumber} onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })} required /></label>
            <label>Type<select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>{vehicleTypes.map((type) => <option key={type}>{type}</option>)}</select></label>
            <label>Brand<input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></label>
            <label>Model<input value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} /></label>
            <label>Capacity<input type="number" value={form.capacity.value} onChange={(e) => setForm({ ...form, capacity: { ...form.capacity, value: Number(e.target.value) } })} /></label>
            <label>Fuel Level<input type="number" value={form.fuelLevel} onChange={(e) => setForm({ ...form, fuelLevel: Number(e.target.value) })} /></label>
            <button className="button primary form-submit" disabled={saving} type="submit">Save vehicle</button>
          </form>
        </Modal>
      )}
    </>
  )
}

export default FleetPage
