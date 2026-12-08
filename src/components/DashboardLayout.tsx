import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV: { to: string; label: string; end?: boolean; also?: string }[] = [
  { to: '/dashboard', label: 'Strategies', end: true, also: '/dashboard/strategies' },
  { to: '/dashboard/workflow', label: 'Workflow' },
  { to: '/dashboard/intelligence', label: 'Intelligence' },
  { to: '/dashboard/notifications', label: 'Notifications' },
  { to: '/dashboard/settings', label: 'Settings' },
];

export function DashboardLayout() {
  const { user } = useAuth();
  const location = useLocation();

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
              className={({ isActive }) => {
                const onStrategy = item.also ? location.pathname.startsWith(item.also) : false;
                return `dashboard-nav-link${isActive || onStrategy ? ' dashboard-nav-link--active' : ''}`;
              }}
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
