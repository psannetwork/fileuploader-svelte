import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { userStore } from '$lib/server/store';
import { hashPassword } from '$lib/server/auth';

export const load: PageServerLoad = async () => {
  const count = userStore.getCount();
  if (count > 0) {
    throw redirect(302, '/login');
  }
  return {};
};

export const actions: Actions = {
  default: async ({ request }) => {
    const data = await request.formData();
    const username = data.get('username') as string;
    const password = data.get('password') as string;
    const confirmPassword = data.get('confirm_password') as string;

    if (!username || !password || !confirmPassword) {
      return fail(400, { error: 'すべてのフィールドを入力してください' });
    }

    if (password !== confirmPassword) {
      return fail(400, { error: 'パスワードが一致しません' });
    }

    if (username.length < 3 || username.length > 50) {
      return fail(400, { error: 'ユーザー名は 3 文字以上 50 文字以下で入力してください' });
    }

    if (password.length < 6) {
      return fail(400, { error: 'パスワードは 6 文字以上で入力してください' });
    }

    const existingUser = userStore.getByUsername(username);
    if (existingUser) {
      return fail(400, { error: 'このユーザー名は既に使用されています' });
    }

    const passwordHash = await hashPassword(password);
    const user = userStore.create(username, passwordHash, 'admin');

    if (!user) {
      return fail(500, { error: 'アカウントの作成に失敗しました' });
    }

    throw redirect(302, '/login');
  }
};
