import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import './workflow.css';

type PostRow = {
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

export function Analytics() {
  const { token } = useAuth();
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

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

  const totals = posts.reduce(
    (sum, post) => ({
      views: sum.views + (post.views || 0),
      likes: sum.likes + (post.likes || 0),
      comments: sum.comments + (post.comments || 0),
    }),
    { views: 0, likes: 0, comments: 0 },
  );

  return (
    <div className="dash-page">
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
      <div className="analytics-totals">
        <span>{totals.views} views</span>
        <span>{totals.likes} likes</span>
        <span>{totals.comments} comments</span>
      </div>
      {!loading && !posts.length && <p className="dash-muted">Nothing has been posted from this flow yet.</p>}
      <div className="strategy-board">
        {posts.map((post, index) => (
          <article key={`${post.platform}-${post.published_at}-${index}`} className="strategy-card">
            <header>
              <strong>{post.platform}</strong>
              <span className="strategy-status">{post.status || 'posted'}</span>
            </header>
            <p>
              {post.views ?? '–'} views · {post.likes ?? '–'} likes · {post.comments ?? '–'} comments
              {post.shares != null ? ` · ${post.shares} shares` : ''}
            </p>
            {post.url && (
              <p>
                <a href={post.url}>{post.url}</a>
              </p>
            )}
            {post.note && <p className={post.status === 'failed' ? 'flow-inline-error' : 'dash-muted'}>{post.note}</p>}
          </article>
        ))}
      </div>
    </div>
  );
}
