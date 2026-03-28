import db from './database';
import type { User, FileRecord, SiteSetting, Session, CFChallenge } from '$lib/types';

export const userStore = {
  create(username: string, passwordHash: string, role: string = 'user'): User | null {
    try {
      const result = db.prepare(
        'INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)'
      ).run(username, passwordHash, role);
      return this.getById(result.lastInsertRowid as number);
    } catch {
      return null;
    }
  },

  getById(id: number): User | null {
    return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as User | null;
  },

  getByUsername(username: string): User | null {
    return db.prepare('SELECT * FROM users WHERE username = ?').get(username) as User | null;
  },

  getAll(): User[] {
    return db.prepare('SELECT * FROM users ORDER BY created_at DESC').all() as User[];
  },

  update(id: number, data: Partial<User>): boolean {
    const fields: string[] = [];
    const values: unknown[] = [];

    if (data.password_hash) {
      fields.push('password_hash = ?');
      values.push(data.password_hash);
    }
    if (data.role) {
      fields.push('role = ?');
      values.push(data.role);
    }
    if (data.is_active !== undefined) {
      fields.push('is_active = ?');
      values.push(data.is_active);
    }

    if (fields.length === 0) return false;

    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    const result = db.prepare(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`
    ).run(...values);
    return result.changes > 0;
  },

  delete(id: number): boolean {
    const result = db.prepare('DELETE FROM users WHERE id = ?').run(id);
    return result.changes > 0;
  },

  getCount(): number {
    const result = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
    return result.count;
  }
};

export const fileStore = {
  create(file: Omit<FileRecord, 'id' | 'created_at' | 'download_count'>): FileRecord | null {
    try {
      const result = db.prepare(
        `INSERT INTO files (user_id, filename, original_name, file_path, file_size, mime_type, visibility, expires_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(file.user_id, file.filename, file.original_name, file.file_path, file.file_size, file.mime_type, file.visibility, file.expires_at);
      return this.getById(result.lastInsertRowid as number);
    } catch {
      return null;
    }
  },

  getById(id: number): FileRecord | null {
    return db.prepare('SELECT * FROM files WHERE id = ?').get(id) as FileRecord | null;
  },

  getByUserId(userId: number): FileRecord[] {
    return db.prepare('SELECT * FROM files WHERE user_id = ? ORDER BY created_at DESC').all(userId) as FileRecord[];
  },

  getAll(): FileRecord[] {
    return db.prepare('SELECT * FROM files ORDER BY created_at DESC').all() as FileRecord[];
  },

  update(id: number, data: Partial<FileRecord>): boolean {
    const fields: string[] = [];
    const values: unknown[] = [];

    if (data.visibility) {
      fields.push('visibility = ?');
      values.push(data.visibility);
    }
    if (data.expires_at !== undefined) {
      fields.push('expires_at = ?');
      values.push(data.expires_at);
    }

    if (fields.length === 0) return false;

    values.push(id);

    const result = db.prepare(
      `UPDATE files SET ${fields.join(', ')} WHERE id = ?`
    ).run(...values);
    return result.changes > 0;
  },

  incrementDownloadCount(id: number): boolean {
    const result = db.prepare('UPDATE files SET download_count = download_count + 1 WHERE id = ?').run(id);
    return result.changes > 0;
  },

  delete(id: number): boolean {
    const result = db.prepare('DELETE FROM files WHERE id = ?').run(id);
    return result.changes > 0;
  },

  getPublicFiles(): FileRecord[] {
    return db.prepare(`
      SELECT * FROM files
      WHERE visibility = 'public'
      AND (expires_at IS NULL OR expires_at > datetime('now'))
      ORDER BY created_at DESC
    `).all() as FileRecord[];
  }
};

export const siteSettingStore = {
  get(key: string): string | null {
    const result = db.prepare('SELECT value FROM site_settings WHERE key = ?').get(key) as { value: string } | null;
    return result?.value ?? null;
  },

  set(key: string, value: string): boolean {
    try {
      const result = db.prepare(
        'INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)'
      ).run(key, value);
      return result.changes > 0;
    } catch {
      return false;
    }
  },

  getAll(): SiteSetting[] {
    return db.prepare('SELECT * FROM site_settings ORDER BY key').all() as SiteSetting[];
  }
};

export const sessionStore = {
  create(userId: number, expiresAt: string): string {
    const id = crypto.randomUUID();
    db.prepare(
      'INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)'
    ).run(id, userId, expiresAt);
    return id;
  },

  getById(id: string): Session | null {
    return db.prepare('SELECT * FROM sessions WHERE id = ?').get(id) as Session | null;
  },

  updateExpiresAt(id: string, expiresAt: string): boolean {
    const result = db.prepare(
      'UPDATE sessions SET expires_at = ? WHERE id = ?'
    ).run(expiresAt, id);
    return result.changes > 0;
  },

  delete(id: string): boolean {
    const result = db.prepare('DELETE FROM sessions WHERE id = ?').run(id);
    return result.changes > 0;
  },

  deleteByUserId(userId: number): boolean {
    const result = db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
    return result.changes > 0;
  },

  cleanup(): void {
    db.prepare("DELETE FROM sessions WHERE expires_at < datetime('now')").run();
  }
};

export const cfChallengeStore = {
  create(token: string, challenge: string, answer: string, expiresAt: string): boolean {
    try {
      db.prepare(
        'INSERT INTO cf_challenges (token, challenge, answer, expires_at) VALUES (?, ?, ?, ?)'
      ).run(token, challenge, answer, expiresAt);
      return true;
    } catch {
      return false;
    }
  },

  getByToken(token: string): CFChallenge | null {
    return db.prepare('SELECT * FROM cf_challenges WHERE token = ?').get(token) as CFChallenge | null;
  },

  delete(token: string): boolean {
    const result = db.prepare('DELETE FROM cf_challenges WHERE token = ?').run(token);
    return result.changes > 0;
  },

  cleanup(): void {
    db.prepare("DELETE FROM cf_challenges WHERE expires_at < datetime('now')").run();
  }
};
