import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { userStore } from '$lib/server/store';

export const PATCH: RequestHandler = async ({ locals, params, request }) => {
  if (locals.user?.role !== 'admin') {
    return json({ error: 'Unauthorized' }, { status: 403 });
  }
  
  const userId = parseInt(params.id);
  const data = await request.json();
  
  const success = userStore.update(userId, data);
  return json({ success });
};

export const DELETE: RequestHandler = async ({ locals, params }) => {
  if (locals.user?.role !== 'admin') {
    return json({ error: 'Unauthorized' }, { status: 403 });
  }
  
  const userId = parseInt(params.id);
  
  if (userId === locals.user.id) {
    return json({ error: '自分自身は削除できません' }, { status: 400 });
  }
  
  const success = userStore.delete(userId);
  return json({ success });
};
