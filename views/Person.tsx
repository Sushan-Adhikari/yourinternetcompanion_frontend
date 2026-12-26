import { ArrowLeft } from 'lucide-react';
import { PostList } from '../components/PostCard';
import { Loading } from '../components/Skeleton';
import { UserProfile } from '../components/UserProfile';
import { go, useData } from '../lib/app';
import { first } from '../lib/format';
import { api } from '../services/api';

export const Back = ({ to = 'Back' }: { to?: string }) => <button type="button" className="mb-5 flex items-center gap-2 text-sm font-semibold hover:underline" onClick={() => (history.length > 1 ? history.back() : go('home'))}><ArrowLeft size={18} />{to}</button>;
export const Person = ({ id }: { id: string }) => {
  const user = useData(() => api.users.getById(id), id, ['people']), posts = useData(() => api.posts.getByUser(id), id);
  return (
    <div className="page max-w-3xl">
      <Back />
      {!user.data ? <Loading error={user.error} retry={user.reload} rows={1} tall="h-72" /> : <>
        <section className="card p-6 sm:p-8"><UserProfile user={user.data} onChange={user.reload} onGone={() => go('home')} /></section>
        <h2 className="mb-4 mt-8 text-xl font-bold">Posts by {first(user.data.name)}</h2>
        {!posts.data ? <Loading error={posts.error} rows={2} /> : posts.data.length ? <PostList posts={posts.data} onChange={posts.setData} /> : <p className="muted">No posts yet.</p>}
      </>}
    </div>
  );
};
