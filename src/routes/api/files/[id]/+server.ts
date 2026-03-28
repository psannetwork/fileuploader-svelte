import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { fileStore } from '$lib/server/store';
import fs from 'fs';
import path from 'path';

export const PATCH: RequestHandler = async ({ locals, params, request }) => {
  if (!locals.user) {
    return json({ error: 'Unauthorized' }, { status: 401 });
  }

  const fileId = parseInt(params.id);
  const file = fileStore.getById(fileId);

  if (!file) {
    return json({ error: 'File not found' }, { status: 404 });
  }

  if (file.user_id !== locals.user.id && locals.user.role !== 'admin') {
    return json({ error: 'Forbidden' }, { status: 403 });
  }

  const data = await request.json();
  const success = fileStore.update(fileId, data);

  return json({ success });
};

export const DELETE: RequestHandler = async ({ locals, params }) => {
  if (!locals.user) {
    return json({ error: 'Unauthorized' }, { status: 401 });
  }

  const fileId = parseInt(params.id);
  const file = fileStore.getById(fileId);

  if (!file) {
    return json({ error: 'File not found' }, { status: 404 });
  }

  if (file.user_id !== locals.user.id && locals.user.role !== 'admin') {
    return json({ error: 'Forbidden' }, { status: 403 });
  }

  const filePath = path.join(process.cwd(), 'uploads', file.filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }

  fileStore.delete(fileId);
  return json({ success: true });
};
