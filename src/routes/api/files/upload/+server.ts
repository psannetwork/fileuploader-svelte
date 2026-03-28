import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { fileStore, siteSettingStore } from '$lib/server/store';
import { generateSafeFilename } from '$lib/server/utils';
import fs from 'fs';
import path from 'path';

export const POST: RequestHandler = async ({ request, locals }) => {
  if (!locals.user) {
    return json({ error: 'Unauthorized' }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get('file') as File;
  const visibility = (formData.get('visibility') as string) || 'private';
  const expiryDays = formData.get('expiry_days') as string;

  if (!file) {
    return json({ error: 'ファイルが選択されていません' }, { status: 400 });
  }

  const maxFileSize = parseInt(siteSettingStore.get('max_file_size') || '10485760');
  if (file.size > maxFileSize) {
    return json({ error: `ファイルサイズが大きすぎます（最大：${maxFileSize / 1024 / 1024}MB）` }, { status: 400 });
  }

  const allowedExtensions = (siteSettingStore.get('allowed_extensions') || '').split(',');
  const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';
  if (allowedExtensions.length > 0 && !allowedExtensions.includes(fileExtension)) {
    return json({ error: 'このファイル形式は許可されていません' }, { status: 400 });
  }

  const uploadDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  // パストラバーサル防止：安全なファイル名を生成
  const uniqueFilename = generateSafeFilename(file.name);
  const filePath = path.join(uploadDir, uniqueFilename);

  const buffer = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(filePath, buffer);

  let expiresAt: string | null = null;
  const expiryValue = parseInt(expiryDays) || parseInt(siteSettingStore.get('default_file_expiry') || '30');
  const maxExpiry = parseInt(siteSettingStore.get('max_file_expiry') || '365');
  
  // 有効期限の上限チェック
  if (expiryValue > maxExpiry) {
    fs.unlinkSync(filePath);
    return json({ error: `有効期限は最大${maxExpiry}日です` }, { status: 400 });
  }
  
  if (expiryValue > 0) {
    expiresAt = new Date(Date.now() + expiryValue * 24 * 60 * 60 * 1000).toISOString();
  }

  const fileRecord = fileStore.create({
    user_id: locals.user.id,
    filename: uniqueFilename,
    original_name: file.name,
    file_path: filePath,
    file_size: file.size,
    mime_type: file.type,
    visibility: visibility as 'private' | 'public' | 'unlisted',
    expires_at: expiresAt
  });

  if (!fileRecord) {
    fs.unlinkSync(filePath);
    return json({ error: 'ファイルの保存に失敗しました' }, { status: 500 });
  }

  return json(fileRecord);
};
