import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { hasService } from '../lib/services';
import { ViinMark } from './ViinMark';

export function Layout({ children }: { children: React.ReactNode }) {
  const { token, user, signOut } = useAuth();
  const location = useLocation();
  const isChat = location.pathname === '/chat';
  const isDashboard = location.pathname.startsWith('/dashboard');
  const isTradingMarketing = location.pathname === '/trading';
  const isTown = ['/', '/pricing', '/work', '/clients'].includes(location.pathname);
  const showChat = !token || hasService(user, 'assistant');

  if (isTown) {
    return <div className="app-shell app-shell--town">{children}</div>;
  }

  return (
    <div className={`app-shell${isChat ? ' app-shell--chat' : ''}${isDashboard ? ' app-shell--dashboard' : ''}`}>
      <header className="site-header">
        <Link to="/" className="brand" aria-label="Viin">
          <ViinMark />
          <span className="brand-name">Viin</span>
          <span className="brand-kicker">Agent</span>
        </Link>
        <nav className="site-nav">
          {token ? (
            <>
              <Link to="/dashboard" className="nav-link">
                Dashboard
              </Link>
              {showChat && (
                <Link to="/chat" className="nav-link">
                  Chat
                </Link>
              )}
              <span className="nav-user">{user?.fullname?.split(' ')[0]}</span>
              <button type="button" className="btn btn-ghost" onClick={() => signOut()}>
                Sign out
              </button>
            </>
          ) : (
            <>
              {!isTradingMarketing && (
                <Link to="/trading" className="nav-link">
                  Trading Bot
                </Link>
              )}
              <Link to="/signin" className="nav-link">
                Sign in
              </Link>
              <Link
                to={isTradingMarketing ? '/signup?service=trading' : '/signup?service=assistant'}
                className="btn btn-primary btn-sm"
              >
                Get started
              </Link>
            </>
          )}
        </nav>
      </header>
      <main className="site-main">{children}</main>
      {!isChat && !isDashboard && (
        <footer className="site-footer">
          <p>© {new Date().getFullYear()} Viin · viin.app</p>
        </footer>
      )}
    </div>
  );
}
