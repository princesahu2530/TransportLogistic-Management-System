import { useState } from 'react'
import EmptyState from '../components/EmptyState'
import FilterBar from '../components/FilterBar'
import Modal from '../components/Modal'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import { driverStatuses } from '../data/navigation'
import { apiRequest } from '../services/api'
import { getInitials } from '../utils/format'

const emptyDriver = {
  name: '',
  phone: '',
  email: '',
  licenseNumber: '',
  licenseType: 'HMV',
  availability: 'available',
  experienceYears: 1,
}

function DriversPage({ drivers, vehicles, filters, setFilters, onRefresh }) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyDriver)
  const [assigning, setAssigning] = useState(null)
  const [vehicleId, setVehicleId] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    await apiRequest('/drivers', { method: 'POST', body: JSON.stringify(form) })
    setShowForm(false)
    setForm(emptyDriver)
    onRefresh()
  }

  const assignVehicle = async (event) => {
    event.preventDefault()
    await apiRequest(`/drivers/${assigning._id}/assign-vehicle`, { method: 'POST', body: JSON.stringify({ vehicleId }) })
    setAssigning(null)
    setVehicleId('')
    onRefresh()
  }

  return (
    <>
      <PageHeader title="Drivers" subtitle="Manage availability, licenses, scores, and vehicle assignments." actionLabel="Add Driver" onAction={() => setShowForm(true)} onRefresh={onRefresh} />
      <FilterBar
        search={filters.search}
        onSearch={(search) => setFilters({ ...filters, search })}
        filters={[{ label: 'All availability', value: filters.availability, onChange: (availability) => setFilters({ ...filters, availability }), options: driverStatuses }]}
      />

      <div className="driver-grid">
        {drivers.map((driver) => (
          <article className="driver-card" key={driver._id}>
            <div className="driver-avatar">{getInitials(driver.name)}</div>
            <div className="driver-info">
              <strong>{driver.name}</strong>
              <span>{driver.phone}</span>
              <StatusBadge value={driver.availability} />
            </div>
            <div className="score-ring">{driver.performanceScore || 0}%</div>
            <div className="driver-stats">
              <span>{driver.totalDeliveries || 0} deliveries</span>
              <span>{driver.rating || 0} rating</span>
              <span>{driver.vehicleAssigned?.vehicleNumber || 'No vehicle'}</span>
            </div>
            <button type="button" onClick={() => setAssigning(driver)}>Assign vehicle</button>
          </article>
        ))}
      </div>
      {!drivers.length && <EmptyState />}

      {showForm && (
        <Modal title="Add Driver" onClose={() => setShowForm(false)}>
          <form className="grid-form" onSubmit={submit}>
            <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
            <label>Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></label>
            <label>Email<input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
            <label>License<input value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} required /></label>
            <label>License Type<select value={form.licenseType} onChange={(e) => setForm({ ...form, licenseType: e.target.value })}>{['LMV', 'HMV', 'HGMV', 'PSV'].map((type) => <option key={type}>{type}</option>)}</select></label>
            <label>Experience<input type="number" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: Number(e.target.value) })} /></label>
            <button className="button primary form-submit" type="submit">Save driver</button>
          </form>
        </Modal>
      )}

      {assigning && (
        <Modal title={`Assign Vehicle to ${assigning.name}`} onClose={() => setAssigning(null)}>
          <form className="stack-form" onSubmit={assignVehicle}>
            <label>Vehicle<select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} required><option value="">Select vehicle</option>{vehicles.map((vehicle) => <option key={vehicle._id} value={vehicle._id}>{vehicle.vehicleNumber}</option>)}</select></label>
            <button className="button primary" type="submit">Assign vehicle</button>
          </form>
        </Modal>
      )}
    </>
  )
}

export default DriversPage
