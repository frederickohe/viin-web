import { KnowledgeEditor } from './KnowledgeEditor';
import { useWorkspace } from './useWorkspace';
import './workflow.css';

export function Intelligence() {
  const { token, data, error, busy, run } = useWorkspace();

  return (
    <div className="dash-page">
      <header className="dash-header">
        <p className="flow-kicker">Intelligence</p>
        <h1>Business knowledge</h1>
        <p>
          The facts this workflow is allowed to use. Viin will not invent a package, a price, a
          testimonial, or a delivery promise.
        </p>
      </header>
      {error && <div className="alert alert-error">{error}</div>}
      {!data && !error && <p className="dash-muted">Loading knowledge…</p>}
      {token && data && <KnowledgeEditor token={token} data={data} busy={busy} run={run} />}
    </div>
  );
}
