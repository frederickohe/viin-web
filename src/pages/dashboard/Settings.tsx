import { FlowSettings } from './FlowSettings';
import { useWorkspace } from './useWorkspace';
import './workflow.css';

export function Settings() {
  const { token, data, error, busy, run } = useWorkspace();

  return (
    <div className="dash-page">
      <header className="dash-header">
        <p className="flow-kicker">Settings</p>
        <h1>How this flow runs</h1>
        <p>
          Choose whether Viin posts on its own or waits for you, who makes the video, how many
          strategies each run writes, and when the week starts. Approval texts are sent by SMS from Viin.
        </p>
      </header>
      {error && <div className="alert alert-error">{error}</div>}
      {!data && !error && <p className="dash-muted">Loading settings…</p>}
      {token && data && <FlowSettings token={token} data={data} busy={busy} run={run} />}
    </div>
  );
}
