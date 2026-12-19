import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { api, ApiError, type MarketingWorkspace } from '../api/client';
import { useAuth } from '../context/AuthContext';
import '../pages/dashboard/workflow.css';

const NAV: { to: string; label: string; end?: boolean; also?: string }[] = [
  { to: '/chat', label: 'Agent' },
  { to: '/dashboard', label: 'Strategies', end: true, also: '/dashboard/strategies' },
  { to: '/dashboard/workflow', label: 'Workflow' },
  { to: '/dashboard/analytics', label: 'Analytics' },
  { to: '/dashboard/intelligence', label: 'Intelligence' },
  { to: '/dashboard/notifications', label: 'Notifications' },
  { to: '/dashboard/settings', label: 'Settings' },
];

export function DashboardLayout() {
  const { user, token } = useAuth();
  const location = useLocation();

  return (
    <div className="dashboard">
      <aside className="dashboard-sidebar">
        <div className="dashboard-sidebar-head">
          <h2>Console</h2>
          <AgentSwitch token={token} />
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

function AgentSwitch({ token }: { token: string | null }) {
  const [agents, setAgents] = useState<NonNullable<MarketingWorkspace['agents']>>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    api.getMarketingWorkspace(token).then((data) => setAgents(data.agents ?? [])).catch(() => setAgents([]));
  }, [token]);

  async function choose(agentId: string) {
    if (!token || busy) return;
    setBusy(true);
    setError('');
    try {
      await api.activateMarketingAgent(token, agentId);
      window.location.assign('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not switch agent');
      setBusy(false);
    }
  }

  async function addPersonal() {
    if (!token || busy) return;
    setBusy(true);
    setError('');
    try {
      await api.openPersonalAgent(token);
      window.location.assign('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not open that agent');
      setBusy(false);
    }
  }

  const hasPersonal = agents.some((agent) => agent.kind === 'personal');

  return (
    <div className="agent-switch">
      {agents.map((agent) => (
        <button
          key={agent.id}
          type="button"
          className={agent.active ? 'is-active' : ''}
          disabled={busy || agent.active}
          onClick={() => choose(agent.id)}
        >
          {agent.name}
        </button>
      ))}
      {!hasPersonal && (
        <button type="button" disabled={busy} onClick={addPersonal}>
          {busy ? 'Opening…' : 'Tech'}
        </button>
      )}
      {error && <p className="agent-switch-error">{error}</p>}
    </div>
  );
}
