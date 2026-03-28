import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { fileStore } from '$lib/server/store';
import fs from 'fs';
import path from 'path';

export const DELETE: RequestHandler = async ({ locals, params }) => {
  if (locals.user?.role !== 'admin') {
    return json({ error: 'Unauthorized' }, { status: 403 });
  }
  
  const fileId = parseInt(params.id);
  const file = fileStore.getById(fileId);
  
  if (!file) {
    return json({ error: 'File not found' }, { status: 404 });
  }
  
  const filePath = path.join(process.cwd(), 'uploads', file.filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
  
  fileStore.delete(fileId);
  return json({ success: true });
};
