import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { userStore, sessionStore, siteSettingStore } from '$lib/server/store';
import { verifyPassword } from '$lib/server/auth';

export const load: PageServerLoad = async ({ locals }) => {
  // ログイン済みユーザーはダッシュボードへ
  if (locals.user) {
    throw redirect(302, '/dashboard');
  }
  return {};
};

export const actions = {
  default: async ({ request, cookies }) => {
    const formData = await request.formData();
    const username = formData.get('username') as string;
    const password = formData.get('password') as string;

    if (!username || !password) {
      return fail(400, { error: 'ユーザー名とパスワードを入力してください' });
    }

    const user = userStore.getByUsername(username);
    if (!user) {
      return fail(401, { error: 'ユーザー名またはパスワードが正しくありません' });
    }

    if (!user.is_active) {
      return fail(403, { error: 'このアカウントは無効化されています' });
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      return fail(401, { error: 'ユーザー名またはパスワードが正しくありません' });
    }

    const cfEnabled = siteSettingStore.get('cf_challenge_enabled');
    if (cfEnabled === 'true') {
      cookies.set('pending_user', String(user.id), {
        path: '/',
        maxAge: 300
      });
      throw redirect(303, '/challenge');
    }

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const sessionId = sessionStore.create(user.id, expiresAt);

    cookies.set('session', sessionId, {
      path: '/',
      expires: new Date(expiresAt),
      httpOnly: true,
      sameSite: 'lax'
    });

    throw redirect(303, '/dashboard');
  }
} satisfies Actions;
