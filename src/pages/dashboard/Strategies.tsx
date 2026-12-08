import { Link, useParams } from 'react-router-dom';
import type { MarketingIdea, MarketingPrompt, MarketingStrategy } from '../../api/client';
import { useWorkspace } from './useWorkspace';
import './workflow.css';

const PROMPT_LABELS: Record<string, string> = {
  image: 'Image',
  video: 'Video',
  resource: 'Resource',
};

export function Strategies() {
  const { ideaId } = useParams();
  const { data, error } = useWorkspace();
  const strategies = data?.strategies ?? [];
  const selected = strategies.find((item) => item.id === ideaId);

  return (
    <div className="dash-page strategy-page">
      <header className="dash-header">
        <p className="flow-kicker">Strategies</p>
        <h1>{selected ? selected.title : 'Plans'}</h1>
        <p>
          {selected
            ? 'The description, the tasks, the prompts that make the assets, and what has been submitted.'
            : 'Open a strategy to read the plan, the tasks, and the prompts for images, video, and other assets.'}
        </p>
      </header>
      {error && <div className="alert alert-error">{error}</div>}
      {!data && !error && <p className="dash-muted">Loading strategies…</p>}
      {data && !ideaId && <StrategyList strategies={strategies} />}
      {data && ideaId && !selected && <p className="dash-muted">That strategy is not on this account.</p>}
      {selected && <StrategyDetail strategy={selected} />}
    </div>
  );
}

function StrategyList({ strategies }: { strategies: MarketingStrategy[] }) {
  if (!strategies.length) {
    return <p className="dash-muted">No strategy yet. Run the flow from the workflow.</p>;
  }
  return (
    <div className="strategy-list">
      {strategies.map((strategy) => (
        <Link key={strategy.id} to={`/dashboard/strategies/${strategy.id}`} className="strategy-card">
          <div>
            <strong>{strategy.title}</strong>
            <p className="dash-muted">
              {strategy.week_of || 'Undated'} · {strategy.status} · {strategy.suggested_day}
            </p>
            <p>{strategy.concept}</p>
          </div>
          <p className="dash-muted">
            {(strategy.steps ?? []).length} tasks · {(strategy.prompts ?? []).length} prompts ·{' '}
            {strategy.submissions.length} submissions
          </p>
        </Link>
      ))}
    </div>
  );
}

function StrategyDetail({ strategy }: { strategy: MarketingStrategy }) {
  const prompts = visiblePrompts(strategy);
  const description = strategy.brief || [strategy.concept, strategy.why].filter(Boolean).join('\n\n');

  return (
    <div className="strategy-detail">
      <p>
        <Link to="/dashboard/strategies">All strategies</Link>
      </p>
      <p className="dash-muted">
        {strategy.week_of} · {strategy.objective} · {strategy.suggested_day} · {strategy.status}
        {strategy.audience ? ` · ${strategy.audience}` : ''}
      </p>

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
        <h2>Tasks</h2>
        {!strategy.steps?.length && <p className="dash-muted">This strategy has no tasks yet.</p>}
        <ol className="strategy-steps">
          {(strategy.steps ?? []).map((step) => (
            <li key={step.id}>
              <span>{step.kind === 'content' ? 'Content' : 'Work'} · {step.status}</span>
              <strong>{step.title}</strong>
              {step.detail && <p>{step.detail}</p>}
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2>Prompts</h2>
        <p className="dash-muted">Hand these to a person or a generator. Each one stands on its own.</p>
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
        {!strategy.submissions.length && (
          <p className="dash-muted">Nothing has been submitted for this strategy yet.</p>
        )}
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
            {item.url.startsWith('https://') && item.kind === 'video' && (
              <video src={item.url} controls preload="metadata" />
            )}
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
    </div>
  );
}

function visiblePrompts(strategy: MarketingIdea): MarketingPrompt[] {
  if (strategy.prompts?.length) return strategy.prompts;
  const prompts: MarketingPrompt[] = [];
  const video = [strategy.hook, strategy.storyline, strategy.visual_direction].filter(Boolean).join('\n\n');
  if (video) {
    prompts.push({ id: 'video', kind: 'video', title: 'Video', prompt: video });
  }
  if (strategy.visual_direction) {
    prompts.push({ id: 'image', kind: 'image', title: 'Image', prompt: strategy.visual_direction });
  }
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
