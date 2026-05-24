import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { apiRequest, saveSession } from '../services/api'

function ProfilePage({ session, onSessionChange }) {
  const [form, setForm] = useState({
    name: session.user?.name || '',
    phone: session.user?.phone || '',
    company: session.user?.company || '',
    department: session.user?.department || '',
    theme: session.user?.theme || 'dark',
  })
  const [message, setMessage] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    const updated = await apiRequest('/auth/profile', { method: 'PUT', body: JSON.stringify(form) })
    const nextSession = { ...session, user: updated.user }
    saveSession(nextSession)
    onSessionChange(nextSession)
    setMessage('Profile updated successfully')
  }

  return (
    <>
      <PageHeader title="Profile" subtitle="Keep operator details, company metadata, and theme preference current." />
      <section className="panel profile-panel">
        <form className="grid-form" onSubmit={submit}>
          <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
          <label>Company<input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></label>
          <label>Department<input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} /></label>
          <label>Theme<select value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value })}><option value="dark">dark</option><option value="light">light</option></select></label>
          <button className="button primary form-submit" type="submit">Save profile</button>
        </form>
        {message && <div className="success-note">{message}</div>}
      </section>
    </>
  )
}

export default ProfilePage
