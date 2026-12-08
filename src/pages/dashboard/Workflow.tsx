import { type PointerEvent as ReactPointerEvent, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, type MarketingIdea, type MarketingTask, type MarketingWorkspace } from '../../api/client';
import { FlowSettings } from './FlowSettings';
import { KnowledgeEditor } from './KnowledgeEditor';
import { useWorkspace } from './useWorkspace';
import './workflow.css';

type NodeId =
  | 'trigger'
  | 'knowledge'
  | 'strategy'
  | 'approval'
  | 'production'
  | 'review'
  | 'publish'
  | 'performance';

type NodeStatus = 'idle' | 'ready' | 'waiting' | 'running' | 'done' | 'error';

type FlowNode = {
  id: NodeId;
  step: string;
  title: string;
  x: number;
  y: number;
  status: NodeStatus;
  detail: string;
  error: string;
};

type LogLine = {
  id: number;
  level: 'info' | 'error';
  node: NodeId;
  text: string;
  at: string;
};

const NODE_W = 148;
const NODE_H = 64;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const LAYOUT: { id: NodeId; step: string; title: string; x: number; y: number }[] = [
  { id: 'trigger', step: '01', title: 'Trigger', x: 16, y: 56 },
  { id: 'knowledge', step: '02', title: 'Knowledge', x: 196, y: 56 },
  { id: 'strategy', step: '03', title: 'Strategy', x: 376, y: 56 },
  { id: 'approval', step: '04', title: 'Approval', x: 556, y: 56 },
  { id: 'production', step: '05', title: 'Production', x: 736, y: 56 },
  { id: 'review', step: '06', title: 'Review', x: 916, y: 56 },
  { id: 'publish', step: '07', title: 'Publish', x: 1096, y: 56 },
  { id: 'performance', step: '08', title: 'Performance', x: 1276, y: 56 },
];

const STATUS_LABEL: Record<NodeStatus, string> = {
  idle: 'Idle',
  ready: 'Ready',
  waiting: 'Waiting',
  running: 'Running',
  done: 'Done',
  error: 'Error',
};

function clock() {
  return new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function scheduleLabel(data: MarketingWorkspace | null) {
  const business = data?.business;
  if (!business) return 'Set a day and time';
  const hh = String(business.trigger_hour ?? 9).padStart(2, '0');
  const mm = String(business.trigger_minute ?? 0).padStart(2, '0');
  return `${DAYS[business.trigger_weekday ?? 5] || 'Sat'} ${hh}:${mm}`;
}

function loadPositions(): Partial<Record<NodeId, { x: number; y: number }>> {
  try {
    const raw = JSON.parse(localStorage.getItem('viin-flow-nodes') || '{}') as Record<string, { x: number; y: number }>;
    const next: Partial<Record<NodeId, { x: number; y: number }>> = {};
    for (const node of LAYOUT) {
      const point = raw[node.id];
      if (point && Number.isFinite(point.x) && Number.isFinite(point.y)) next[node.id] = point;
    }
    return next;
  } catch {
    return {};
  }
}

function buildNodes(data: MarketingWorkspace | null, busy: string, runError: string): FlowNode[] {
  const ideas = data?.week?.ideas ?? [];
  const tasks = data?.tasks ?? [];
  const jobs = data?.jobs ?? [];
  const proposed = ideas.filter((idea) => idea.status === 'proposed');
  const approved = ideas.filter((idea) => idea.status === 'approved');
  const inStock = data?.catalog.filter((item) => item.available).length ?? 0;
  const taskError = tasks.find((task) => task.error)?.error || '';
  const jobError = jobs.find((job) => job.error && job.status !== 'skipped')?.error || '';
  const pendingReview = tasks.flatMap((task) => task.versions).filter((version) => version.review_status === 'pending');
  const approvedCuts = tasks.flatMap((task) => task.versions).filter((version) => version.review_status === 'approved');
  const producing = tasks.some((task) => task.status === 'in_production') || busy === 'plan';
  const generationGate = data?.business.gate_generation !== false;
  const postingGate = data?.business.gate_posting !== false;
  const contentLine = data?.business.content_source === 'human' ? 'A person supplies the video' : 'AI generates the video';

  const byId: Record<NodeId, Pick<FlowNode, 'status' | 'detail' | 'error'>> = {
    trigger: {
      status: busy === 'plan' ? 'running' : 'ready',
      detail: scheduleLabel(data),
      error: '',
    },
    knowledge: {
      status: !data ? 'idle' : inStock ? 'ready' : 'error',
      detail: data ? `${inStock} packages in stock` : 'Waiting for knowledge',
      error: data && !inStock ? 'Nothing is in stock, so this run cannot pitch a package.' : '',
    },
    strategy: {
      status: busy === 'plan' ? 'running' : runError ? 'error' : ideas.length ? 'done' : 'idle',
      detail: data?.week ? `${ideas.length} ideas · ${data.week.week_of}` : 'No plan for this week',
      error: runError,
    },
    approval: {
      status: generationGate
        ? proposed.length
          ? 'waiting'
          : approved.length
            ? 'done'
            : 'idle'
        : ideas.length
          ? 'done'
          : 'idle',
      detail: generationGate
        ? proposed.length
          ? `${proposed.length} waiting on you`
          : approved.length
            ? `${approved.length} approved`
            : 'No ideas to approve'
        : 'Strategy check is off',
      error: '',
    },
    production: {
      status: taskError ? 'error' : producing && busy !== 'plan' ? 'running' : tasks.length ? 'done' : 'idle',
      detail: tasks.length ? `${tasks.length} in production` : contentLine,
      error: taskError,
    },
    review: {
      status: postingGate
        ? pendingReview.length
          ? 'waiting'
          : approvedCuts.length
            ? 'done'
            : 'idle'
        : jobs.length || approvedCuts.length
          ? 'done'
          : pendingReview.length
            ? 'running'
            : 'idle',
      detail: postingGate
        ? pendingReview.length
          ? `${pendingReview.length} cuts to review`
          : 'Nothing waiting for review'
        : 'Posting check is off',
      error: '',
    },
    publish: {
      status: jobError ? 'error' : jobs.length ? 'done' : 'idle',
      detail: jobs.length
        ? `${jobs.length} publish jobs`
        : data?.keys.zernio
          ? 'Zernio is ready'
          : 'Set ZERNIO_API_KEY',
      error: jobError,
    },
    performance: {
      status: data?.lessons.length ? 'done' : jobs.length ? 'ready' : 'idle',
      detail: data?.lessons[0]?.body ? 'Lesson written' : 'Views and the weekly lesson',
      error: '',
    },
  };

  return LAYOUT.map((node) => ({ ...node, ...byId[node.id] }));
}

function edgePath(from: FlowNode, to: FlowNode) {
  const x1 = from.x + NODE_W;
  const y1 = from.y + NODE_H / 2;
  const x2 = to.x;
  const y2 = to.y + NODE_H / 2;
  const bend = Math.max(48, (x2 - x1) / 2);
  return `M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}`;
}

export function Workflow() {
  const { token, data, error, busy, run } = useWorkspace();
  const [selected, setSelected] = useState<NodeId>('trigger');
  const [pan, setPan] = useState({ x: 12, y: 28 });
  const [positions, setPositions] = useState(loadPositions);
  const [runError, setRunError] = useState('');
  const [log, setLog] = useState<LogLine[]>([]);
  const [videoDrafts, setVideoDrafts] = useState<Record<string, string>>({});
  const [metricDrafts, setMetricDrafts] = useState<Record<string, string>>({});
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const nodeDrag = useRef<{ id: NodeId; x: number; y: number; ox: number; oy: number; moved: boolean } | null>(null);
  const logId = useRef(0);

  const nodes = useMemo(() => {
    return buildNodes(data, busy, runError).map((node) => ({
      ...node,
      x: positions[node.id]?.x ?? node.x,
      y: positions[node.id]?.y ?? node.y,
    }));
  }, [data, busy, runError, positions]);
  const active = nodes.find((node) => node.id === selected) ?? nodes[0];
  const issues = nodes.filter((node) => node.error);

  function pushLog(level: LogLine['level'], node: NodeId, text: string) {
    logId.current += 1;
    setLog((prev) => [{ id: logId.current, level, node, text, at: clock() }, ...prev].slice(0, 40));
  }

  function onCanvasDown(event: ReactPointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest('.flow-node')) return;
    drag.current = { x: event.clientX, y: event.clientY, px: pan.x, py: pan.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onCanvasMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    setPan({
      x: drag.current.px + event.clientX - drag.current.x,
      y: drag.current.py + event.clientY - drag.current.y,
    });
  }

  function onCanvasUp() {
    drag.current = null;
  }

  function onNodeDown(event: ReactPointerEvent<HTMLButtonElement>, node: FlowNode) {
    event.stopPropagation();
    nodeDrag.current = { id: node.id, x: event.clientX, y: event.clientY, ox: node.x, oy: node.y, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onNodeMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const current = nodeDrag.current;
    if (!current) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (Math.hypot(dx, dy) > 3) current.moved = true;
    if (!current.moved) return;
    setPositions((prev) => ({
      ...prev,
      [current.id]: { x: Math.max(8, current.ox + dx), y: Math.max(8, current.oy + dy) },
    }));
  }

  function onNodeUp() {
    const current = nodeDrag.current;
    nodeDrag.current = null;
    if (!current) return;
    if (!current.moved) {
      setSelected(current.id);
      return;
    }
    setPositions((prev) => {
      localStorage.setItem('viin-flow-nodes', JSON.stringify(prev));
      return prev;
    });
  }

  async function triggerFlow() {
    if (!token || busy) return;
    setSelected('strategy');
    pushLog('info', 'trigger', 'Run started');
    const result = await run('plan', () =>
      api.runMarketingStrategy(token, { replace: true, owner_note: data?.week?.owner_note || '' }),
    );
    if ('error' in result) {
      setRunError(result.error);
      pushLog('error', 'strategy', result.error);
      setSelected('strategy');
      return;
    }
    setRunError('');
    const count = result.data.week?.ideas.length ?? 0;
    pushLog('info', 'strategy', `Strategy returned ${count} ideas`);
    setSelected(count ? 'approval' : 'strategy');
  }

  return (
    <div className="flow-shell">
      <header className="flow-bar">
        <div>
          <p className="flow-kicker">Workflow</p>
          <h1>GiftMo marketing</h1>
        </div>
        <p className="flow-bar-note">Drag a node to move it. Drag the background to pan. Tap a node to configure it.</p>
        <button type="button" className="btn btn-primary" disabled={!!busy || !token} onClick={triggerFlow}>
          {busy === 'plan' ? 'Running…' : 'Run workflow'}
        </button>
      </header>

      <div className="flow-stage">
        <div
          className="flow-canvas"
          style={{ backgroundPosition: `${pan.x}px ${pan.y}px` }}
          onPointerDown={onCanvasDown}
          onPointerMove={onCanvasMove}
          onPointerUp={onCanvasUp}
          onPointerCancel={onCanvasUp}
        >
          <div className="flow-world" style={{ transform: `translate(${pan.x}px, ${pan.y}px)` }}>
            <svg className="flow-edges" width="2200" height="700" aria-hidden>
              {nodes.slice(0, -1).map((node, index) => {
                const next = nodes[index + 1];
                const hot = node.status === 'error' || next.status === 'error';
                return (
                  <path
                    key={node.id}
                    d={edgePath(node, next)}
                    className={hot ? 'is-error' : next.status === 'running' || node.status === 'running' ? 'is-live' : ''}
                  />
                );
              })}
            </svg>
            {nodes.map((node) => (
              <button
                key={node.id}
                type="button"
                className={`flow-node is-${node.status}${node.id === selected ? ' is-selected' : ''}`}
                style={{ left: node.x, top: node.y, width: NODE_W, height: NODE_H }}
                onPointerDown={(event) => onNodeDown(event, node)}
                onPointerMove={onNodeMove}
                onPointerUp={onNodeUp}
                onPointerCancel={onNodeUp}
              >
                <span className="flow-port flow-port--in" />
                <span className="flow-port flow-port--out" />
                <span className="flow-node-step">{node.step}</span>
                <span className={`flow-status is-${node.status}`}>{STATUS_LABEL[node.status]}</span>
                <strong>{node.title}</strong>
                <span className="flow-node-detail">{node.error || node.detail}</span>
              </button>
            ))}
          </div>
        </div>

        <aside className="flow-inspector" aria-label={`${active.title} configuration`}>
          <div className="flow-inspector-head">
            <p className="flow-kicker">Node {active.step}</p>
            <h2>{active.title}</h2>
            <span className={`flow-status is-${active.status}`}>{STATUS_LABEL[active.status]}</span>
          </div>
          {active.error && <div className="alert alert-error">{active.error}</div>}
          <NodeConfig
            node={active.id}
            token={token}
            data={data}
            busy={busy}
            run={run}
            videoDrafts={videoDrafts}
            setVideoDrafts={setVideoDrafts}
            metricDrafts={metricDrafts}
            setMetricDrafts={setMetricDrafts}
            onRun={triggerFlow}
            onLog={pushLog}
          />
        </aside>
      </div>

      <section className="flow-log" aria-label="Workflow log">
        <header>
          <span>Run log</span>
          <span>{issues.length ? `${issues.length} error${issues.length === 1 ? '' : 's'}` : 'No errors'}</span>
        </header>
        {error && !runError && (
          <button type="button" className="is-error" onClick={() => setSelected('knowledge')}>
            <span>now</span>
            <span>{error}</span>
          </button>
        )}
        {issues.map((node) => (
          <button key={node.id} type="button" className="is-error" onClick={() => setSelected(node.id)}>
            <span>{node.title}</span>
            <span>{node.error}</span>
          </button>
        ))}
        {log.map((line) => (
          <button key={line.id} type="button" className={line.level === 'error' ? 'is-error' : ''} onClick={() => setSelected(line.node)}>
            <span>{line.at}</span>
            <span>{line.text}</span>
          </button>
        ))}
        {!error && !issues.length && !log.length && <p>Run the workflow, or open a node that is waiting.</p>}
      </section>
    </div>
  );
}

function StrategyPanel({
  token,
  data,
  busy,
  run,
}: {
  token: string;
  data: MarketingWorkspace;
  busy: string;
  run: ReturnType<typeof useWorkspace>['run'];
}) {
  const [note, setNote] = useState(data.week?.owner_note || '');

  async function plan(direction: string) {
    await run('plan', () => api.runMarketingStrategy(token, { owner_note: direction.trim(), replace: true }));
  }

  return (
    <div className="flow-config dash-form">
      <p className="dash-muted">
        {data.week
          ? `Planned ${data.week.week_of} from ${data.week.source}. Each plan uses the business, the catalog, and past posts.`
          : 'No plan yet. A run writes three strategies from the business and the packages that are in stock.'}
      </p>
      <label>
        Your direction
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={4}
          placeholder="Write the move you want. Viin will keep it and fill in the steps."
        />
      </label>
      <div className="mkt-actions">
        <button type="button" className="btn btn-primary btn-sm" disabled={!!busy || !note.trim()} onClick={() => plan(note)}>
          {busy === 'plan' ? 'Planning…' : 'Perfect this'}
        </button>
        <button type="button" className="btn btn-outline btn-sm" disabled={!!busy} onClick={() => plan('')}>
          Plan this week
        </button>
      </div>
      {data.week?.ideas.map((idea) => (
        <article key={idea.id}>
          <strong>{idea.title}</strong>
          <p className="dash-muted">
            {idea.objective} · {idea.suggested_day} · {idea.status}
          </p>
          <p>{idea.concept}</p>
          <Link to={`/dashboard/strategies/${idea.id}`}>Open this strategy</Link>
        </article>
      ))}
    </div>
  );
}

function NodeConfig({
  node,
  token,
  data,
  busy,
  run,
  videoDrafts,
  setVideoDrafts,
  metricDrafts,
  setMetricDrafts,
  onRun,
  onLog,
}: {
  node: NodeId;
  token: string | null;
  data: MarketingWorkspace | null;
  busy: string;
  run: ReturnType<typeof useWorkspace>['run'];
  videoDrafts: Record<string, string>;
  setVideoDrafts: (value: Record<string, string>) => void;
  metricDrafts: Record<string, string>;
  setMetricDrafts: (value: Record<string, string>) => void;
  onRun: () => void;
  onLog: (level: LogLine['level'], node: NodeId, text: string) => void;
}) {
  if (!token || !data) {
    return <p className="dash-muted">Loading this node…</p>;
  }

  if (node === 'trigger') {
    return (
      <div className="flow-config">
        <p>The flow starts on its own at the time below. Ghana time. You can also run it now.</p>
        <FlowSettings token={token} data={data} busy={busy} run={run} part="schedule" />
        <p className="dash-muted">
          {data.keys.text === 'none' ? 'Copy is using built-in rules.' : `Copy is ${data.keys.text}.`} Nothing publishes from this button.
        </p>
        <button type="button" className="btn btn-primary btn-sm" disabled={!!busy} onClick={onRun}>
          {busy === 'plan' ? 'Running…' : 'Run from here'}
        </button>
      </div>
    );
  }

  if (node === 'knowledge') {
    return <KnowledgeEditor token={token} data={data} busy={busy} run={run} />;
  }

  if (node === 'strategy') {
    return <StrategyPanel token={token} data={data} busy={busy} run={run} />;
  }

  if (node === 'approval') {
    const ideas = data.week?.ideas ?? [];
    return (
      <div className="flow-config">
        <FlowSettings token={token} data={data} busy={busy} run={run} part="gates" />
        <p>
          {data.business.gate_generation === false
            ? 'The generation check is off. A new strategy moves straight into production.'
            : 'A strategy stays a draft until you approve it. Viin texts you when one is waiting.'}
        </p>
        {!ideas.length && <p className="dash-muted">Run strategy first.</p>}
        {ideas.map((idea) => (
          <IdeaDecision key={idea.id} idea={idea} busy={busy} token={token} run={run} onLog={onLog} />
        ))}
      </div>
    );
  }

  if (node === 'production') {
    const open = (data.week?.ideas ?? []).filter(
      (idea) => idea.status === 'approved' && !data.tasks.some((task) => task.idea_id === idea.id),
    );
    return (
      <div className="flow-config">
        <FlowSettings token={token} data={data} busy={busy} run={run} part="content" />
        <p>
          {data.business.content_source === 'human'
            ? 'Approved ideas wait for a video upload on the strategy.'
            : 'Approved ideas are generated with AI. The buttons below override one idea.'}
        </p>
        {open.map((idea) => (
          <article key={idea.id}>
            <strong>{idea.title}</strong>
            <p>{idea.caption}</p>
            <div className="mkt-actions">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={!!busy}
                onClick={async () => {
                  const result = await run(idea.id, () => api.openMarketingTask(token, idea.id, 'ai'));
                  onLog('error' in result ? 'error' : 'info', 'production', 'error' in result ? result.error : `Veo started for ${idea.title}`);
                }}
              >
                Generate with AI
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={!!busy}
                onClick={async () => {
                  const result = await run(idea.id, () => api.openMarketingTask(token, idea.id, 'human', 'Creator'));
                  onLog('error' in result ? 'error' : 'info', 'production', 'error' in result ? result.error : `Assigned ${idea.title} to a creator`);
                }}
              >
                Assign a creator
              </button>
            </div>
          </article>
        ))}
        {!open.length && !data.tasks.length && <p className="dash-muted">Approved ideas land here.</p>}
        {data.tasks.map((task) => (
          <TaskCut
            key={task.id}
            task={task}
            idea={data.week?.ideas.find((item) => item.id === task.idea_id)}
            token={token}
            busy={busy}
            run={run}
            draft={videoDrafts[task.id] || ''}
            onDraft={(value) => setVideoDrafts({ ...videoDrafts, [task.id]: value })}
            onLog={onLog}
          />
        ))}
      </div>
    );
  }

  if (node === 'review') {
    const versions = data.tasks.flatMap((task) =>
      task.versions.map((version) => ({
        version,
        title: data.week?.ideas.find((idea) => idea.id === task.idea_id)?.title || 'Cut',
      })),
    );
    return (
      <div className="flow-config">
        <FlowSettings token={token} data={data} busy={busy} run={run} part="gates" />
        <p>
          {data.business.gate_posting === false
            ? 'The posting check is off. A finished video is published on its own.'
            : 'A finished video waits here until you approve it. You can also post it from the strategy.'}
        </p>
        {!versions.length && <p className="dash-muted">Cuts show up here after production.</p>}
        {versions.map(({ version, title }) => (
          <article key={version.id}>
            <strong>
              {title} · v{version.version_no}
            </strong>
            <p className="dash-muted">{version.review_status}</p>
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
                  onClick={async () => {
                    const result = await run(version.id, () => api.reviewMarketingVersion(token, version.id, 'approve'));
                    onLog('error' in result ? 'error' : 'info', 'review', 'error' in result ? result.error : `Approved ${title}`);
                  }}
                >
                  Approve to publish
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={!!busy}
                  onClick={async () => {
                    const result = await run(version.id, () =>
                      api.reviewMarketingVersion(token, version.id, 'revision', 'Please revise'),
                    );
                    onLog('error' in result ? 'error' : 'info', 'review', 'error' in result ? result.error : `Asked for changes on ${title}`);
                  }}
                >
                  Request changes
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
    );
  }

  if (node === 'publish') {
    const ready = data.tasks.flatMap((task) => task.versions.filter((version) => version.review_status === 'approved'));
    return (
      <div className="flow-config">
        <p>Approved cuts go to the Instagram, TikTok, and YouTube accounts connected in Zernio. Facebook is not used.</p>
        <ul className="strategy-steps">
          {(data.keys.accounts ?? []).map((account) => (
            <li key={account.platform}>
              {account.platform}: {account.connected ? account.name || 'connected' : 'not connected'}
            </li>
          ))}
        </ul>
        {ready.map((version) => (
          <article key={version.id}>
            <strong>Version {version.version_no}</strong>
            <p>{version.caption}</p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={!!busy}
              onClick={async () => {
                const result = await run(version.id, () => api.publishMarketingVersion(token, version.id));
                onLog('error' in result ? 'error' : 'info', 'publish', 'error' in result ? result.error : `Publish requested for version ${version.version_no}`);
              }}
            >
              Publish
            </button>
          </article>
        ))}
        {data.jobs.map((job) => (
          <article key={job.id}>
            <strong>
              {job.platform} · {job.status}
            </strong>
            {job.public_url && <p>{job.public_url}</p>}
            {job.error && <p className={job.status === 'skipped' ? 'dash-muted' : 'flow-inline-error'}>{job.error}</p>}
          </article>
        ))}
        {!ready.length && !data.jobs.length && <p className="dash-muted">Approved videos publish from here.</p>}
      </div>
    );
  }

  return (
    <div className="flow-config">
      <p>After a post is live, record views. The lesson is written from what actually shipped.</p>
      {data.jobs.map((job) => (
        <form
          key={job.id}
          className="dash-form"
          onSubmit={async (event) => {
            event.preventDefault();
            const views = Number(metricDrafts[job.id]);
            if (!Number.isFinite(views)) return;
            const result = await run(job.id, () => api.recordMarketingMetrics(token, job.id, { views }));
            onLog('error' in result ? 'error' : 'info', 'performance', 'error' in result ? result.error : `Saved ${views} views for ${job.platform}`);
          }}
        >
          <label>
            {job.platform} views
            <input
              value={metricDrafts[job.id] || ''}
              onChange={(event) => setMetricDrafts({ ...metricDrafts, [job.id]: event.target.value })}
              inputMode="numeric"
              placeholder="Views"
            />
          </label>
          <button type="submit" className="btn btn-outline btn-sm" disabled={!!busy}>
            Save views
          </button>
        </form>
      ))}
      {!data.jobs.length && <p className="dash-muted">Views appear after something is published.</p>}
      <button
        type="button"
        className="btn btn-outline btn-sm"
        disabled={!!busy}
        onClick={async () => {
          const result = await run('lesson', () => api.writeMarketingLesson(token));
          onLog('error' in result ? 'error' : 'info', 'performance', 'error' in result ? result.error : 'Lesson written');
        }}
      >
        Write this week’s lesson
      </button>
      {data.lessons[0] && <p>{data.lessons[0].body}</p>}
    </div>
  );
}

function IdeaDecision({
  idea,
  busy,
  token,
  run,
  onLog,
}: {
  idea: MarketingIdea;
  busy: string;
  token: string;
  run: ReturnType<typeof useWorkspace>['run'];
  onLog: (level: LogLine['level'], node: NodeId, text: string) => void;
}) {
  return (
    <article>
      <strong>{idea.title}</strong>
      <p className="dash-muted">
        {idea.suggested_day} · {idea.status}
      </p>
      <p>{idea.why}</p>
      {idea.status === 'proposed' && (
        <div className="mkt-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={!!busy}
            onClick={async () => {
              const result = await run(idea.id, () => api.decideMarketingIdea(token, idea.id, 'approve'));
              onLog('error' in result ? 'error' : 'info', 'approval', 'error' in result ? result.error : `Approved ${idea.title}`);
            }}
          >
            Approve
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            disabled={!!busy}
            onClick={async () => {
              const result = await run(idea.id, () => api.decideMarketingIdea(token, idea.id, 'reject'));
              onLog('error' in result ? 'error' : 'info', 'approval', 'error' in result ? result.error : `Rejected ${idea.title}`);
            }}
          >
            Reject
          </button>
        </div>
      )}
    </article>
  );
}

function TaskCut({
  task,
  idea,
  token,
  busy,
  run,
  draft,
  onDraft,
  onLog,
}: {
  task: MarketingTask;
  idea?: MarketingIdea;
  token: string;
  busy: string;
  run: ReturnType<typeof useWorkspace>['run'];
  draft: string;
  onDraft: (value: string) => void;
  onLog: (level: LogLine['level'], node: NodeId, text: string) => void;
}) {
  return (
    <article>
      <strong>{idea?.title || 'Task'}</strong>
      <p className="dash-muted">
        {task.path} · {task.status}
        {task.assignee ? ` · ${task.assignee}` : ''}
      </p>
      {task.script && <p>{task.script}</p>}
      {task.error && <p className="flow-inline-error">{task.error}</p>}
      {task.status !== 'published' && (
        <form
          className="dash-form"
          onSubmit={async (event) => {
            event.preventDefault();
            const result = await run(task.id, () =>
              api.submitMarketingVideo(token, task.id, draft, idea?.caption || ''),
            );
            onLog('error' in result ? 'error' : 'info', 'production', 'error' in result ? result.error : 'Cut submitted for review');
          }}
        >
          <label>
            Public video URL
            <input value={draft} onChange={(event) => onDraft(event.target.value)} placeholder="https://" />
          </label>
          <button type="submit" className="btn btn-outline btn-sm" disabled={!!busy}>
            Submit cut for review
          </button>
        </form>
      )}
    </article>
  );
}
