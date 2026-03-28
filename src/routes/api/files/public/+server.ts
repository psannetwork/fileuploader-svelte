import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { fileStore } from '$lib/server/store';

export const GET: RequestHandler = async () => {
  const files = fileStore.getPublicFiles();
  return json({ files });
};
