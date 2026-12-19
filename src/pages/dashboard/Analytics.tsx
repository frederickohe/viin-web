import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import './workflow.css';

type PostRow = {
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
};

function linkLabel(url: string) {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname.length > 32 ? `${parsed.pathname.slice(0, 32)}…` : parsed.pathname;
    return `${parsed.host}${path}`;
  } catch {
    return url.length > 56 ? `${url.slice(0, 56)}…` : url;
  }
}

export function Analytics() {
  const { token } = useAuth();
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState('');

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const result = await api.getMarketingAnalytics(token);
      setPosts(result.posts);
      setError('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load analytics');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  async function clearPost(post: PostRow) {
    if (!token) return;
    const label = post.url ? linkLabel(post.url) : post.platform;
    if (!window.confirm(`Remove ${label} from analytics? The live post stays up.`)) return;
    setClearing(post.id);
    try {
      const result = await api.clearMarketingAnalytics(token, post.id);
      setPosts(result.posts);
      setError('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not clear that post');
    } finally {
      setClearing('');
    }
  }

  const totals = posts.reduce(
    (sum, post) => ({
      views: sum.views + (post.views || 0),
      likes: sum.likes + (post.likes || 0),
      comments: sum.comments + (post.comments || 0),
      shares: sum.shares + (post.shares || 0),
    }),
    { views: 0, likes: 0, comments: 0, shares: 0 },
  );
  const platforms = ['tiktok', 'youtube', 'instagram'].map((platform) => {
    const rows = posts.filter((post) => post.platform === platform);
    return {
      platform,
      count: rows.length,
      views: rows.reduce((sum, post) => sum + (post.views || 0), 0),
      failed: rows.filter((post) => post.status === 'failed').length,
    };
  });

  return (
    <div className="dash-page strategy-page">
      <header className="dash-header strategy-head">
        <div>
          <p className="flow-kicker">Analytics</p>
          <h1>How the posts are doing</h1>
          <p>Pulled from TikTok, YouTube, and Instagram after a video is out. YouTube can take a while to finish uploading.</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" disabled={loading} onClick={load}>
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </header>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="dash-stats">
        <div className="dash-stat-card">
          <span className="dash-stat-label">Views</span>
          <span className="dash-stat-value">{totals.views}</span>
        </div>
        <div className="dash-stat-card">
          <span className="dash-stat-label">Likes</span>
          <span className="dash-stat-value">{totals.likes}</span>
        </div>
        <div className="dash-stat-card">
          <span className="dash-stat-label">Comments</span>
          <span className="dash-stat-value">{totals.comments}</span>
        </div>
        <div className="dash-stat-card">
          <span className="dash-stat-label">Shares</span>
          <span className="dash-stat-value">{totals.shares}</span>
        </div>
      </div>
      <div className="dash-stats">
        {platforms.map((row) => (
          <div key={row.platform} className="dash-stat-card">
            <span className="dash-stat-label">{row.platform}</span>
            <span className="dash-stat-value dash-stat-value--sm">{row.views} views</span>
            <span className="dash-muted">
              {row.count} posts{row.failed ? ` · ${row.failed} failed` : ''}
            </span>
          </div>
        ))}
      </div>
      {!loading && !posts.length && <p className="dash-muted">Nothing has been posted from this flow yet.</p>}
      <div className="dash-grid">
        {posts.map((post, index) => (
          <article key={`${post.platform}-${post.published_at}-${index}`} className="strategy-card">
            <header>
              <strong>{post.platform}</strong>
              <span className="strategy-status">{post.status || 'posted'}</span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={clearing === post.id}
                onClick={() => clearPost(post)}
              >
                {clearing === post.id ? 'Clearing…' : 'Clear'}
              </button>
            </header>
            <div className="analytics-metrics">
              <div>
                <strong>{post.views ?? '–'}</strong>
                <span>Views</span>
              </div>
              <div>
                <strong>{post.likes ?? '–'}</strong>
                <span>Likes</span>
              </div>
              <div>
                <strong>{post.comments ?? '–'}</strong>
                <span>Comments</span>
              </div>
              <div>
                <strong>{post.shares ?? '–'}</strong>
                <span>Shares</span>
              </div>
            </div>
            {post.url && (
              <p className="analytics-link">
                <a href={post.url}>{linkLabel(post.url)}</a>
              </p>
            )}
            {post.note && <p className={post.status === 'failed' ? 'flow-inline-error' : 'dash-muted'}>{post.note}</p>}
          </article>
        ))}
      </div>
    </div>
  );
}
