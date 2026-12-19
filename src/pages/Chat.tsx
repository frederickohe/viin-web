import { type FormEvent, useEffect, useRef, useState } from 'react';
import { api, ApiError, type MarketingWorkspace } from '../api/client';
import { useAuth } from '../context/AuthContext';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const GIFT_PROMPTS = [
  'What is happening this week?',
  'What is in stock at GiftMo?',
  'Plan this week',
  'Approve the first idea',
];

const TECH_PROMPTS = [
  'What should I film this week?',
  'Plan a video about a tool I use',
  'What needs my review?',
  'Switch to GiftMo',
];

function playSpeech(audioBase64: string, mime: string) {
  if (!audioBase64) return;
  const audio = new Audio(`data:${mime || 'audio/mpeg'};base64,${audioBase64}`);
  audio.play().catch(() => undefined);
}

export function Chat() {
  const { user, token } = useAuth();
  const first = user?.fullname?.split(' ')[0];
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hi${first ? ` ${first}` : ''}. I can run each content niche you have, including GiftMo and your tech channel. Say which one, then tell me to plan, approve, or publish. Voice works the same way.`,
    },
  ]);
  const [workspace, setWorkspace] = useState<MarketingWorkspace | null>(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  useEffect(() => {
    if (!token) return;
    api.getMarketingWorkspace(token).then(setWorkspace).catch(() => setWorkspace(null));
  }, [token, messages.length]);

  function pushReply(text: string, audioBase64 = '', mime = 'audio/mpeg') {
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: 'assistant', text }]);
    playSpeech(audioBase64, mime);
  }

  async function sendText(text: string) {
    if (!text || sending || !token) return;
    setError('');
    setSending(true);
    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: 'user', text }]);
    try {
      const res = await api.askAssistant(token, text);
      pushReply(res.text, res.audio_base64, res.mime);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to reach Viin. Please try again.');
    } finally {
      setSending(false);
    }
  }

  async function handleSend(event: FormEvent) {
    event.preventDefault();
    const text = input.trim();
    setInput('');
    await sendText(text);
  }

  async function toggleRecording() {
    if (!token || sending) return;
    if (recording) {
      recorderRef.current?.stop();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunksRef.current.push(event.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        setRecording(false);
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (!blob.size) return;
        setSending(true);
        setError('');
        try {
          const res = await api.askAssistantVoice(token, blob);
          const heard = res.transcript || 'Voice note';
          setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: 'user', text: heard }]);
          pushReply(res.text, res.audio_base64, res.mime);
        } catch (err) {
          setError(err instanceof ApiError ? err.message : 'I could not use that recording.');
        } finally {
          setSending(false);
        }
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setError('Allow the microphone to talk to Viin.');
    }
  }

  const ideas = workspace?.week?.ideas ?? [];
  const personal = workspace?.business.kind === 'personal';
  const inStock = workspace?.catalog.filter((item) => item.available).length ?? 0;
  const prompts = personal ? TECH_PROMPTS : GIFT_PROMPTS;
  const started = messages.some((message) => message.role === 'user');
  const agents = workspace?.agents ?? [];

  return (
    <div className="agent-shell">
      <aside className="agent-board">
        <p className="agent-kicker">Niches</p>
        <div className="agent-niches">
          {agents.map((agent) => (
            <button
              key={agent.id}
              type="button"
              className={agent.active ? 'is-active' : ''}
              disabled={sending || agent.active}
              onClick={() => sendText(`Switch to ${agent.name}`)}
            >
              {agent.name}
            </button>
          ))}
        </div>
        <h2>This week</h2>
        <p className="agent-stock">
          {personal
            ? 'Your tech channel. You film the videos.'
            : inStock
              ? `${inStock} packages in stock`
              : 'Checking the shop…'}
        </p>
        {!ideas.length && <p className="agent-empty">No ideas yet. Ask Viin to plan the week.</p>}
        <ol className="agent-ideas">
          {ideas.map((idea, index) => (
            <li key={idea.id}>
              <strong>{idea.title}</strong>
              <span>
                {idea.status} · {idea.suggested_day}
              </span>
              {idea.status === 'proposed' && (
                <div className="agent-idea-actions">
                  <button type="button" disabled={sending} onClick={() => sendText(`Approve ${index + 1}`)}>
                    Approve
                  </button>
                  <button type="button" disabled={sending} onClick={() => sendText(`Reject ${index + 1}`)}>
                    Reject
                  </button>
                </div>
              )}
            </li>
          ))}
        </ol>
      </aside>

      <section className="agent-chat">
        <header className="chat-header">
          <div>
            <h2>Viin</h2>
            <p>Content agent</p>
          </div>
          <span className="chat-status">{recording ? 'Listening…' : sending ? 'Working…' : 'Ready'}</span>
        </header>

        <div className="chat-messages">
          {messages.map((msg) => (
            <div key={msg.id} className={`chat-bubble chat-bubble--${msg.role}`}>
              {msg.text}
            </div>
          ))}
          {sending && (
            <div className="chat-bubble chat-bubble--assistant chat-bubble--typing">
              <span />
              <span />
              <span />
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {!started && (
          <div className="agent-prompts">
            {prompts.map((prompt) => (
              <button key={prompt} type="button" disabled={sending} onClick={() => sendText(prompt)}>
                {prompt}
              </button>
            ))}
          </div>
        )}

        {error && <div className="chat-error">{error}</div>}

        <form className="chat-input-bar" onSubmit={handleSend}>
          <button
            type="button"
            className={`btn btn-outline chat-mic${recording ? ' is-recording' : ''}`}
            onClick={toggleRecording}
            disabled={sending}
            aria-pressed={recording}
          >
            {recording ? 'Stop' : 'Speak'}
          </button>
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Tell Viin what to do this week"
            disabled={sending || recording}
            maxLength={1000}
          />
          <button type="submit" className="btn btn-primary" disabled={sending || recording || !input.trim()}>
            Send
          </button>
        </form>
      </section>
    </div>
  );
}
