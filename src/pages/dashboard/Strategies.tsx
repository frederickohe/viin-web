import { type FormEvent, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, type MarketingIdea, type MarketingPrompt, type MarketingStrategy, type MarketingTask } from '../../api/client';
import { useWorkspace, type RunResult } from './useWorkspace';
import './workflow.css';

const PROMPT_LABELS: Record<string, string> = {
  image: 'Image',
  video: 'Video',
  resource: 'Resource',
};

const STATUS_LABELS: Record<string, string> = {
  proposed: 'Waiting for approval',
  approved: 'In motion',
  rejected: 'Set aside',
};

export function Strategies() {
  const { ideaId } = useParams();
  const navigate = useNavigate();
  const { token, data, error, busy, run } = useWorkspace();
  const [notice, setNotice] = useState('');
  const [adding, setAdding] = useState(false);
  const strategies = data?.strategies ?? [];
  const selected = strategies.find((item) => item.id === ideaId);

  async function plan() {
    if (!token) return;
    setNotice('');
    const result = await run('plan', () => api.runMarketingStrategy(token, { replace: true }));
    setNotice('error' in result ? result.error : 'New strategies were added. The ones already here stay, with their scores.');
  }

  return (
    <div className="dash-page strategy-page">
      <header className="dash-header strategy-head">
        <div>
          <p className="flow-kicker">Dashboard</p>
          <h1>{selected ? selected.title : 'Strategies'}</h1>
          <p>
            {selected
              ? 'The tasks sit on this strategy, with the description, the prompts, and the files that came back.'
              : 'Kept strategies stay on the board. Score the ones that worked. The next suggestion reads those scores.'}
          </p>
        </div>
        {!selected && token && (
          <div className="mkt-actions">
            <button type="button" className="btn btn-outline btn-sm" disabled={!!busy} onClick={() => setAdding((open) => !open)}>
              {adding ? 'Close' : 'Add a strategy'}
            </button>
            <button type="button" className="btn btn-primary btn-sm" disabled={!!busy} onClick={plan}>
              {busy === 'plan' ? 'Planning…' : 'Suggest strategies'}
            </button>
          </div>
        )}
      </header>
      {error && <div className="alert alert-error">{error}</div>}
      {notice && <p className="dash-muted">{notice}</p>}
      {!data && !error && <p className="dash-muted">Loading strategies…</p>}
      {data && token && !ideaId && adding && (
        <AddStrategy
          token={token}
          busy={busy}
          run={run}
          onDone={() => {
            setAdding(false);
            setNotice('Your strategy is on the board. Upload the video when it is ready to post.');
          }}
        />
      )}
      {data && token && !ideaId && (
        <StrategyBoard
          strategies={strategies}
          tasks={data.tasks}
          token={token}
          busy={busy}
          run={run}
          onNotice={setNotice}
        />
      )}
      {data && ideaId && !selected && <p className="dash-muted">That strategy is not on this account.</p>}
      {selected && token && (
        <StrategyDetail
          strategy={selected}
          tasks={data?.tasks.filter((task) => task.idea_id === selected.id) ?? []}
          token={token}
          busy={busy}
          run={run}
          onNotice={setNotice}
          onDeleted={() => navigate('/dashboard')}
        />
      )}
    </div>
  );
}

const PLATFORMS = ['instagram', 'tiktok', 'youtube'] as const;

function AddStrategy({
  token,
  busy,
  run,
  onDone,
}: {
  token: string;
  busy: string;
  run: (label: string, action: () => Promise<import('../../api/client').MarketingWorkspace>) => Promise<RunResult>;
  onDone: () => void;
}) {
  const [platforms, setPlatforms] = useState<string[]>(['instagram', 'tiktok', 'youtube']);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get('title') || '').trim();
    if (!title || !platforms.length) return;
    const result = await run('add-strategy', () =>
      api.addMarketingStrategy(token, {
        title,
        objective: String(form.get('objective') || ''),
        audience: String(form.get('audience') || ''),
        suggested_day: String(form.get('suggested_day') || ''),
        brief: String(form.get('brief') || ''),
        concept: String(form.get('concept') || ''),
        why: String(form.get('why') || ''),
        hook: String(form.get('hook') || ''),
        storyline: String(form.get('storyline') || ''),
        visual_direction: String(form.get('visual_direction') || ''),
        caption: String(form.get('caption') || ''),
        hashtags: String(form.get('hashtags') || ''),
        call_to_action: String(form.get('call_to_action') || ''),
        tasks: String(form.get('tasks') || ''),
        platforms,
      }),
    );
    if ('data' in result) onDone();
  }

  function togglePlatform(platform: string) {
    setPlatforms((current) =>
      current.includes(platform) ? current.filter((item) => item !== platform) : [...current, platform],
    );
  }

  return (
    <form className="dash-form strategy-create" onSubmit={submit}>
      <h2>Your strategy</h2>
      <label>
        Title
        <input name="title" required maxLength={160} placeholder="What this post is called" />
      </label>
      <div className="strategy-create-row">
        <label>
          Objective
          <input name="objective" placeholder="Awareness, sales, leads" />
        </label>
        <label>
          Suggested day
          <input name="suggested_day" placeholder="Monday" />
        </label>
      </div>
      <label>
        Who it is for
        <input name="audience" placeholder="The person this should reach" />
      </label>
      <label>
        Description
        <textarea name="brief" rows={4} placeholder="What the strategy is, in plain words" />
      </label>
      <label>
        Concept
        <textarea name="concept" rows={3} placeholder="The idea in one short scene" />
      </label>
      <label>
        Why this should work
        <textarea name="why" rows={3} />
      </label>
      <label>
        Hook
        <textarea name="hook" rows={2} placeholder="The first line or first shot" />
      </label>
      <label>
        Storyline
        <textarea name="storyline" rows={4} placeholder="What happens in the video" />
      </label>
      <label>
        How it should look
        <textarea name="visual_direction" rows={3} />
      </label>
      <label>
        Caption
        <textarea name="caption" rows={3} />
      </label>
      <div className="strategy-create-row">
        <label>
          Hashtags
          <input name="hashtags" placeholder="#GiftMo" />
        </label>
        <label>
          Call to action
          <input name="call_to_action" placeholder="What you want the viewer to do" />
        </label>
      </div>
      <fieldset className="platform-picks">
        <legend>Post to</legend>
        {PLATFORMS.map((platform) => (
          <label key={platform}>
            <input
              type="checkbox"
              checked={platforms.includes(platform)}
              onChange={() => togglePlatform(platform)}
            />
            {platform}
          </label>
        ))}
      </fieldset>
      <label>
        Tasks
        <textarea name="tasks" rows={3} placeholder="One task per line. A video task is added for you." />
      </label>
      {!platforms.length && <p className="flow-inline-error">Choose at least one platform.</p>}
      <button type="submit" className="btn btn-primary btn-sm" disabled={!!busy || !platforms.length}>
        {busy === 'add-strategy' ? 'Saving…' : 'Save strategy'}
      </button>
    </form>
  );
}

function StrategyBoard({
  strategies,
  tasks,
  token,
  busy,
  run,
  onNotice,
}: {
  strategies: MarketingStrategy[];
  tasks: MarketingTask[];
  token: string;
  busy: string;
  run: (label: string, action: () => Promise<import('../../api/client').MarketingWorkspace>) => Promise<RunResult>;
  onNotice: (message: string) => void;
}) {
  if (!strategies.length) {
    return <p className="dash-muted">No strategies yet. Add your own, or ask Viin to suggest some. Either way they stay here.</p>;
  }
  const scored = strategies.filter((item) => item.score);
  const average = scored.length
    ? (scored.reduce((sum, item) => sum + (item.score || 0), 0) / scored.length).toFixed(1)
    : '–';
  const inMotion = strategies.filter((item) => item.status === 'approved').length;
  const posted = strategies.filter((item) =>
    item.submissions.some((submission) => submission.posts.some((post) => post.status === 'published')),
  ).length;

  return (
    <>
      <div className="dash-stats">
        <div className="dash-stat-card">
          <span className="dash-stat-label">Kept</span>
          <span className="dash-stat-value">{strategies.length}</span>
        </div>
        <div className="dash-stat-card">
          <span className="dash-stat-label">In motion</span>
          <span className="dash-stat-value">{inMotion}</span>
        </div>
        <div className="dash-stat-card">
          <span className="dash-stat-label">Posted</span>
          <span className="dash-stat-value">{posted}</span>
        </div>
        <div className="dash-stat-card">
          <span className="dash-stat-label">Average score</span>
          <span className="dash-stat-value">{average}</span>
        </div>
      </div>
    <div className="dash-grid">
      {strategies.map((strategy) => (
        <article key={strategy.id} className="strategy-card">
          <header>
            <div>
              <Link to={`/dashboard/strategies/${strategy.id}`}>
                <strong>{strategy.title}</strong>
              </Link>
              <p className="dash-muted">
                {strategy.week_of || 'Undated'}
                {strategy.suggested_day ? ` · ${strategy.suggested_day}` : ''}
              </p>
            </div>
            <span className={`strategy-status is-${strategy.status}`}>
              {STATUS_LABELS[strategy.status] || strategy.status}
            </span>
          </header>
          {strategy.concept && <p>{strategy.concept}</p>}
          <ScoreControl strategy={strategy} token={token} busy={busy} run={run} />
          <StrategyTasks
            strategy={strategy}
            tasks={tasks.filter((task) => task.idea_id === strategy.id)}
            token={token}
            busy={busy}
            run={run}
            onNotice={onNotice}
          />
          <footer>
            <Link to={`/dashboard/strategies/${strategy.id}`}>Open</Link>
            <DeleteStrategy ideaId={strategy.id} token={token} busy={busy} run={run} onNotice={onNotice} />
          </footer>
        </article>
      ))}
    </div>
    </>
  );
}

function StrategyDetail({
  strategy,
  tasks,
  token,
  busy,
  run,
  onNotice,
  onDeleted,
}: {
  strategy: MarketingStrategy;
  tasks: MarketingTask[];
  token: string;
  busy: string;
  run: (label: string, action: () => Promise<import('../../api/client').MarketingWorkspace>) => Promise<RunResult>;
  onNotice: (message: string) => void;
  onDeleted: () => void;
}) {
  const prompts = visiblePrompts(strategy);
  const description = strategy.brief || [strategy.concept, strategy.why].filter(Boolean).join('\n\n');

  return (
    <div className="strategy-detail">
      <p className="strategy-back">
        <Link to="/dashboard">All strategies</Link>
        <span className={`strategy-status is-${strategy.status}`}>
          {STATUS_LABELS[strategy.status] || strategy.status}
        </span>
      </p>
      <p className="dash-muted">
        {strategy.week_of} · {strategy.objective}
        {strategy.suggested_day ? ` · ${strategy.suggested_day}` : ''}
        {strategy.audience ? ` · ${strategy.audience}` : ''}
      </p>
      <ScoreControl strategy={strategy} token={token} busy={busy} run={run} />

      <section>
        <h2>Tasks</h2>
        <StrategyTasks strategy={strategy} tasks={tasks} token={token} busy={busy} run={run} onNotice={onNotice} />
      </section>

      <section>
        <h2>Description</h2>
        <p className="strategy-brief">{description || 'No description yet. Plan again to write this out.'}</p>
        {strategy.why && strategy.brief && (
          <>
            <h3>Why this wins customers</h3>
            <p className="strategy-brief">{strategy.why}</p>
          </>
        )}
        {strategy.call_to_action && (
          <p>
            <strong>Ask: </strong>
            {strategy.call_to_action}
          </p>
        )}
      </section>

      <section>
        <h2>Prompts</h2>
        {!prompts.length && <p className="dash-muted">No prompts on this strategy yet.</p>}
        {prompts.map((prompt) => (
          <article key={prompt.id} className="strategy-prompt">
            <span>{PROMPT_LABELS[prompt.kind] || 'Resource'}</span>
            <strong>{prompt.title}</strong>
            <p className="strategy-brief">{prompt.prompt}</p>
          </article>
        ))}
      </section>

      <section>
        <h2>Submissions</h2>
        {!strategy.submissions.length && <p className="dash-muted">Nothing has been submitted for this strategy yet.</p>}
        {strategy.submissions.map((item) => (
          <article key={item.id} className="strategy-prompt">
            <span>
              {item.kind} · {item.status} · {item.source}
            </span>
            <strong>{item.title}</strong>
            {item.url && (
              <p>
                <a href={item.url}>{item.url}</a>
              </p>
            )}
            {item.url.startsWith('https://') && item.kind === 'video' && <video src={item.url} controls preload="metadata" />}
            {item.caption && <p className="strategy-brief">{item.caption}</p>}
            {item.note && <p className="dash-muted">{item.note}</p>}
            {!!item.posts.length && (
              <ul>
                {item.posts.map((post) => (
                  <li key={`${item.id}-${post.platform}`}>
                    {post.platform} · {post.status}
                    {post.public_url ? ` · ${post.public_url}` : ''}
                    {post.error ? ` · ${post.error}` : ''}
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </section>

      <DeleteStrategy ideaId={strategy.id} token={token} busy={busy} run={run} onNotice={onNotice} onDeleted={onDeleted} />
    </div>
  );
}

function ScoreControl({
  strategy,
  token,
  busy,
  run,
}: {
  strategy: MarketingStrategy;
  token: string;
  busy: string;
  run: (label: string, action: () => Promise<import('../../api/client').MarketingWorkspace>) => Promise<RunResult>;
}) {
  return (
    <div className="score-row">
      <span>Score</span>
      <div className="score-pips">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            className={strategy.score === value ? 'is-on' : ''}
            disabled={!!busy}
            onClick={() => run(`score-${strategy.id}`, () => api.scoreMarketingStrategy(token, strategy.id, value))}
          >
            {value}
          </button>
        ))}
      </div>
    </div>
  );
}

function StrategyTasks({
  strategy,
  tasks,
  token,
  busy,
  run,
  onNotice,
}: {
  strategy: MarketingStrategy;
  tasks: MarketingTask[];
  token: string;
  busy: string;
  run: (label: string, action: () => Promise<import('../../api/client').MarketingWorkspace>) => Promise<RunResult>;
  onNotice: (message: string) => void;
}) {
  const steps = strategy.steps ?? [];
  const [videoTask] = tasks;
  let videoAttached = false;

  if (!steps.length && !tasks.length) {
    return <p className="dash-muted">This strategy has no tasks yet.</p>;
  }

  return (
    <ol className="strategy-steps">
      {steps.map((step) => {
        const attachVideo = step.kind === 'content' && !videoAttached && Boolean(videoTask);
        if (attachVideo) videoAttached = true;
        return (
          <li key={step.id}>
            <div className="strategy-task">
              <div>
                <span>{step.kind === 'content' ? 'Content' : 'Work'}</span>
                <strong>{step.title}</strong>
                {step.detail && <p>{step.detail}</p>}
              </div>
              {step.kind !== 'content' && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={!!busy}
                  onClick={() =>
                    run(step.id, () =>
                      api.updateMarketingStep(token, strategy.id, step.id, step.status === 'done' ? 'open' : 'done'),
                    )
                  }
                >
                  {step.status === 'done' ? 'Reopen' : 'Done'}
                </button>
              )}
            </div>
            {attachVideo && videoTask && (
              <VideoActions task={videoTask} token={token} busy={busy} run={run} onNotice={onNotice} />
            )}
          </li>
        );
      })}
      {!videoAttached &&
        tasks.map((task) => (
          <li key={task.id}>
            <div className="strategy-task">
              <div>
                <span>Content</span>
                <strong>Video</strong>
              </div>
            </div>
            <VideoActions task={task} token={token} busy={busy} run={run} onNotice={onNotice} />
          </li>
        ))}
    </ol>
  );
}

function VideoActions({
  task,
  token,
  busy,
  run,
  onNotice,
}: {
  task: MarketingTask;
  token: string;
  busy: string;
  run: (label: string, action: () => Promise<import('../../api/client').MarketingWorkspace>) => Promise<RunResult>;
  onNotice: (message: string) => void;
}) {
  const posted = task.status === 'published' || task.status === 'scheduled';
  const ready = Boolean(task.draft_video_url) || task.versions.some((version) => version.video_url.startsWith('https://'));

  async function upload(file: File | undefined) {
    if (!file) return;
    onNotice('');
    const result = await run(task.id, () => api.uploadMarketingVideo(token, task.id, file));
    onNotice('error' in result ? result.error : 'Video stored. Continue when you want it posted.');
  }

  async function post() {
    onNotice('');
    const result = await run(`post-${task.id}`, () => api.continueMarketingTask(token, task.id));
    onNotice('error' in result ? result.error : 'The video continued into posting.');
  }

  return (
    <div className="strategy-video">
      <p className="dash-muted">
        {task.path === 'human' ? 'You provide this video' : 'AI video'} · {task.status.replace(/_/g, ' ')}
      </p>
      {task.error && <p className="flow-inline-error">{task.error}</p>}
      {task.status === 'in_production' && <p>The video is being made.</p>}
      {!posted && (
        <div className="mkt-actions">
          <label className="btn btn-outline btn-sm">
            {busy === task.id ? 'Uploading…' : task.draft_video_url ? 'Replace video' : 'Upload video'}
            <input
              type="file"
              accept="video/mp4,video/quicktime,video/webm"
              hidden
              disabled={!!busy}
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                upload(file);
              }}
            />
          </label>
          <button type="button" className="btn btn-primary btn-sm" disabled={!!busy || !ready} onClick={post}>
            {busy === `post-${task.id}` ? 'Posting…' : 'Continue to post'}
          </button>
        </div>
      )}
    </div>
  );
}

function DeleteStrategy({
  ideaId,
  token,
  busy,
  run,
  onNotice,
  onDeleted,
}: {
  ideaId: string;
  token: string;
  busy: string;
  run: (label: string, action: () => Promise<import('../../api/client').MarketingWorkspace>) => Promise<RunResult>;
  onNotice: (message: string) => void;
  onDeleted?: () => void;
}) {
  const [armed, setArmed] = useState(false);

  async function remove() {
    onNotice('');
    const result = await run(`delete-${ideaId}`, () => api.deleteMarketingStrategy(token, ideaId));
    if ('error' in result) {
      onNotice(result.error);
      return;
    }
    setArmed(false);
    onDeleted?.();
  }

  if (!armed) {
    return (
      <button type="button" className="btn btn-outline btn-sm" disabled={!!busy} onClick={() => setArmed(true)}>
        Delete
      </button>
    );
  }

  return (
    <span className="strategy-delete">
      <span>Delete this strategy?</span>
      <button type="button" className="btn btn-primary btn-sm" disabled={!!busy} onClick={remove}>
        {busy === `delete-${ideaId}` ? 'Deleting…' : 'Delete'}
      </button>
      <button type="button" className="btn btn-outline btn-sm" disabled={!!busy} onClick={() => setArmed(false)}>
        Keep
      </button>
    </span>
  );
}

function visiblePrompts(strategy: MarketingIdea): MarketingPrompt[] {
  if (strategy.prompts?.length) return strategy.prompts;
  const prompts: MarketingPrompt[] = [];
  const video = [strategy.hook, strategy.storyline, strategy.visual_direction].filter(Boolean).join('\n\n');
  if (video) prompts.push({ id: 'video', kind: 'video', title: 'Video', prompt: video });
  if (strategy.visual_direction) prompts.push({ id: 'image', kind: 'image', title: 'Image', prompt: strategy.visual_direction });
  if (strategy.caption) {
    prompts.push({
      id: 'resource',
      kind: 'resource',
      title: 'Caption',
      prompt: [strategy.caption, strategy.hashtags, strategy.call_to_action].filter(Boolean).join('\n'),
    });
  }
  return prompts;
}
