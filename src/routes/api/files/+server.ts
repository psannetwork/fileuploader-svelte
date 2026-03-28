import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { fileStore, siteSettingStore } from '$lib/server/store';

export const GET: RequestHandler = async ({ locals }) => {
  if (!locals.user) {
    return json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  const files = fileStore.getByUserId(locals.user.id);
  return json(files);
};
