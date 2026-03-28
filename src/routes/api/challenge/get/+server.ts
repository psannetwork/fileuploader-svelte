import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { cfChallengeStore, siteSettingStore } from '$lib/server/store';
import { generateChallenge, generateToken } from '$lib/server/auth';

export const GET: RequestHandler = async ({ cookies }) => {
  const pendingUserId = cookies.get('pending_user');
  if (!pendingUserId) {
    return json({ error: 'ログインが必要です' }, { status: 401 });
  }
  
  const token = generateToken();
  const { challenge, answer } = generateChallenge();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
  
  cfChallengeStore.create(token, challenge, answer, expiresAt);
  
  cookies.set('challenge_token', token, {
    path: '/',
    maxAge: 300,
    httpOnly: true
  });
  
  return json({ challenge, token });
};
