import { Link } from 'react-router-dom';
import { ads, clients } from './data';
import { AdCard, ClientCard, TopBar, useDocumentTitle } from './ui';

const OFFERS = [
  {
    title: 'Video',
    text: 'Films up to 60 seconds',
    badge: 'AI',
    to: '/pricing#video',
    icon: 'video',
  },
  {
    title: 'AI Flyer',
    text: 'One finished flyer',
    badge: 'AI',
    to: '/pricing#flyer',
    icon: 'flyer',
  },
  {
    title: '5 + 3 Pack',
    text: '5 videos and 3 flyers',
    badge: 'Hot',
    to: '/pricing#pack-5',
    icon: 'stack',
  },
  {
    title: '12 + 8 Pack',
    text: '12 videos and 8 flyers',
    badge: 'AI',
    to: '/pricing#pack-12',
    icon: 'calendar',
  },
  {
    title: 'Enterprise',
    text: 'Unlimited posts a month',
    badge: 'AI',
    to: '/pricing#enterprise',
    icon: 'chat',
  },
] as const;

function OfferIcon({ name }: { name: (typeof OFFERS)[number]['icon'] }) {
  if (name === 'video') {
    return (
      <svg viewBox="0 0 48 48" aria-hidden>
        <rect x="8" y="12" width="22" height="24" rx="4" />
        <path d="M30 20l10-6v20l-10-6z" />
      </svg>
    );
  }
  if (name === 'flyer') {
    return (
      <svg viewBox="0 0 48 48" aria-hidden>
        <rect x="14" y="8" width="20" height="32" rx="3" />
        <path d="M19 16h10M19 22h10M19 28h6" />
      </svg>
    );
  }
  if (name === 'stack') {
    return (
      <svg viewBox="0 0 48 48" aria-hidden>
        <rect x="10" y="16" width="20" height="16" rx="3" />
        <path d="M16 16V12h20v16h-4" />
      </svg>
    );
  }
  if (name === 'calendar') {
    return (
      <svg viewBox="0 0 48 48" aria-hidden>
        <rect x="10" y="12" width="28" height="24" rx="4" />
        <path d="M10 20h28M18 8v8M30 8v8" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" aria-hidden>
      <path d="M12 16h24v14H20l-8 6z" />
    </svg>
  );
}

function CityFrame() {
  const heights = ['78%', '100%', '58%', '86%', '46%'];

  return (
    <div className="web-shot" aria-hidden>
      <div className="shot-half shot-half--sky">
        <span className="sky-glow" />
        <div className="buildings">
          {heights.map((height) => (
            <i key={height} style={{ height }} />
          ))}
        </div>
      </div>
      <div className="shot-half shot-half--street">
        <span className="block block-l" />
        <span className="block block-r" />
        <span className="trail trail-a" />
        <span className="trail trail-b" />
        <span className="trail trail-c" />
        <span className="trail trail-d" />
      </div>
    </div>
  );
}

export function Home() {
  useDocumentTitle('DeepTown — AI content for businesses');

  return (
    <div className="town">
      <TopBar />
      <section className="web-hero">
        <CityFrame />
        <div className="web-copy">
          <h1>Create Engaging Ads with AI</h1>
          <p className="lead">
            Videos and flyers for businesses that need something worth posting.
          </p>
          <p className="quiet">Up to 60 seconds. Order one piece, or take a pack.</p>
          <Link to="/pricing" className="cta-pill">
            See pricing
          </Link>
        </div>
      </section>

      <section className="offer-row" aria-label="What you can order">
        {OFFERS.map((offer) => (
          <Link key={offer.title} to={offer.to} className="offer-card">
            <span className="badge-row">
              <span className={offer.badge === 'Hot' ? 'pill-badge pill-badge--hot' : 'pill-badge pill-badge--ai'}>
                {offer.badge}
              </span>
            </span>
            <h2>{offer.title}</h2>
            <p>{offer.text}</p>
            <span className="offer-ico">
              <OfferIcon name={offer.icon} />
            </span>
          </Link>
        ))}
      </section>

      <a className="scroll-cue" href="#ads" aria-label="See the ads">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>

      <section id="ads" className="band">
        <div className="band-head">
          <h2>Ads</h2>
          <Link to="/work">See all</Link>
        </div>
        <div className="work-grid">
          {ads.map((ad) => (
            <AdCard key={ad.id} ad={ad} />
          ))}
        </div>
      </section>

      <section id="clients" className="band band--last">
        <div className="band-head">
          <h2>Clients</h2>
          <Link to="/clients">See all</Link>
        </div>
        <div className="client-grid">
          {clients.map((client) => (
            <ClientCard key={client.id} client={client} />
          ))}
        </div>
      </section>
    </div>
  );
}
