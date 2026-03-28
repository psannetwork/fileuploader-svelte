import { redirect } from '@sveltejs/kit';
import type { Actions } from './$types';
import { sessionStore } from '$lib/server/store';

export const actions = {
  default: ({ cookies, locals }) => {
    const sessionId = cookies.get('session');
    if (sessionId) {
      sessionStore.delete(sessionId);
      cookies.delete('session', { path: '/' });
    }
    
    throw redirect(303, '/login');
  }
} satisfies Actions;
