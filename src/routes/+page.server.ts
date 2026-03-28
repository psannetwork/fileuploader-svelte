import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ locals }) => {
  // ログイン済みユーザーはダッシュボードへ
  if (locals.user) {
    throw redirect(302, '/dashboard');
  }
  
  // 管理者アカウント未作成の場合は作成ページへ
  // このロジックは削除（常に公開ファイル一覧を表示）
  return {};
};
