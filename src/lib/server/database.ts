import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '../../data/app.db');

// ディレクトリが存在しない場合は作成
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

function initDatabase(): Database.Database {
  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      is_active BOOLEAN DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      mime_type TEXT NOT NULL,
      visibility TEXT DEFAULT 'private',
      expires_at DATETIME,
      download_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      description TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at DATETIME NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS cf_challenges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      token TEXT UNIQUE NOT NULL,
      challenge TEXT NOT NULL,
      answer TEXT NOT NULL,
      expires_at DATETIME NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_files_user_id ON files(user_id);
    CREATE INDEX IF NOT EXISTS idx_files_visibility ON files(visibility);
    CREATE INDEX IF NOT EXISTS idx_files_expires_at ON files(expires_at);
    CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);
  `);

  const defaultSettings = [
    ['allow_registration', 'true', '新規アカウント作成の許可'],
    ['cf_challenge_enabled', 'false', 'Cloudflare チャレンジの有効/無効'],
    ['cf_challenge_site_key', '', 'CF チャレンジ用サイトキー'],
    ['cf_challenge_secret_key', '', 'CF チャレンジ用シークレットキー'],
    ['max_file_size', '10485760', '最大ファイルサイズ (10MB)'],
    ['allowed_extensions', 'jpg,jpeg,png,gif,pdf,doc,docx,xls,xlsx,zip', '許可される拡張子'],
    ['default_file_expiry', '30', 'デフォルトファイル有効期限 (日)'],
    ['max_file_expiry', '365', 'ファイル有効期限の上限 (日)'],
    ['site_name', 'FileUploader', 'サイト名'],
    ['site_description', '誰でも使えるファイル置き場', 'サイト説明']
  ];

  const stmt = db.prepare(
    'INSERT OR IGNORE INTO site_settings (key, value, description) VALUES (?, ?, ?)'
  );
  for (const [key, value, description] of defaultSettings) {
    stmt.run(key, value, description);
  }

  // 古い cf_challenge_token を削除（新しいサイトキー・シークレットキーに移行）
  db.prepare("DELETE FROM site_settings WHERE key = 'cf_challenge_token'").run();

  return db;
}

// レイジー初期化
let _db: Database.Database | null = null;

function getDb(): Database.Database {
  if (!_db) {
    _db = initDatabase();
  }
  return _db;
}

export default getDb();
