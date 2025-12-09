
import { Post, Story, Comment } from '../types';
import { MOCK_POSTS, MOCK_STORIES } from '../constants';
import { storageService } from './storage';

const SIMULATED_DELAY = 600;
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const postService = {
  getFeed: async (page: number = 1): Promise<Post[]> => {
    await delay(SIMULATED_DELAY);
    // Spring Boot Endpoint: GET /api/v1/posts/feed?page=${page}
    return MOCK_POSTS;
  },

  getStories: async (): Promise<Story[]> => {
    await delay(SIMULATED_DELAY);
    // Spring Boot Endpoint: GET /api/v1/stories
    return MOCK_STORIES;
  },

  getByUser: async (userId: string): Promise<Post[]> => {
      await delay(SIMULATED_DELAY);
      // Spring Boot Endpoint: GET /api/v1/users/${userId}/posts
      return MOCK_POSTS.filter(p => p.author.id === userId);
  },

  getByCircle: async (circleName: string): Promise<Post[]> => {
      await delay(SIMULATED_DELAY);
      // Spring Boot Endpoint: GET /api/v1/circles/${circleName}/posts
      return MOCK_POSTS.filter(p => p.circle === circleName || circleName === 'General');
  },

  create: async (postData: Partial<Post>): Promise<Post> => {
    await delay(SIMULATED_DELAY);
    // Spring Boot Endpoint: POST /api/v1/posts
    return {
      ...postData,
      id: Date.now().toString(),
      likes: 0,
      comments: 0,
      commentsList: [],
      time: 'Just now',
      author: storageService.getUser(),
      isPromoted: false
    } as Post;
  },

  like: async (postId: string) => {
    // Spring Boot Endpoint: POST /api/v1/posts/${postId}/like
    console.log(`Liked post ${postId}`);
  },

  comment: async (postId: string, text: string): Promise<Comment> => {
      await delay(400);
      // Spring Boot Endpoint: POST /api/v1/posts/${postId}/comments
      const currentUser = storageService.getUser();
      return {
          id: Date.now().toString(),
          authorId: currentUser.id,
          authorName: currentUser.name,
          authorAvatar: currentUser.avatar,
          text: text,
          time: 'Just now'
      };
  },

  vote: async (pollId: string, optionId: string): Promise<boolean> => {
      await delay(300);
      // Spring Boot Endpoint: POST /api/v1/polls/${pollId}/vote
      // Body: { optionId }
      return true;
  }
};
