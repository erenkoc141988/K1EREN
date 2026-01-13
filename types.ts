
export enum PostType {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  POLL = 'POLL',
  TEXT = 'TEXT'
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface Post {
  id: string;
  type: PostType;
  title: string;
  content: string;
  mediaUrl?: string;
  pollOptions?: PollOption[];
  createdAt: number;
  author: string;
}

export interface User {
  phone: string;
  name: string;
  surname: string;
  profilePic?: string;
  debt: number;
  isAdmin: boolean;
  isVerified: boolean;
}

export type AppState = 'AUTH' | 'FEED' | 'ADMIN' | 'PROFILE' | 'MEMBERS';
