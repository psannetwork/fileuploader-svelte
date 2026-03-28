import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { fileStore } from '$lib/server/store';

export const GET: RequestHandler = async ({ locals }) => {
  if (locals.user?.role !== 'admin') {
    return json({ error: 'Unauthorized' }, { status: 403 });
  }
  
  const files = fileStore.getAll();
  return json(files);
};
