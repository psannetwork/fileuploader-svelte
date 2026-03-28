import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { userStore } from '$lib/server/store';

export const GET: RequestHandler = async () => {
  const count = userStore.getCount();
  return json({ exists: count > 0 });
};
