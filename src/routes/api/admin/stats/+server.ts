import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { userStore, fileStore } from '$lib/server/store';

export const GET: RequestHandler = async ({ locals }) => {
  if (locals.user?.role !== 'admin') {
    return json({ error: 'Unauthorized' }, { status: 403 });
  }
  
  const users = userStore.getAll();
  const files = fileStore.getAll();
  
  const storage = files.reduce((sum, file) => sum + file.file_size, 0);
  
  return json({
    users: users.length,
    files: files.length,
    storage
  });
};
