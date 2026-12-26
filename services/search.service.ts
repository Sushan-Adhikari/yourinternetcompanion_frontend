import type { SearchResults } from '../types';
import { request } from './client';

export const searchService = { query: (q: string) => request<SearchResults>('GET', `/search?q=${encodeURIComponent(q)}`) };
