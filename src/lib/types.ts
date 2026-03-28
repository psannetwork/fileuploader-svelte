export interface User {
  id: number;
  username: string;
  password_hash: string;
  role: 'admin' | 'user';
  created_at: string;
  updated_at: string;
  is_active: number;
}

export interface FileRecord {
  id: number;
  user_id: number;
  filename: string;
  original_name: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  visibility: 'private' | 'public' | 'unlisted';
  expires_at: string | null;
  download_count: number;
  created_at: string;
}

export interface SiteSetting {
  key: string;
  value: string;
  description: string;
  updated_at: string;
}

export interface Session {
  id: string;
  user_id: number;
  expires_at: string;
  created_at: string;
}

export interface CFChallenge {
  id: number;
  token: string;
  challenge: string;
  answer: string;
  expires_at: string;
  created_at: string;
}

export interface AuthSession {
  id: string;
  user: User;
  expires_at: string;
}
