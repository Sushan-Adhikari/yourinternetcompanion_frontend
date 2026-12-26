import { PostList } from '../components/PostCard';
import { Loading } from '../components/Skeleton';
import { go, useData } from '../lib/app';
import { api } from '../services/api';
import { Back } from './Person';

export const PostPage = ({ id }: { id: string }) => {
  const { data, error, reload, setData } = useData(() => api.posts.getById(id), id, ['feed']);
  return <div className="page max-w-2xl"><Back /><h1 className="sr-only">Post</h1>{data ? <PostList open posts={[data]} onChange={l => (l[0] ? setData(l[0]) : go('home'))} /> : <Loading error={error} retry={reload} rows={1} tall="h-56" />}</div>;
};
