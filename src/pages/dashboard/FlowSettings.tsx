import { type FormEvent, useEffect, useState } from 'react';
import { api, type MarketingWorkspace } from '../../api/client';
import type { RunResult } from './useWorkspace';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

type Fields = Partial<MarketingWorkspace['business']>;
type Run = (label: string, action: () => Promise<MarketingWorkspace>) => Promise<RunResult>;

export function FlowSettings({
  token,
  data,
  busy,
  run,
  part = 'all',
}: {
  token: string;
  data: MarketingWorkspace;
  busy: string;
  run: Run;
  part?: 'all' | 'schedule' | 'gates' | 'content';
}) {
  const business = data.business;
  const [flowMode, setFlowMode] = useState(business.flow_mode || 'gates');
  const [contentSource, setContentSource] = useState(business.content_source || 'ai');
  const [weekday, setWeekday] = useState(business.trigger_weekday ?? 5);
  const [time, setTime] = useState(clockValue(business.trigger_hour, business.trigger_minute));
  const [phone, setPhone] = useState(business.sms_phone || '');

  useEffect(() => {
    setFlowMode(business.flow_mode || 'gates');
    setContentSource(business.content_source || 'ai');
    setWeekday(business.trigger_weekday ?? 5);
    setTime(clockValue(business.trigger_hour, business.trigger_minute));
    setPhone(business.sms_phone || '');
  }, [
    business.flow_mode,
    business.content_source,
    business.trigger_weekday,
    business.trigger_hour,
    business.trigger_minute,
    business.sms_phone,
  ]);

  async function save(event: FormEvent) {
    event.preventDefault();
    const [hourText, minuteText] = time.split(':');
    const fields: Fields = {};
    if (part === 'all' || part === 'gates') fields.flow_mode = flowMode;
    if (part === 'all' || part === 'content') fields.content_source = contentSource;
    if (part === 'all' || part === 'schedule') {
      fields.trigger_weekday = weekday;
      fields.trigger_hour = Number(hourText);
      fields.trigger_minute = Number(minuteText);
    }
    if (part === 'all') fields.sms_phone = phone.trim();
    await run('settings', () => api.updateMarketingBusiness(token, fields));
  }

  const showGates = part === 'all' || part === 'gates';
  const showContent = part === 'all' || part === 'content';
  const showSchedule = part === 'all' || part === 'schedule';

  return (
    <form className="dash-form flow-settings" onSubmit={save}>
      {showGates && (
        <fieldset className="flow-choice">
          <legend>Who checks the work</legend>
          <label>
            <input
              type="radio"
              name="flow_mode"
              checked={flowMode === 'autonomous'}
              onChange={() => setFlowMode('autonomous')}
            />
            <span>
              <strong>Fully autonomous</strong>
              Strategy and the finished video are approved on their own, then posted.
            </span>
          </label>
          <label>
            <input
              type="radio"
              name="flow_mode"
              checked={flowMode === 'gates'}
              onChange={() => setFlowMode('gates')}
            />
            <span>
              <strong>Human gates</strong>
              You approve the strategy and the video before anything is posted. Viin texts you when a gate is waiting.
            </span>
          </label>
        </fieldset>
      )}

      {showContent && (
        <fieldset className="flow-choice">
          <legend>Who makes the video</legend>
          <label>
            <input
              type="radio"
              name="content_source"
              checked={contentSource === 'ai'}
              onChange={() => setContentSource('ai')}
            />
            <span>
              <strong>AI generates it</strong>
              Veo makes the video from the approved idea.
            </span>
          </label>
          <label>
            <input
              type="radio"
              name="content_source"
              checked={contentSource === 'human'}
              onChange={() => setContentSource('human')}
            />
            <span>
              <strong>A person provides it</strong>
              Viin keeps the script and waits for a public video link.
            </span>
          </label>
        </fieldset>
      )}

      {showSchedule && (
        <div className="flow-schedule">
          <label>
            Day
            <select value={weekday} onChange={(event) => setWeekday(Number(event.target.value))}>
              {DAYS.map((day, index) => (
                <option key={day} value={index}>
                  {day}
                </option>
              ))}
            </select>
          </label>
          <label>
            Time, Ghana
            <input type="time" value={time} onChange={(event) => setTime(event.target.value)} required />
          </label>
        </div>
      )}

      {part === 'all' && (
        <label>
          SMS number for approval texts
          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder={business.notify_phone || '0240000000'}
            inputMode="tel"
          />
        </label>
      )}
      {part === 'all' && (
        <p className="dash-muted">
          {business.notify_phone
            ? `Texts go to ${business.notify_phone} from Viin.`
            : 'Add a number, or Viin uses the phone on your account. Sender id is Viin.'}
        </p>
      )}
      <button type="submit" className="btn btn-primary btn-sm" disabled={!!busy}>
        {busy === 'settings' ? 'Saving…' : 'Save settings'}
      </button>
    </form>
  );
}

function clockValue(hour: number | undefined, minute: number | undefined) {
  return `${String(hour ?? 9).padStart(2, '0')}:${String(minute ?? 0).padStart(2, '0')}`;
}
