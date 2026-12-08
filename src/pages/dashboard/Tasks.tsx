import { useState } from 'react';
import { api, type MarketingTask } from '../../api/client';
import { useWorkspace } from './useWorkspace';
import './workflow.css';

export function Tasks() {
  const { token, data, error, busy, run } = useWorkspace();
  const [notice, setNotice] = useState('');
  const ideas = (data?.week?.ideas ?? []).filter((idea) => idea.status !== 'rejected');
  const work = ideas.flatMap((idea) =>
    (idea.steps ?? [])
      .filter((step) => step.kind !== 'content')
      .map((step) => ({ idea, step })),
  );

  return (
    <div className="dash-page">
      <header className="dash-header">
        <p className="flow-kicker">Tasks</p>
        <h1>What to do this week</h1>
        <p>
          Work that is not a post, and the videos that need a file. Upload the video, then continue
          the flow to post it.
        </p>
      </header>
      {error && <div className="alert alert-error">{error}</div>}
      {notice && <p className="dash-muted">{notice}</p>}
      {!data && !error && <p className="dash-muted">Loading tasks…</p>}
      {data && token && (
        <div className="task-board">
          <section>
            <h2>Work beside the posts</h2>
            {!work.length && <p className="dash-muted">Run a strategy. Steps that are not a video show up here.</p>}
            {work.map(({ idea, step }) => (
              <article key={step.id}>
                <div>
                  <strong>{step.title}</strong>
                  <p className="dash-muted">{idea.title}</p>
                  {step.detail && <p>{step.detail}</p>}
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={!!busy}
                  onClick={() =>
                    run(step.id, () =>
                      api.updateMarketingStep(token, idea.id, step.id, step.status === 'done' ? 'open' : 'done'),
                    )
                  }
                >
                  {step.status === 'done' ? 'Reopen' : 'Done'}
                </button>
              </article>
            ))}
          </section>
          <section>
            <h2>Videos</h2>
            {!data.tasks.length && <p className="dash-muted">Approved strategies open a video task here.</p>}
            {data.tasks.map((task) => (
              <VideoTask
                key={task.id}
                task={task}
                title={ideas.find((idea) => idea.id === task.idea_id)?.title || 'Video'}
                token={token}
                busy={busy}
                run={run}
                onNotice={setNotice}
              />
            ))}
          </section>
        </div>
      )}
    </div>
  );
}

function VideoTask({
  task,
  title,
  token,
  busy,
  run,
  onNotice,
}: {
  task: MarketingTask;
  title: string;
  token: string;
  busy: string;
  run: ReturnType<typeof useWorkspace>['run'];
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
    <article>
      <div>
        <strong>{title}</strong>
        <p className="dash-muted">
          {task.path === 'human' ? 'You provide this video' : 'AI video'} · {task.status.replace(/_/g, ' ')}
        </p>
        {task.error && <p className="flow-inline-error">{task.error}</p>}
        {task.status === 'in_production' && <p>The video is being made.</p>}
      </div>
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
    </article>
  );
}
