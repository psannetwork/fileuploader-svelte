import type { Handle } from '@sveltejs/kit';
import { sessionStore, userStore } from '$lib/server/store';
import type { AuthSession } from '$lib/types';

export const handle: Handle = async ({ event, resolve }) => {
  sessionStore.cleanup();

  const sessionId = event.cookies.get('session');

  if (sessionId) {
    const session = sessionStore.getById(sessionId);
    if (session && new Date(session.expires_at) > new Date()) {
      const user = userStore.getById(session.user_id);
      if (user && user.is_active) {
        event.locals.user = {
          id: user.id,
          username: user.username,
          role: user.role
        };
        // セッション延長（スライディングセッション）
        const newExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
        sessionStore.updateExpiresAt(sessionId, newExpiresAt);
        event.cookies.set('session', sessionId, {
          path: '/',
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 7 * 24 * 60 * 60
        });
      } else {
        sessionStore.delete(sessionId);
        event.cookies.delete('session', { path: '/' });
      }
    } else if (session) {
      sessionStore.delete(sessionId);
      event.cookies.delete('session', { path: '/' });
    }
  }

  // セキュリティヘッダーの追加
  const response = await resolve(event, {
    transformPageChunk: ({ html }) => {
      return html;
    }
  });

  // セキュリティヘッダーを設定
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Content-Security-Policy', "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-ancestors 'none';");

  return response;
};
