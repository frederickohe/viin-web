import { useEffect, useRef, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ViinMark } from '../../components/ViinMark';
import { useAuth } from '../../context/AuthContext';
import { type Ad, type Client, type SceneName } from './data';

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}

export function useHashScroll() {
  useEffect(() => {
    const id = window.location.hash.replace('#', '');
    if (!id) return;
    document.getElementById(id)?.scrollIntoView({ block: 'center' });
  }, []);
}

export function TopBar() {
  const { pathname } = useLocation();
  const { token } = useAuth();

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="wordmark" aria-label="Viin">
          <ViinMark size={26} />
          <span>Viin</span>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          <Link to="/work" className={pathname === '/work' ? 'is-on' : undefined}>
            Ads
          </Link>
          <Link to="/clients" className={pathname === '/clients' ? 'is-on' : undefined}>
            Clients
          </Link>
          <Link to="/pricing" className={pathname === '/pricing' ? 'is-on' : undefined}>
            Pricing
          </Link>
        </nav>
        <div className="topbar-actions">
          <Link to="/chat" className="sub-pill">
            Agent
          </Link>
          {token ? (
            <Link to="/dashboard" className="sub-pill sub-pill--quiet">
              Console
            </Link>
          ) : (
            <Link to="/signin" className="sub-pill sub-pill--quiet">
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function TownFrame({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  useDocumentTitle(title);

  return (
    <div className="town">
      <TopBar />
      <main className="sub">{children}</main>
    </div>
  );
}

export function HeroScene({ name }: { name: SceneName }) {
  if (name === 'film') {
    return (
      <div className="scene scene--film" aria-hidden>
        <span className="orb orb-a" />
        <span className="orb orb-b" />
        <div className="screen">
          <span className="play" />
        </div>
      </div>
    );
  }

  if (name === 'flyer') {
    return (
      <div className="scene scene--flyer" aria-hidden>
        <div className="paper paper--back" />
        <div className="paper">
          <span className="swatch" />
          <span className="bar bar-1" />
          <span className="bar bar-2" />
          <span className="bar bar-3" />
        </div>
      </div>
    );
  }

  return (
    <div className="scene scene--brand" aria-hidden>
      <span className="orb orb-c" />
      <div className="locks locks-l">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="locks locks-r">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="figure">
        <div className="beanie">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="brim" />
        <div className="head">
          <i className="eye eye-l" />
          <i className="eye eye-r" />
        </div>
        <div className="torso">
          <i className="gem" />
        </div>
      </div>
    </div>
  );
}

/** Muted loop that only plays while on screen, so a grid of ads doesn't stream every file at once. */
function AdVideo({ ad, controls = false }: { ad: Ad; controls?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className="shot-video"
      src={ad.video}
      poster={ad.poster}
      muted
      loop
      playsInline
      preload="none"
      controls={controls}
      aria-label={`${ad.title} ad`}
    />
  );
}

export function AdCard({ ad, detail = false }: { ad: Ad; detail?: boolean }) {
  const media = (
    <span className="shot-media">
      <AdVideo ad={ad} controls={detail} />
      {ad.badge && <span className={`flag flag--${ad.badge}`}>{ad.badge}</span>}
    </span>
  );

  if (detail) {
    return (
      <article id={ad.id} className="shot shot--block">
        {media}
        <span className="shot-title">{ad.title}</span>
        <span className="meta">Video ad</span>
        <span className="blurb">{ad.blurb}</span>
      </article>
    );
  }

  return (
    <Link to={`/work#${ad.id}`} className="shot">
      {media}
      <span className="shot-title">{ad.title}</span>
    </Link>
  );
}

export function ClientCard({ client }: { client: Client }) {
  return (
    <figure className="client-logo" id={client.id}>
      <img src={client.logo} alt={client.name} />
    </figure>
  );
}

