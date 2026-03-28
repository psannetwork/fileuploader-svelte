import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types';
import { cfChallengeStore, sessionStore, siteSettingStore, userStore } from '$lib/server/store';

export const actions = {
  default: async ({ request, cookies }) => {
    const pendingUserId = cookies.get('pending_user');
    const challengeToken = cookies.get('challenge_token');
    
    if (!pendingUserId || !challengeToken) {
      return fail(400, { error: 'セッションが見つかりません' });
    }
    
    const challenge = cfChallengeStore.getByToken(challengeToken);
    if (!challenge) {
      return fail(400, { error: 'チャレンジトークンが無効です' });
    }
    
    if (new Date(challenge.expires_at) < new Date()) {
      cfChallengeStore.delete(challengeToken);
      return fail(400, { error: 'チャレンジが期限切れです' });
    }
    
    const formData = await request.formData();
    const answer = formData.get('answer') as string;
    
    if (answer !== challenge.answer) {
      return fail(400, { error: '答えが正しくありません' });
    }
    
    cfChallengeStore.delete(challengeToken);
    cookies.delete('challenge_token', { path: '/' });
    
    const user = userStore.getById(parseInt(pendingUserId));
    if (!user || !user.is_active) {
      cookies.delete('pending_user', { path: '/' });
      return fail(400, { error: 'ユーザーが見つかりません' });
    }
    
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const sessionId = sessionStore.create(user.id, expiresAt);
    
    cookies.set('session', sessionId, {
      path: '/',
      expires: new Date(expiresAt),
      httpOnly: true,
      sameSite: 'lax'
    });
    cookies.delete('pending_user', { path: '/' });
    
    throw redirect(303, '/dashboard');
  }
} satisfies Actions;
