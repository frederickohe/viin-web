import { type FormEvent, useState } from 'react';
import { api, type MarketingWorkspace } from '../../api/client';
import type { RunResult } from './useWorkspace';

const ACCOUNTS = ['instagram', 'facebook', 'tiktok', 'youtube'] as const;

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

  async function saveBusiness(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const social_accounts = { ...data.business.social_accounts };
    for (const platform of ACCOUNTS) {
      social_accounts[platform] = String(form.get(platform) || '').trim();
    }
    await run('business', () =>
      api.updateMarketingBusiness(token, {
        store_url: String(form.get('store_url') || ''),
        voice: String(form.get('voice') || ''),
        restrictions: String(form.get('restrictions') || ''),
        social_accounts,
      }),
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
        {data.business.name} · {inStock} of {data.catalog.length} packages in stock. Strategy only
        pitches what is on the shelf, and only at a price already stored.
      </p>
      <form className="dash-form" onSubmit={saveBusiness}>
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
        {ACCOUNTS.map((platform) => (
          <label key={platform}>
            Zernio {platform} account id
            <input name={platform} defaultValue={data.business.social_accounts[platform] || ''} />
          </label>
        ))}
        <button type="submit" className="btn btn-primary btn-sm" disabled={!!busy}>
          {busy === 'business' ? 'Saving…' : 'Save knowledge'}
        </button>
      </form>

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
    </div>
  );
}
