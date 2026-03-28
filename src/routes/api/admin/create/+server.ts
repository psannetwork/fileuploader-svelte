import { json, redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { userStore } from '$lib/server/store';
import { hashPassword } from '$lib/server/auth';
import db from '$lib/server/database';

export const POST: RequestHandler = async ({ request }) => {
  const formData = await request.formData();
  const username = formData.get('username') as string;
  const password = formData.get('password') as string;
  const confirmPassword = formData.get('confirm_password') as string;

  if (!username || !password || !confirmPassword) {
    return json({ error: 'すべての項目を入力してください' }, { status: 400 });
  }

  if (password !== confirmPassword) {
    return json({ error: 'パスワードが一致しません' }, { status: 400 });
  }

  if (username.length < 3) {
    return json({ error: 'ユーザー名は 3 文字以上で入力してください' }, { status: 400 });
  }

  if (password.length < 6) {
    return json({ error: 'パスワードは 6 文字以上で入力してください' }, { status: 400 });
  }

  // 競合状態を防ぐため、トランザクション内でチェックと作成を行う
  try {
    const passwordHash = await hashPassword(password);
    
    const result = db.transaction(() => {
      // ユーザー数のチェック
      const countResult = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
      if (countResult.count > 0) {
        throw new Error('管理者アカウントは既に存在します');
      }

      // ユーザー名の重複チェック
      const existingUser = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
      if (existingUser) {
        throw new Error('ユーザー名が既に使用されています');
      }

      // ユーザー作成
      const userResult = db.prepare(
        'INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)'
      ).run(username, passwordHash, 'admin');

      return userResult.lastInsertRowid;
    })();

    if (result) {
      throw redirect(303, '/login');
    }
  } catch (e) {
    if (e instanceof Error) {
      if (e.message === '管理者アカウントは既に存在します' || e.message === 'ユーザー名が既に使用されています') {
        return json({ error: e.message }, { status: 400 });
      }
    }
    return json({ error: '管理者アカウントの作成に失敗しました' }, { status: 500 });
  }

  return json({ error: '予期せぬエラーが発生しました' }, { status: 500 });
};
