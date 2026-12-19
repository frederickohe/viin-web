const API_URL = import.meta.env.VITE_API_URL ?? '';

export type ViinService = 'assistant' | 'trading';

export interface SignUpPayload {
  fullname: string;
  email: string;
  phone: string;
  password: string;
  services?: ViinService[];
}

export interface SignUpResponse {
  message: string;
  user_id: string;
  verification_required: boolean;
  otp_sent: boolean;
}

export interface SignInResponse {
  status: string;
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface UserProfile {
  id: string;
  fullname: string;
  email: string;
  phone?: string;
  company?: string;
  occupation?: string;
  organization_workplace?: string;
  location?: string;
  address?: string;
  whatsapp_number?: string;
  linkedin_url?: string;
  profile_picture_url?: string;
  profile_sharing?: boolean;
  in_app_notification?: boolean;
  sms_notification?: boolean;
  services?: ViinService[];
  enabled: boolean;
  status?: string;
}

export interface UserUpdatePayload {
  fullname?: string;
  phone?: string;
  company?: string;
  occupation?: string;
  organization_workplace?: string;
  location?: string;
  address?: string;
  whatsapp_number?: string;
  linkedin_url?: string;
  profile_sharing?: boolean;
}

export interface NotificationSettingsPayload {
  in_app_notification?: boolean;
  sms_notification?: boolean;
}

export interface Plan {
  id: number | string;
  name: string;
  price: number;
  features: string[];
  agents: string[];
  description?: string;
  is_active?: boolean;
}

export interface SubscriptionStatus {
  has_active_subscription: boolean;
  subscription_id?: number;
  plan_id?: number;
  plan_name?: string;
  plan_price?: number;
  features?: string[];
  agents?: string[];
  amount_paid?: number;
  expires_at?: string;
  days_remaining: number;
  status: string;
}

export interface ChatChannels {
  telegram: {
    connected: boolean;
    chat_id?: string | null;
  };
}

export interface Reminder {
  id: string;
  owner_user_id: string;
  title?: string;
  body: string;
  due_at: string;
  timezone?: string;
  rrule?: string;
  status: string;
  delivery: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface MemoryListItem {
  id: string;
  list_id: string;
  position: number;
  text: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface MemoryList {
  id: string;
  owner_user_id: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
  items: MemoryListItem[];
}

export interface MemoryItem {
  id: string;
  owner_user_id: string;
  item_type: string;
  title?: string;
  text?: string;
  url?: string;
  created_at: string;
  updated_at: string;
}

export interface Briefing {
  period: string;
  body: string;
  item_count: number;
}

export interface ChatResponse {
  response: string;
  success: boolean;
}

export interface AssistantReply {
  text: string;
  speech: string;
  transcript: string;
  audio_base64: string;
  mime: string;
}

export interface ChatUpdateMessage {
  role: 'assistant';
  content: string;
  timestamp?: string;
  type?: string;
  reminder_id?: string;
}

export interface ChatUpdatesResponse {
  user_id: string;
  messages: ChatUpdateMessage[];
  success: boolean;
}

export interface GoogleCalendarStatus {
  connected: boolean;
  google_account_email?: string;
  calendar_id?: string;
  reminder_lead_minutes: number;
  last_synced_at?: string;
  last_sync_error?: string;
  enabled: boolean;
}

export interface GoogleCalendarSyncResult {
  synced_events: number;
  reminders_created: number;
  reminders_updated: number;
  reminders_cancelled: number;
}

export interface TradingStatus {
  running: boolean;
  interval_seconds: number;
  alpaca_configured: boolean;
  storage_path: string;
}

export interface TradingEquity {
  symbol: string;
  position: number;
  entry_price: number;
  drawdown: number;
  status: 'On' | 'Off';
  levels: Record<string, number>;
}

export interface TradingEquitiesResponse {
  equities: TradingEquity[];
}

export interface TradingEquityCreatePayload {
  symbol: string;
  levels: number;
  drawdown_percent: number;
}

export interface TradingEquityToggleResponse {
  symbol: string;
  status: 'On' | 'Off';
}

export interface TradingChatResponse {
  response: string;
  success: boolean;
}

export interface MarketBar {
  t: string;
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
}

export interface MarketBarsResponse {
  symbol: string;
  timeframe: string;
  bars: MarketBar[];
}

export interface MarketingPackage {
  id: string;
  name: string;
  category_code: string;
  level: string;
  description: string;
  contents: string;
  audience: string;
  price_ghs: number | null;
  photo_url: string;
  available: boolean;
}

export interface MarketingStep {
  id: string;
  kind: 'work' | 'content';
  title: string;
  detail: string;
  status: 'open' | 'done' | string;
}

export interface MarketingPrompt {
  id: string;
  kind: 'image' | 'video' | 'resource' | string;
  title: string;
  prompt: string;
}

export interface MarketingSubmission {
  id: string;
  task_id: string;
  kind: string;
  title: string;
  url: string;
  caption: string;
  status: string;
  source: string;
  note: string;
  created_at?: string | null;
  posts: { platform: string; status: string; public_url: string; error: string }[];
}

export interface MarketingIdea {
  id: string;
  week_id: string;
  package_id?: string | null;
  title: string;
  objective: string;
  audience: string;
  concept: string;
  hook: string;
  storyline: string;
  visual_direction: string;
  caption: string;
  hashtags: string;
  call_to_action: string;
  platforms: string[];
  suggested_day: string;
  why: string;
  brief: string;
  steps: MarketingStep[];
  prompts: MarketingPrompt[];
  status: string;
  decision_note: string;
  score: number | null;
  score_note: string;
}

export interface MarketingStrategy extends MarketingIdea {
  week_of: string;
  submissions: MarketingSubmission[];
}

export interface MarketingVersion {
  id: string;
  task_id: string;
  version_no: number;
  video_url: string;
  caption: string;
  source: string;
  review_status: string;
  review_note: string;
}

export interface MarketingTask {
  id: string;
  idea_id: string;
  path: string;
  assignee: string;
  status: string;
  script: string;
  storyboard: string;
  error: string;
  draft_video_url: string;
  versions: MarketingVersion[];
}

export interface MarketingJob {
  id: string;
  version_id: string;
  platform: string;
  status: string;
  public_url: string;
  error: string;
  metrics: {
    views: number | null;
    likes: number | null;
    comments: number | null;
    shares: number | null;
    saves: number | null;
    clicks: number | null;
    enquiries: number | null;
  } | null;
}

export interface MarketingWorkspace {
  business: {
    id: string;
    name: string;
    kind: 'business' | 'personal' | string;
    market: string;
    store_url: string;
    tagline: string;
    description: string;
    voice: string;
    audience: string;
    objectives: string;
    restrictions: string;
    social_accounts: Record<string, string>;
    flow_mode: 'gates' | 'autonomous';
    gate_generation: boolean;
    gate_posting: boolean;
    content_source: 'remotion' | 'veo' | 'human' | 'ai';
    strategy_count: number;
    trigger_weekday: number;
    trigger_hour: number;
    trigger_minute: number;
    sms_phone: string;
    notify_phone: string;
  };
  catalog: MarketingPackage[];
  week: { id: string; week_of: string; source: string; owner_note: string; ideas: MarketingIdea[] } | null;
  strategies: MarketingStrategy[];
  tasks: MarketingTask[];
  jobs: MarketingJob[];
  lessons: { id: string; body: string }[];
  agents?: { id: string; name: string; kind: string; active: boolean }[];
  keys: {
    text: string;
    video: boolean;
    zernio: boolean;
    accounts?: { platform: string; name: string; connected: boolean }[];
    zernio_accounts?: {
      index: number;
      label: string;
      source: 'server' | 'saved' | string;
      removable: boolean;
      profiles: { platform: string; name: string }[];
    }[];
  };
}

class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      if (typeof body.detail === 'string') {
        detail = body.detail;
      } else if (Array.isArray(body.detail)) {
        detail = body.detail.map((item: { msg?: string }) => item.msg).filter(Boolean).join('. ');
      } else {
        detail = body.message || JSON.stringify(body);
      }
    } catch {
      /* ignore */
    }
    throw new ApiError(String(detail), res.status);
  }

  if (res.status === 204) return {} as T;
  return res.json() as Promise<T>;
}

async function upload<T>(path: string, file: File, token: string): Promise<T> {
  const body = new FormData();
  body.append('file', file);
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body,
  });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const payload = await res.json();
      if (typeof payload.detail === 'string') detail = payload.detail;
    } catch {
      /* ignore */
    }
    throw new ApiError(String(detail), res.status);
  }
  return res.json() as Promise<T>;
}

export const api = {
  signUp: (payload: SignUpPayload) =>
    request<SignUpResponse>('/api/v1/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  signIn: async (email: string, password: string) => {
    const res = await fetch(`${API_URL}/api/v1/auth/signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      let detail = 'Login failed';
      try {
        const body = await res.json();
        detail = body.detail || body.message || detail;
      } catch {
        /* ignore */
      }
      throw new ApiError(detail, res.status);
    }
    return res.json() as Promise<SignInResponse>;
  },

  verifyOtp: (phone: string, otp: string) =>
    request<{ success: boolean; message: string; user_id?: string }>(
      '/api/v1/auth/verify-otp',
      { method: 'POST', body: JSON.stringify({ phone, otp }) },
    ),

  resendOtp: (phone: string) =>
    request<{ success: boolean; message: string }>('/api/v1/otp/send', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    }),

  getMe: (token: string) =>
    request<UserProfile>('/api/v1/user/me', {}, token),

  enrollServices: (token: string, services: ViinService[]) =>
    request<UserProfile>('/api/v1/user/me/services', {
      method: 'POST',
      body: JSON.stringify({ services }),
    }, token),

  updateMe: (token: string, payload: UserUpdatePayload) =>
    request<UserProfile>('/api/v1/user/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }, token),

  updateNotificationSettings: (token: string, payload: NotificationSettingsPayload) =>
    request<UserProfile>('/api/v1/user/me/notification-settings', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }, token),

  getChatChannels: (token: string) =>
    request<ChatChannels>('/api/v1/user/me/chat-channels', {}, token),

  disconnectTelegram: (token: string) =>
    request<{ message: string }>('/api/v1/user/me/chat-channels/telegram', {
      method: 'DELETE',
    }, token),

  getPlans: () =>
    request<{ success: boolean; plans: Plan[] }>('/api/v1/subscription/plans'),

  getSubscription: (token: string) =>
    request<SubscriptionStatus>('/api/v1/subscription/me', {}, token),

  getReminders: (token: string, status?: string) => {
    const params = status ? `?status=${status}` : '';
    return request<Reminder[]>(`/api/v1/memory/reminders${params}`, {}, token);
  },

  createReminder: (token: string, payload: {
    body: string;
    due_at: string;
    title?: string;
    rrule?: string;
    delivery?: Record<string, unknown>;
  }) =>
    request<Reminder>('/api/v1/memory/reminders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, token),

  cancelReminder: (token: string, reminderId: string) =>
    request<Reminder>(`/api/v1/memory/reminders/${reminderId}/cancel`, {
      method: 'PATCH',
    }, token),

  getLists: (token: string) =>
    request<MemoryList[]>('/api/v1/memory/lists', {}, token),

  createList: (token: string, name: string, description?: string) =>
    request<MemoryList>('/api/v1/memory/lists', {
      method: 'POST',
      body: JSON.stringify({ name, description }),
    }, token),

  addListItem: (token: string, listId: string, text: string) =>
    request<MemoryListItem>(`/api/v1/memory/lists/${listId}/items`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }, token),

  completeListItem: (token: string, listId: string, itemId: string) =>
    request<MemoryListItem>(`/api/v1/memory/lists/${listId}/items/${itemId}/complete`, {
      method: 'PATCH',
    }, token),

  getMemoryItems: (token: string) =>
    request<MemoryItem[]>('/api/v1/memory/items', {}, token),

  createMemoryItem: (token: string, payload: { item_type: string; title?: string; text?: string }) =>
    request<MemoryItem>('/api/v1/memory/items', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, token),

  deleteMemoryItem: (token: string, itemId: string) =>
    request(`/api/v1/memory/items/${itemId}`, { method: 'DELETE' }, token),

  getDailyBriefing: (token: string) =>
    request<Briefing>('/api/v1/memory/briefing/daily', {}, token),

  getWeeklyBriefing: (token: string) =>
    request<Briefing>('/api/v1/memory/briefing/weekly', {}, token),

  getMonthlyBriefing: (token: string) =>
    request<Briefing>('/api/v1/memory/briefing/monthly', {}, token),

  sendMessage: (token: string, message: string) =>
    request<ChatResponse>(
      '/api/v1/nlu/process',
      {
        method: 'POST',
        body: JSON.stringify({ message }),
      },
      token,
    ),

  askAssistant: (token: string, message: string) =>
    request<AssistantReply>('/api/v1/assistant/turn', {
      method: 'POST',
      body: JSON.stringify({ message }),
    }, token),

  askAssistantVoice: (token: string, file: Blob, filename = 'voice.webm') => {
    const body = new FormData();
    body.append('file', file, filename);
    return fetch(`${API_URL}/api/v1/assistant/voice`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body,
    }).then(async (res) => {
      if (!res.ok) {
        let detail = res.statusText;
        try {
          const payload = await res.json();
          detail = payload.detail || detail;
        } catch {
          /* ignore */
        }
        throw new ApiError(String(detail), res.status);
      }
      return res.json() as Promise<AssistantReply>;
    });
  },

  getChatUpdates: (token: string, since?: string) => {
    const params = new URLSearchParams();
    if (since) params.set('since', since);
    const qs = params.toString();
    return request<ChatUpdatesResponse>(
      `/api/v1/nlu/chat-updates${qs ? `?${qs}` : ''}`,
      {},
      token,
    );
  },

  getGoogleCalendarStatus: (token: string) =>
    request<GoogleCalendarStatus>('/api/v1/integrations/google-calendar/status', {}, token),

  getGoogleCalendarConnectUrl: (token: string) =>
    request<{ authorization_url: string }>('/api/v1/integrations/google-calendar/connect', {}, token),

  updateGoogleCalendarSettings: (token: string, payload: { reminder_lead_minutes?: number }) =>
    request<GoogleCalendarStatus>('/api/v1/integrations/google-calendar/settings', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }, token),

  syncGoogleCalendar: (token: string) =>
    request<GoogleCalendarSyncResult>('/api/v1/integrations/google-calendar/sync', {
      method: 'POST',
    }, token),

  disconnectGoogleCalendar: (token: string) =>
    request<{ message: string }>('/api/v1/integrations/google-calendar/disconnect', {
      method: 'DELETE',
    }, token),

  getTradingStatus: (token: string) =>
    request<TradingStatus>('/api/v1/trading/status', {}, token),

  getTradingEquities: (token: string) =>
    request<TradingEquitiesResponse>('/api/v1/trading/equities', {}, token),

  addTradingEquity: (token: string, payload: TradingEquityCreatePayload) =>
    request<TradingEquity>('/api/v1/trading/equities', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, token),

  toggleTradingEquity: (token: string, symbol: string) =>
    request<TradingEquityToggleResponse>(`/api/v1/trading/equities/${encodeURIComponent(symbol)}/toggle`, {
      method: 'POST',
    }, token),

  removeTradingEquity: (token: string, symbol: string) =>
    request<{ message: string }>(`/api/v1/trading/equities/${encodeURIComponent(symbol)}`, {
      method: 'DELETE',
    }, token),

  startTradingBot: (token: string) =>
    request<{ message: string }>('/api/v1/trading/start', { method: 'POST' }, token),

  stopTradingBot: (token: string) =>
    request<{ message: string }>('/api/v1/trading/stop', { method: 'POST' }, token),

  tradingChat: (token: string, payload: { message: string }) =>
    request<TradingChatResponse>('/api/v1/trading/chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, token),

  getMarketBars: (
    token: string,
    symbol: string,
    opts?: { timeframe?: string; limit?: number; start?: string; end?: string },
  ) => {
    const params = new URLSearchParams();
    if (opts?.timeframe) params.set('timeframe', opts.timeframe);
    if (opts?.limit) params.set('limit', String(opts.limit));
    if (opts?.start) params.set('start', opts.start);
    if (opts?.end) params.set('end', opts.end);
    const qs = params.toString();
    return request<MarketBarsResponse>(
      `/api/v1/trading/market/bars/${encodeURIComponent(symbol)}${qs ? `?${qs}` : ''}`,
      {},
      token,
    );
  },

  exportMarketBarsUrl: (
    symbol: string,
    opts?: { format?: 'csv' | 'json'; timeframe?: string; limit?: number; start?: string; end?: string },
  ) => {
    const params = new URLSearchParams();
    params.set('format', opts?.format ?? 'csv');
    if (opts?.timeframe) params.set('timeframe', opts.timeframe);
    if (opts?.limit) params.set('limit', String(opts.limit));
    if (opts?.start) params.set('start', opts.start);
    if (opts?.end) params.set('end', opts.end);
    return `${API_URL}/api/v1/trading/market/bars/${encodeURIComponent(symbol)}/export?${params.toString()}`;
  },

  signOut: (token: string) =>
    request('/api/v1/auth/signout', { method: 'POST' }, token),

  getMarketingWorkspace: (token: string) =>
    request<MarketingWorkspace>('/api/v1/marketing/workspace', {}, token),

  getMarketingAnalytics: (token: string) =>
    request<{
      posts: {
        id: string;
        platform: string;
        status: string;
        url: string;
        views: number | null;
        likes: number | null;
        comments: number | null;
        shares: number | null;
        published_at: string;
        note: string;
      }[];
    }>('/api/v1/marketing/analytics', {}, token),

  clearMarketingAnalytics: (token: string, id: string) =>
    request<{
      posts: {
        id: string;
        platform: string;
        status: string;
        url: string;
        views: number | null;
        likes: number | null;
        comments: number | null;
        shares: number | null;
        published_at: string;
        note: string;
      }[];
    }>('/api/v1/marketing/analytics/clear', {
      method: 'POST',
      body: JSON.stringify({ id }),
    }, token),

  openPersonalAgent: (token: string) =>
    request<MarketingWorkspace>('/api/v1/marketing/agents/personal', { method: 'POST' }, token),

  activateMarketingAgent: (token: string, agentId: string) =>
    request<MarketingWorkspace>(`/api/v1/marketing/agents/${agentId}/activate`, { method: 'POST' }, token),

  connectZernio: (token: string, apiKey: string) =>
    request<MarketingWorkspace>('/api/v1/marketing/zernio', {
      method: 'POST',
      body: JSON.stringify({ api_key: apiKey }),
    }, token),

  disconnectZernio: (token: string, index: number) =>
    request<MarketingWorkspace>(`/api/v1/marketing/zernio/${index}`, { method: 'DELETE' }, token),

  updateMarketingBusiness: (token: string, payload: Partial<MarketingWorkspace['business']>) =>
    request<MarketingWorkspace>('/api/v1/marketing/business', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }, token),

  addMarketingPackage: (token: string, payload: Partial<MarketingPackage> & { name: string }) =>
    request<MarketingWorkspace>('/api/v1/marketing/catalog', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, token),

  updateMarketingPackage: (token: string, packageId: string, payload: Partial<MarketingPackage>) =>
    request<MarketingWorkspace>(`/api/v1/marketing/catalog/${packageId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }, token),

  runMarketingStrategy: (token: string, payload: { owner_note?: string; replace?: boolean } = {}) =>
    request<MarketingWorkspace>('/api/v1/marketing/strategy/run', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, token),

  addMarketingStrategy: (token: string, note: string) =>
    request<MarketingWorkspace>('/api/v1/marketing/strategy', {
      method: 'POST',
      body: JSON.stringify({ note }),
    }, token),

  updateMarketingStep: (token: string, ideaId: string, stepId: string, status: 'open' | 'done') =>
    request<MarketingWorkspace>(`/api/v1/marketing/ideas/${ideaId}/steps/${stepId}`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    }, token),

  uploadMarketingVideo: async (token: string, taskId: string, file: File) => {
    try {
      await upload<MarketingWorkspace>(`/api/v1/marketing/tasks/${taskId}/video`, file, token);
    } catch (err) {
      const workspace = await api.getMarketingWorkspace(token);
      const saved = workspace.tasks.some((task) => task.id === taskId && task.draft_video_url.startsWith('https://'));
      if (saved) return workspace;
      throw err;
    }
    return api.getMarketingWorkspace(token);
  },

  continueMarketingTask: (token: string, taskId: string) =>
    request<MarketingWorkspace>(`/api/v1/marketing/tasks/${taskId}/continue`, { method: 'POST' }, token),

  deleteMarketingStrategy: (token: string, ideaId: string) =>
    request<MarketingWorkspace>(`/api/v1/marketing/ideas/${ideaId}`, { method: 'DELETE' }, token),

  scoreMarketingStrategy: (token: string, ideaId: string, score: number, note = '') =>
    request<MarketingWorkspace>(`/api/v1/marketing/ideas/${ideaId}/score`, {
      method: 'POST',
      body: JSON.stringify({ score, note }),
    }, token),

  decideMarketingIdea: (token: string, ideaId: string, action: 'approve' | 'reject', note = '') =>
    request<MarketingWorkspace>(`/api/v1/marketing/ideas/${ideaId}/decision`, {
      method: 'POST',
      body: JSON.stringify({ action, note }),
    }, token),

  openMarketingTask: (token: string, ideaId: string, path: 'ai' | 'human' | 'remotion' | 'veo', assignee = '') =>
    request<MarketingWorkspace>(`/api/v1/marketing/ideas/${ideaId}/tasks`, {
      method: 'POST',
      body: JSON.stringify({ path, assignee }),
    }, token),

  submitMarketingVideo: (token: string, taskId: string, videoUrl: string, caption: string) =>
    request<MarketingWorkspace>(`/api/v1/marketing/tasks/${taskId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ video_url: videoUrl, caption }),
    }, token),

  reviewMarketingVersion: (
    token: string,
    versionId: string,
    action: 'approve' | 'revision' | 'reject',
    note = '',
    caption?: string,
  ) =>
    request<MarketingWorkspace>(`/api/v1/marketing/versions/${versionId}/review`, {
      method: 'POST',
      body: JSON.stringify({ action, note, caption }),
    }, token),

  publishMarketingVersion: (token: string, versionId: string) =>
    request<MarketingWorkspace>(`/api/v1/marketing/versions/${versionId}/publish`, {
      method: 'POST',
      body: JSON.stringify({ publish_now: true }),
    }, token),

  recordMarketingMetrics: (
    token: string,
    jobId: string,
    payload: Partial<NonNullable<MarketingJob['metrics']>>,
  ) =>
    request<MarketingWorkspace>(`/api/v1/marketing/jobs/${jobId}/metrics`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }, token),

  writeMarketingLesson: (token: string) =>
    request<MarketingWorkspace>('/api/v1/marketing/lessons', { method: 'POST' }, token),
};

export { ApiError };
