import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { userStore } from '$lib/server/store';

export const GET: RequestHandler = async ({ locals }) => {
  if (locals.user?.role !== 'admin') {
    return json({ error: 'Unauthorized' }, { status: 403 });
  }
  
  const users = userStore.getAll();
  return json(users);
};
