import type { Me, Post, Story } from '../types';
import { request } from './client';

export interface NewPost { content: string; circle: string; image?: string; poll?: { question: string; options: string[] } }
export const postService = {
  getFeed: (page: number, sort: 'recent' | 'popular', only: 'all' | 'saved') => request<{ posts: Post[]; more: boolean }>('GET', `/posts/feed?page=${page}&sort=${sort}&only=${only}`),
  getById: (id: string) => request<Post>('GET', `/posts/${id}`),
  getByUser: (id: string) => request<Post[]>('GET', `/users/${id}/posts`),
  getByCircle: (name: string) => request<Post[]>('GET', `/circles/${encodeURIComponent(name)}/posts`),
  create: (p: NewPost) => request<Post>('POST', '/posts', p),
  remove: (id: string) => request('DELETE', `/posts/${id}`),
  like: (id: string) => request<Post>('POST', `/posts/${id}/like`),
  comment: (id: string, text: string) => request<Post>('POST', `/posts/${id}/comments`, { text }),
  removeComment: (id: string, comment: string) => request<Post>('DELETE', `/posts/${id}/comments/${comment}`),
  vote: (id: string, optionId: string) => request<Post>('POST', `/polls/${id}/vote`, { optionId }),
  save: (id: string) => request<Me>('POST', `/posts/${id}/save`),
  hide: (id: string) => request('POST', `/posts/${id}/hide`),
  boost: (id: string) => request<Me>('POST', `/posts/${id}/boost`),
  getStories: () => request<Story[]>('GET', '/stories'),
  addStory: (image: string) => request('POST', '/stories', { image }),
  seeStory: (id: string) => request('POST', `/stories/${id}/seen`),
  removeStory: (id: string) => request('DELETE', `/stories/${id}`),
};
