import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { siteSettingStore } from '$lib/server/store';

export const GET: RequestHandler = async ({ locals }) => {
  if (locals.user?.role !== 'admin') {
    return json({ error: 'Unauthorized' }, { status: 403 });
  }
  
  const settings = siteSettingStore.getAll();
  return json(settings);
};

export const POST: RequestHandler = async ({ locals, request }) => {
  if (locals.user?.role !== 'admin') {
    return json({ error: 'Unauthorized' }, { status: 403 });
  }
  
  const { key, value } = await request.json();
  const success = siteSettingStore.set(key, value);
  return json({ success });
};
