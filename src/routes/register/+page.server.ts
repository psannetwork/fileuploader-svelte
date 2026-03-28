import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { userStore, siteSettingStore } from '$lib/server/store';
import { hashPassword } from '$lib/server/auth';

export const load: PageServerLoad = async ({ locals }) => {
  // ログイン済みユーザーはダッシュボードへ
  if (locals.user) {
    throw redirect(302, '/dashboard');
  }
  return {};
};

export const actions = {
  default: async ({ request }) => {
    const allowRegistration = siteSettingStore.get('allow_registration');
    if (allowRegistration !== 'true') {
      return fail(403, { error: '現在、新規アカウントの作成は許可されていません' });
    }
    
    const formData = await request.formData();
    const username = formData.get('username') as string;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirm_password') as string;
    
    if (!username || !password || !confirmPassword) {
      return fail(400, { error: 'すべての項目を入力してください' });
    }
    
    if (password !== confirmPassword) {
      return fail(400, { error: 'パスワードが一致しません' });
    }
    
    if (username.length < 3) {
      return fail(400, { error: 'ユーザー名は 3 文字以上で入力してください' });
    }
    
    if (password.length < 6) {
      return fail(400, { error: 'パスワードは 6 文字以上で入力してください' });
    }
    
    const passwordHash = await hashPassword(password);
    const user = userStore.create(username, passwordHash, 'user');
    
    if (!user) {
      return fail(400, { error: 'そのユーザー名は既に使用されています' });
    }
    
    throw redirect(303, '/login');
  }
} satisfies Actions;
