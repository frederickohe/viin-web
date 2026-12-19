import { type FormEvent, useState } from 'react';
import { api, type MarketingWorkspace } from '../../api/client';
import type { RunResult } from './useWorkspace';

type Run = (label: string, action: () => Promise<MarketingWorkspace>) => Promise<RunResult>;

export function KnowledgeEditor({
  token,
  data,
  busy,
  run,
}: {
  token: string;
  data: MarketingWorkspace;
  busy: string;
  run: Run;
}) {
  const [packageName, setPackageName] = useState('');
  const inStock = data.catalog.filter((item) => item.available).length;

  const personal = data.business.kind === 'personal';

  async function saveBusiness(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await run('business', () =>
      api.updateMarketingBusiness(
        token,
        personal
          ? { description: String(form.get('description') || '') }
          : {
              store_url: String(form.get('store_url') || ''),
              voice: String(form.get('voice') || ''),
              restrictions: String(form.get('restrictions') || ''),
            },
      ),
    );
  }

  async function addPackage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!packageName.trim()) return;
    const form = event.currentTarget;
    const result = await run('package', () =>
      api.addMarketingPackage(token, {
        name: packageName.trim(),
        category_code: String(new FormData(form).get('category_code') || ''),
        contents: String(new FormData(form).get('contents') || ''),
        available: true,
      }),
    );
    if ('data' in result) setPackageName('');
  }

  return (
    <div className="knowledge-editor">
      <p className="dash-muted">
        {personal
          ? `${data.business.name} is a channel, not a shop. Strategies use this description.`
          : `${data.business.name} · ${inStock} of ${data.catalog.length} packages in stock. Strategy only pitches what is on the shelf, and only at a price already stored.`}
      </p>
      <form className="dash-form" onSubmit={saveBusiness}>
        {personal ? (
          <label>
            Description
            <textarea name="description" rows={6} defaultValue={data.business.description} />
          </label>
        ) : (
          <>
            <label>
              Store URL
              <input name="store_url" defaultValue={data.business.store_url} />
            </label>
            <label>
              Voice
              <textarea name="voice" rows={3} defaultValue={data.business.voice} />
            </label>
            <label>
              Restrictions
              <textarea name="restrictions" rows={4} defaultValue={data.business.restrictions} />
            </label>
          </>
        )}
        <button type="submit" className="btn btn-primary btn-sm" disabled={!!busy}>
          {busy === 'business' ? 'Saving…' : 'Save knowledge'}
        </button>
      </form>

      <div className="strategy-steps">
        <p className="dash-muted">
          Each agent posts through its own Zernio accounts, up to two. Instagram, TikTok, and YouTube on those accounts are used. Facebook is not.
        </p>
        {(data.keys.zernio_accounts ?? []).map((slot) => (
          <p key={`${slot.source}-${slot.index}`}>
            <strong>{slot.source === 'server' ? 'Server account' : `Account ${slot.index + 1}`}</strong>
            {' · '}
            {slot.label}
            {slot.removable && (
              <>
                {' '}
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={!!busy}
                  onClick={() => run(`zernio-${slot.index}`, () => api.disconnectZernio(token, slot.index))}
                >
                  {busy === `zernio-${slot.index}` ? 'Removing…' : 'Remove'}
                </button>
              </>
            )}
          </p>
        ))}
        {(data.keys.zernio_accounts ?? []).length < 2 && (
          <form
            className="dash-form"
            onSubmit={async (event) => {
              event.preventDefault();
              const form = event.currentTarget;
              const apiKey = String(new FormData(form).get('zernio_api_key') || '').trim();
              if (apiKey.length < 8) return;
              const result = await run('zernio-connect', () => api.connectZernio(token, apiKey));
              if ('data' in result) form.reset();
            }}
          >
            <label>
              Zernio API key
              <input
                name="zernio_api_key"
                type="password"
                autoComplete="off"
                placeholder="Paste the key from this Zernio account"
              />
            </label>
            <button type="submit" className="btn btn-outline btn-sm" disabled={!!busy}>
              {busy === 'zernio-connect' ? 'Connecting…' : 'Connect account'}
            </button>
          </form>
        )}
        {(data.keys.accounts ?? []).map((account) => (
          <p key={`${account.platform}-${account.name}`}>
            <strong>{account.platform}</strong>
            {' · '}
            {account.connected ? account.name || 'Connected' : 'Not connected in Zernio'}
          </p>
        ))}
      </div>

      {!personal && <>
      <div className="mkt-stack">
        {data.catalog.map((item) => (
          <article key={item.id} className="knowledge-item">
            <strong>{item.name}</strong>
            <p className="dash-muted">
              {item.category_code} {item.level} · {item.available ? 'In stock' : 'Not for posts'}
              {item.price_ghs != null ? ` · GHS ${item.price_ghs}` : ''}
            </p>
            <p>{item.contents}</p>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={!!busy}
              onClick={() =>
                run(item.id, () =>
                  api.updateMarketingPackage(token, item.id, { available: !item.available }),
                )
              }
            >
              {item.available ? 'Take off the shelf' : 'Mark in stock'}
            </button>
          </article>
        ))}
      </div>

      <form className="dash-form" onSubmit={addPackage}>
        <label>
          New package
          <input value={packageName} onChange={(event) => setPackageName(event.target.value)} />
        </label>
        <label>
          Category code
          <input name="category_code" placeholder="GTOBDY" />
        </label>
        <label>
          Contents
          <textarea name="contents" rows={2} />
        </label>
        <button type="submit" className="btn btn-outline btn-sm" disabled={!!busy || !packageName.trim()}>
          Add package
        </button>
      </form>
      </>}
    </div>
  );
}
