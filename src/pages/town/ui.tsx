import { useEffect, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { type Ad, type ArtId, type Client, type SceneName } from './data';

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
  const onPricing = pathname === '/pricing';

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="wordmark">
          DeepTown
        </Link>
        <nav className="nav-links" aria-label="Primary">
          <Link to="/work" className={pathname === '/work' ? 'is-on' : undefined}>
            Ads
          </Link>
          <Link to="/clients" className={pathname === '/clients' ? 'is-on' : undefined}>
            Clients
          </Link>
        </nav>
        <Link
          to="/pricing"
          className={onPricing ? 'sub-pill is-on' : 'sub-pill'}
          aria-current={onPricing ? 'page' : undefined}
        >
          Pricing
        </Link>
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

export function Poster({ art }: { art: ArtId }) {
  return (
    <div className={`poster poster--${art}`} aria-hidden>
      <span className="p1" />
      <span className="p2" />
      <span className="p3" />
      <span className="p4" />
    </div>
  );
}

function formatLine(ad: Ad) {
  return ad.format === 'Video' ? 'Video · 60s max' : 'AI flyer';
}

export function AdCard({ ad, detail = false }: { ad: Ad; detail?: boolean }) {
  const media = (
    <span className="shot-media">
      <Poster art={ad.art} />
      {ad.badge && <span className={`flag flag--${ad.badge}`}>{ad.badge}</span>}
    </span>
  );

  if (detail) {
    return (
      <article id={ad.id} className="shot shot--block">
        {media}
        <span className="shot-title">{ad.title}</span>
        <span className="meta">{formatLine(ad)}</span>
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

