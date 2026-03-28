import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  // 未ログインユーザーはログインページへ
  if (!locals.user) {
    throw redirect(302, '/login');
  }
  return { user: locals.user };
};
