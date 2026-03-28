import { error, redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { fileStore } from '$lib/server/store';

export const load: PageServerLoad = async ({ params, locals }) => {
  const fileId = parseInt(params.id);
  const file = fileStore.getById(fileId);

  if (!file) {
    throw error(404, 'ファイルが見つかりません');
  }

  // 公開ファイルは誰でも閲覧可能
  if (file.visibility === 'public') {
    // 有効期限チェック
    if (file.expires_at && new Date(file.expires_at) < new Date()) {
      throw error(403, 'このファイルは有効期限が切れています');
    }
    return { file };
  }

  // 未ログインユーザーは公開ファイル以外は閲覧不可
  if (!locals.user) {
    throw error(403, 'このファイルにアクセスする権限がありません');
  }

  // 管理者またはファイル所有者のみ閲覧可能
  if (file.visibility === 'private' && file.user_id !== locals.user.id && locals.user.role !== 'admin') {
    throw error(403, 'このファイルにアクセスする権限がありません');
  }

  // 有効期限チェック
  if (file.expires_at && new Date(file.expires_at) < new Date()) {
    throw error(403, 'このファイルは有効期限が切れています');
  }

  return { file };
};
