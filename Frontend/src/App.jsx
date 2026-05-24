import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'
import Layout from './components/Layout'
import ActivityPage from './pages/ActivityPage'
import DashboardPage from './pages/DashboardPage'
import DriversPage from './pages/DriversPage'
import FleetPage from './pages/FleetPage'
import LoginPage from './pages/LoginPage'
import NotificationsPage from './pages/NotificationsPage'
import ProfilePage from './pages/ProfilePage'
import ReportsPage from './pages/ReportsPage'
import ShipmentsPage from './pages/ShipmentsPage'
import { apiRequest, clearSession, getStoredSession, queryString } from './services/api'

const defaultFilters = {
  shipments: { search: '', status: '', priority: '' },
  vehicles: { search: '', status: '', type: '' },
  drivers: { search: '', availability: '' },
  activity: { search: '', entity: '', action: '' },
}

function App() {
  const [session, setSession] = useState(getStoredSession())
  const [activePage, setActivePage] = useState('dashboard')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState(defaultFilters)
  const [data, setData] = useState({
    dashboard: null,
    shipments: [],
    vehicles: [],
    drivers: [],
    reports: null,
    notifications: [],
    unread: 0,
    activity: [],
  })

  const updateFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }))

  const loadData = useCallback(async () => {
    if (!session?.token) return
    setLoading(true)
    setError('')
    try {
      const [dashboard, shipments, vehicles, drivers, reports, notifications, activity] = await Promise.all([
        apiRequest('/analytics/dashboard'),
        apiRequest(`/shipments${queryString({ ...filters.shipments, limit: 50 })}`),
        apiRequest(`/vehicles${queryString({ ...filters.vehicles, limit: 50 })}`),
        apiRequest(`/drivers${queryString({ ...filters.drivers, limit: 50 })}`),
        session.user?.role === 'driver' ? Promise.resolve({ data: null }) : apiRequest('/analytics/reports'),
        apiRequest('/notifications'),
        session.user?.role === 'driver' ? Promise.resolve({ data: [] }) : apiRequest(`/activity-logs${queryString({ ...filters.activity, limit: 50 })}`),
      ])

      setData({
        dashboard: dashboard.data,
        shipments: shipments.data || [],
        vehicles: vehicles.data || [],
        drivers: drivers.data || [],
        reports: reports.data,
        notifications: notifications.data || [],
        unread: notifications.unread || 0,
        activity: activity.data || [],
      })
    } catch (err) {
      setError(err.message)
      if (err.message.toLowerCase().includes('token')) {
        clearSession()
        setSession(null)
      }
    } finally {
      setLoading(false)
    }
  }, [filters, session])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    document.documentElement.dataset.theme = session?.user?.theme || 'dark'
  }, [session])

  const pages = useMemo(() => ({
    dashboard: <DashboardPage dashboard={data.dashboard} loading={loading} onRefresh={loadData} />,
    shipments: (
      <ShipmentsPage
        shipments={data.shipments}
        vehicles={data.vehicles}
        drivers={data.drivers}
        filters={filters.shipments}
        setFilters={(next) => updateFilter('shipments', next)}
        onRefresh={loadData}
      />
    ),
    fleet: <FleetPage vehicles={data.vehicles} filters={filters.vehicles} setFilters={(next) => updateFilter('vehicles', next)} onRefresh={loadData} />,
    drivers: <DriversPage drivers={data.drivers} vehicles={data.vehicles} filters={filters.drivers} setFilters={(next) => updateFilter('drivers', next)} onRefresh={loadData} />,
    reports: <ReportsPage reports={data.reports} onRefresh={loadData} />,
    notifications: <NotificationsPage notifications={data.notifications} onRefresh={loadData} />,
    activity: <ActivityPage logs={data.activity} filters={filters.activity} setFilters={(next) => updateFilter('activity', next)} onRefresh={loadData} />,
    profile: <ProfilePage session={session} onSessionChange={setSession} />,
  }), [data, filters, loadData, loading, session])

  const logout = () => {
    clearSession()
    setSession(null)
    setActivePage('dashboard')
  }

  if (!session?.token) {
    return <LoginPage onLogin={setSession} />
  }

  return (
    <Layout activePage={activePage} setActivePage={setActivePage} user={session.user} unread={data.unread} onLogout={logout}>
      {error && <div className="app-error">{error}</div>}
      {pages[activePage] || pages.dashboard}
    </Layout>
  )
}

export default App
