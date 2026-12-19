import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { api, ApiError, type MarketingWorkspace } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const ACCOUNTS = ['instagram', 'facebook', 'tiktok', 'youtube'] as const;

export function Marketing() {
  const { token } = useAuth();
  const [data, setData] = useState<MarketingWorkspace | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [packageName, setPackageName] = useState('');
  const [videoDrafts, setVideoDrafts] = useState<Record<string, string>>({});
  const [metricDrafts, setMetricDrafts] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    if (!token) return;
    try {
      setData(await api.getMarketingWorkspace(token));
      setError('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load marketing');
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!data?.tasks.some((task) => task.status === 'in_production')) return;
    const timer = window.setInterval(load, 8000);
    return () => window.clearInterval(timer);
  }, [data, load]);

  async function run(label: string, action: () => Promise<MarketingWorkspace>) {
    if (!token) return;
    setBusy(label);
    setError('');
    try {
      setData(await action());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Request failed');
    } finally {
      setBusy('');
    }
  }

  async function saveBusiness(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !data) return;
    const form = new FormData(event.currentTarget);
    const social_accounts = { ...data.business.social_accounts };
    for (const platform of ACCOUNTS) {
      social_accounts[platform] = String(form.get(platform) || '').trim();
    }
    const personal = data.business.kind === 'personal';
    await run('business', () =>
      api.updateMarketingBusiness(
        token,
        personal
          ? { description: String(form.get('description') || ''), social_accounts }
          : {
              store_url: String(form.get('store_url') || ''),
              voice: String(form.get('voice') || ''),
              restrictions: String(form.get('restrictions') || ''),
              social_accounts,
            },
      ),
    );
  }

  async function addPackage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token || !packageName.trim()) return;
    const form = event.currentTarget;
    await run('package', () =>
      api.addMarketingPackage(token, {
        name: packageName.trim(),
        category_code: String(new FormData(form).get('category_code') || ''),
        contents: String(new FormData(form).get('contents') || ''),
        available: true,
      }),
    );
    setPackageName('');
  }

  const textLabel =
    data?.keys.text === 'openrouter'
      ? 'Copy: OpenRouter'
      : data?.keys.text === 'groq'
        ? 'Copy: Groq'
        : 'Copy: built-in rules until a text key is set';

  return (
    <div className="dash-page">
      <header className="dash-header">
        <h1>Marketing</h1>
        <p>
          Viin plans the week's strategies, waits for your approval, then produces one video per idea.
          Nothing is published until you approve the cut.
        </p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="mkt-pills">
        <span className={`mkt-pill ${data?.keys.text !== 'none' ? 'is-on' : ''}`}>{textLabel}</span>
        <span className={`mkt-pill ${data?.keys.video ? 'is-on' : ''}`}>
          {data?.business.content_source === 'veo'
            ? 'Video: generation API'
            : data?.business.content_source === 'human'
              ? 'Video: uploaded by a person'
              : 'Video: Remotion animation'}
        </span>
        <span className={`mkt-pill ${data?.keys.zernio ? 'is-on' : ''}`}>
          {data?.keys.zernio ? 'Publishing: Zernio' : 'Publishing: set ZERNIO_API_KEY'}
        </span>
      </div>

      <div className="mkt-stack">
        <section className="dash-card">
          <h3>This week</h3>
          <p className="dash-muted">
            {data?.week
              ? `Ideas for ${data.week.week_of} (${data.week.source}). Saturday also plans on its own.`
              : 'No plan yet for today. Viin will not invent a package that is marked out of stock.'}
          </p>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!!busy}
            onClick={() => token && run('plan', () => api.runMarketingStrategy(token))}
          >
            {busy === 'plan' ? 'Planning…' : 'Plan this week'}
          </button>
          <div className="mkt-stack" style={{ marginTop: '1rem' }}>
            {data?.week?.ideas.map((idea) => (
              <article key={idea.id} className="dash-card">
                <h3>{idea.title}</h3>
                <p>
                  {idea.objective} · {idea.suggested_day} · {idea.status}
                </p>
                <p>{idea.concept}</p>
                <p className="dash-muted">{idea.why}</p>
                <p>{idea.caption}</p>
                {idea.status === 'proposed' && (
                  <div className="mkt-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={!!busy}
                      onClick={() =>
                        token && run(idea.id, () => api.decideMarketingIdea(token, idea.id, 'approve'))
                      }
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={!!busy}
                      onClick={() =>
                        token && run(idea.id, () => api.decideMarketingIdea(token, idea.id, 'reject'))
                      }
                    >
                      Reject
                    </button>
                  </div>
                )}
                {idea.status === 'approved' && (
                  <div className="mkt-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={!!busy}
                      onClick={() =>
                        token && run(idea.id, () => api.openMarketingTask(token, idea.id, 'ai'))
                      }
                    >
                      Generate with AI
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={!!busy}
                      onClick={() =>
                        token &&
                        run(idea.id, () => api.openMarketingTask(token, idea.id, 'human', 'Creator'))
                      }
                    >
                      Assign a creator
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="dash-card">
          <h3>Production and review</h3>
          {!data?.tasks.length && <p className="dash-muted">Approved ideas show up here as tasks.</p>}
          <div className="mkt-stack">
            {data?.tasks.map((task) => {
              const idea = data.week?.ideas.find((item) => item.id === task.idea_id);
              return (
                <article key={task.id}>
                  <strong>{idea?.title || 'Task'}</strong>
                  <p className="dash-muted">
                    {task.path} · {task.status}
                    {task.assignee ? ` · ${task.assignee}` : ''}
                  </p>
                  {task.script && <p>{task.script}</p>}
                  {task.error && <p>{task.error}</p>}
                  {task.status !== 'published' && (
                    <form
                      className="dash-form"
                      onSubmit={(event) => {
                        event.preventDefault();
                        if (!token) return;
                        run(task.id, () =>
                          api.submitMarketingVideo(
                            token,
                            task.id,
                            videoDrafts[task.id] || '',
                            idea?.caption || '',
                          ),
                        );
                      }}
                    >
                      <label>
                        Public video URL
                        <input
                          value={videoDrafts[task.id] || ''}
                          onChange={(event) =>
                            setVideoDrafts((prev) => ({ ...prev, [task.id]: event.target.value }))
                          }
                          placeholder="https://"
                        />
                      </label>
                      <button type="submit" className="btn btn-outline btn-sm" disabled={!!busy}>
                        Submit cut for review
                      </button>
                    </form>
                  )}
                  {task.versions.map((version) => (
                    <div key={version.id} style={{ marginTop: '0.75rem' }}>
                      <p>
                        Version {version.version_no} · {version.review_status}
                      </p>
                      {version.video_url && (
                        <p>
                          <a href={version.video_url}>{version.video_url}</a>
                        </p>
                      )}
                      <p>{version.caption}</p>
                      {version.review_status === 'pending' && (
                        <div className="mkt-actions">
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={!!busy}
                            onClick={() =>
                              token &&
                              run(version.id, () => api.reviewMarketingVersion(token, version.id, 'approve'))
                            }
                          >
                            Approve to publish
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            disabled={!!busy}
                            onClick={() =>
                              token &&
                              run(version.id, () =>
                                api.reviewMarketingVersion(token, version.id, 'revision', 'Please revise'),
                              )
                            }
                          >
                            Request changes
                          </button>
                        </div>
                      )}
                      {version.review_status === 'approved' && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={!!busy}
                          onClick={() =>
                            token && run(version.id, () => api.publishMarketingVersion(token, version.id))
                          }
                        >
                          Publish
                        </button>
                      )}
                    </div>
                  ))}
                </article>
              );
            })}
          </div>
        </section>

        <section className="dash-card">
          <h3>Published</h3>
          {!data?.jobs.length && <p className="dash-muted">Approved videos publish here.</p>}
          {data?.jobs.map((job) => (
            <article key={job.id} style={{ marginBottom: '0.75rem' }}>
              <p>
                {job.platform} · {job.status}
                {job.public_url ? ` · ${job.public_url}` : ''}
              </p>
              {job.error && <p className="dash-muted">{job.error}</p>}
              <form
                className="mkt-actions"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!token) return;
                  const views = Number(metricDrafts[job.id]);
                  if (!Number.isFinite(views)) return;
                  run(job.id, () => api.recordMarketingMetrics(token, job.id, { views }));
                }}
              >
                <input
                  value={metricDrafts[job.id] || ''}
                  onChange={(event) =>
                    setMetricDrafts((prev) => ({ ...prev, [job.id]: event.target.value }))
                  }
                  placeholder="Views"
                  inputMode="numeric"
                />
                <button type="submit" className="btn btn-outline btn-sm" disabled={!!busy}>
                  Save views
                </button>
              </form>
            </article>
          ))}
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={!!busy}
            onClick={() => token && run('lesson', () => api.writeMarketingLesson(token))}
          >
            Write this week’s lesson
          </button>
          {data?.lessons[0] && <p>{data.lessons[0].body}</p>}
        </section>

        <section className="dash-card">
          <h3>{data?.business.kind === 'personal' ? 'Channel knowledge' : 'GiftMo knowledge'}</h3>
          <p className="dash-muted">
            {data?.business.kind === 'personal'
              ? 'This channel is not a shop. Strategies use the description below.'
              : 'Starter packages are off the shelf until you mark them in stock. Strategy will not pitch an unavailable package.'}
          </p>
          {data && (
            <form className="dash-form" onSubmit={saveBusiness}>
              {data.business.kind === 'personal' ? (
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
              {ACCOUNTS.map((platform) => (
                <label key={platform}>
                  Zernio {platform} account id
                  <input name={platform} defaultValue={data.business.social_accounts[platform] || ''} />
                </label>
              ))}
              <button type="submit" className="btn btn-outline" disabled={!!busy}>
                Save knowledge
              </button>
            </form>
          )}
          {data?.business.kind !== 'personal' && (
          <>
          <div className="mkt-stack" style={{ marginTop: '1rem' }}>
            {data?.catalog.map((item) => (
              <article key={item.id}>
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
                    token &&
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
          <form className="dash-form" onSubmit={addPackage} style={{ marginTop: '1rem' }}>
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
            <button type="submit" className="btn btn-outline btn-sm" disabled={!!busy}>
              Add package
            </button>
          </form>
          </>
          )}
        </section>
      </div>
    </div>
  );
}
