import { navItems } from '../data/navigation'
import { getInitials } from '../utils/format'
import Icon from './Icon'

function Layout({ activePage, setActivePage, user, unread, onLogout, children }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">LP</div>
          <div>
            <strong>LogisticsPro</strong>
            <span>Control Tower</span>
          </div>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => (
            <button
              className={activePage === item.id ? 'active' : ''}
              key={item.id}
              type="button"
              onClick={() => setActivePage(item.id)}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
              {item.id === 'notifications' && unread > 0 && <em>{unread}</em>}
            </button>
          ))}
        </nav>

        <div className="sidebar-profile">
          <div className="avatar">{getInitials(user?.name)}</div>
          <div>
            <strong>{user?.name || 'Operator'}</strong>
            <span>{user?.role?.replaceAll('_', ' ') || 'admin'}</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <span>Smart Transport & Logistics Management</span>
            <strong>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'short' })}</strong>
          </div>
          <button className="button ghost" type="button" onClick={onLogout}>
            <Icon name="logout" />
            Logout
          </button>
        </header>
        <section className="content-area">{children}</section>
      </main>
    </div>
  )
}

export default Layout
