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
  const [gateGeneration, setGateGeneration] = useState(business.gate_generation !== false);
  const [gatePosting, setGatePosting] = useState(business.gate_posting !== false);
  const [contentSource, setContentSource] = useState(videoChoice(business.content_source));
  const [weekday, setWeekday] = useState(business.trigger_weekday ?? 5);
  const [time, setTime] = useState(clockValue(business.trigger_hour, business.trigger_minute));
  const [phone, setPhone] = useState(business.sms_phone || '');
  const [strategyCount, setStrategyCount] = useState(business.strategy_count || 3);

  useEffect(() => {
    setGateGeneration(business.gate_generation !== false);
    setGatePosting(business.gate_posting !== false);
    setContentSource(videoChoice(business.content_source));
    setWeekday(business.trigger_weekday ?? 5);
    setTime(clockValue(business.trigger_hour, business.trigger_minute));
    setPhone(business.sms_phone || '');
    setStrategyCount(business.strategy_count || 3);
  }, [
    business.gate_generation,
    business.gate_posting,
    business.content_source,
    business.strategy_count,
    business.trigger_weekday,
    business.trigger_hour,
    business.trigger_minute,
    business.sms_phone,
  ]);

  async function save(event: FormEvent) {
    event.preventDefault();
    const [hourText, minuteText] = time.split(':');
    const fields: Fields = {};
    if (part === 'all' || part === 'gates') {
      fields.gate_generation = gateGeneration;
      fields.gate_posting = gatePosting;
    }
    if (part === 'all' || part === 'content') fields.content_source = contentSource;
    if (part === 'all' || part === 'schedule') {
      fields.trigger_weekday = weekday;
      fields.trigger_hour = Number(hourText);
      fields.trigger_minute = Number(minuteText);
    }
    if (part === 'all') {
      fields.sms_phone = phone.trim();
      fields.strategy_count = Math.min(8, Math.max(1, Number(strategyCount) || 3));
    }
    await run('settings', () => api.updateMarketingBusiness(token, fields));
  }

  const showGates = part === 'all' || part === 'gates';
  const showContent = part === 'all' || part === 'content';
  const showSchedule = part === 'all' || part === 'schedule';

  return (
    <form className="dash-form flow-settings" onSubmit={save}>
      {showGates && (
        <fieldset className="flow-choice">
          <legend>Human gates</legend>
          <label>
            <input
              type="checkbox"
              checked={gateGeneration}
              onChange={(event) => setGateGeneration(event.target.checked)}
            />
            <span>
              <strong>Approve the strategy</strong>
              Viin waits for you before anyone makes the video. Leave this off and production starts on its own.
            </span>
          </label>
          <label>
            <input
              type="checkbox"
              checked={gatePosting}
              onChange={(event) => setGatePosting(event.target.checked)}
            />
            <span>
              <strong>Approve before posting</strong>
              A finished video waits until you post it. Leave this off and it publishes on its own.
            </span>
          </label>
          <p className="dash-muted">
            {gateGeneration || gatePosting
              ? 'Viin texts you when a gate you left on is waiting.'
              : 'Both gates are off. The flow runs through without stopping.'}
          </p>
        </fieldset>
      )}

      {showContent && (
        <fieldset className="flow-choice">
          <legend>How the video is made</legend>
          <label>
            <input
              type="radio"
              name="content_source"
              checked={contentSource === 'remotion'}
              onChange={() => setContentSource('remotion')}
            />
            <span>
              <strong>Remotion animation</strong>
              Viin builds the ad from the approved idea and your catalog photos.
            </span>
          </label>
          <label>
            <input
              type="radio"
              name="content_source"
              checked={contentSource === 'veo'}
              onChange={() => setContentSource('veo')}
            />
            <span>
              <strong>Video generation API</strong>
              The video model generates a clip from the approved idea.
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
              Viin keeps the script. Upload the video on the strategy, then continue to post.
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
          Strategies per run
          <input
            type="number"
            min={1}
            max={8}
            value={strategyCount}
            onChange={(event) => setStrategyCount(Number(event.target.value))}
          />
        </label>
      )}
      {part === 'all' && (
        <p className="dash-muted">
          Saved with these settings. Every plan, including the scheduled one, writes this many strategies.
        </p>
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

function videoChoice(source: string | undefined): 'remotion' | 'veo' | 'human' {
  if (source === 'veo' || source === 'human') return source;
  return 'remotion';
}

function clockValue(hour: number | undefined, minute: number | undefined) {
  return `${String(hour ?? 9).padStart(2, '0')}:${String(minute ?? 0).padStart(2, '0')}`;
}
