import { error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { fileStore } from '$lib/server/store';
import fs from 'fs';
import path from 'path';

export const GET: RequestHandler = async ({ params, locals }) => {
  const fileId = parseInt(params.id);
  const file = fileStore.getById(fileId);

  if (!file) {
    throw error(404, 'ファイルが見つかりません');
  }

  // 公開ファイルは誰でもダウンロード可能
  // unlisted はログインユーザーのみアクセス可能（URL を知っている人）
  if (file.visibility === 'private' || file.visibility === 'unlisted') {
    if (!locals.user || (file.user_id !== locals.user.id && locals.user.role !== 'admin')) {
      throw error(403, 'このファイルにアクセスする権限がありません');
    }
  }

  if (file.expires_at && new Date(file.expires_at) < new Date()) {
    throw error(404, 'ファイルの有効期限が切れています');
  }

  const filePath = path.join(process.cwd(), 'uploads', file.filename);

  if (!fs.existsSync(filePath)) {
    throw error(404, 'ファイルが見つかりません');
  }

  fileStore.incrementDownloadCount(fileId);

  const fileBuffer = fs.readFileSync(filePath);

  return new Response(fileBuffer, {
    headers: {
      'Content-Type': file.mime_type || 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${encodeURIComponent(file.original_name)}"`
    }
  });
};
