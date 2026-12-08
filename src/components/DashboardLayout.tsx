import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { to: '/dashboard', label: 'Workflow', end: true },
  { to: '/dashboard/strategies', label: 'Strategies' },
  { to: '/dashboard/intelligence', label: 'Intelligence' },
  { to: '/dashboard/tasks', label: 'Tasks' },
  { to: '/dashboard/notifications', label: 'Notifications' },
  { to: '/dashboard/settings', label: 'Settings' },
];

export function DashboardLayout() {
  const { user } = useAuth();

  return (
    <div className="dashboard">
      <aside className="dashboard-sidebar">
        <div className="dashboard-sidebar-head">
          <h2>Console</h2>
          <p>Viin agent</p>
        </div>
        <nav className="dashboard-nav">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `dashboard-nav-link${isActive ? ' dashboard-nav-link--active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="dashboard-sidebar-foot">
          <span className="dashboard-user">{user?.fullname}</span>
        </div>
      </aside>
      <div className="dashboard-content">
        <Outlet />
      </div>
    </div>
  );
}
