import { money, plans, whatsappHref } from './data';
import { TownFrame, useHashScroll } from './ui';

export function Pricing() {
  useHashScroll();
  const singles = plans.filter((plan) => plan.group === 'single');
  const packs = plans.filter((plan) => plan.group === 'pack');
  const enterprise = plans.find((plan) => plan.group === 'enterprise');

  return (
    <TownFrame title="Packages — DeepTown">
      <h1 className="sub-title">Packages</h1>
      <p className="sub-lead">Prices in cedis. Every video is 60 seconds at most.</p>

      <h2 className="block-label">Singles</h2>
      <div className="pair">
        {singles.map((plan) => (
          <article key={plan.id} id={plan.id} className="mini">
            <h3>{plan.name}</h3>
            <p className="amt">{money(plan.price ?? 0)}</p>
            <p className="detail">{plan.detail}</p>
            <a className="buy" href={whatsappHref(plan)} target="_blank" rel="noopener noreferrer">
              {plan.cta}
            </a>
          </article>
        ))}
      </div>

      <h2 className="block-label">Packs</h2>
      <div className="packs-grid">
        {packs.map((plan) => (
          <article key={plan.id} id={plan.id} className={plan.popular ? 'pack pack--popular' : 'pack'}>
            {plan.popular && <span className="popular">Popular</span>}
            <h3>{plan.name}</h3>
            <p className="amt">{money(plan.price ?? 0)}</p>
            {plan.save != null && <p className="save">Save {money(plan.save)} compared with singles</p>}
            <ul>
              {plan.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <a className="buy" href={whatsappHref(plan)} target="_blank" rel="noopener noreferrer">
              {plan.cta}
            </a>
          </article>
        ))}
      </div>

      <a className="inline-link" href="#enterprise">
        Need unlimited posts a month?
      </a>

      {enterprise && (
        <article id={enterprise.id} className="pack">
          <h3>{enterprise.name}</h3>
          <p className="amt amt--talk">Let’s talk</p>
          <p className="detail">{enterprise.detail}</p>
          <ul>
            {enterprise.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <a className="buy buy--ghost" href={whatsappHref(enterprise)} target="_blank" rel="noopener noreferrer">
            {enterprise.cta}
          </a>
        </article>
      )}
    </TownFrame>
  );
}
