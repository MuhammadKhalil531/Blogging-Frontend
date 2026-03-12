import { useNavigate } from 'react-router-dom';
import { getApiBase, loginWithApple } from '../api/client';

declare global {
  interface Window {
    AppleID?: {
      auth: {
        init: (config: { clientId: string; scope: string; redirectURI: string }) => void;
        signIn: () => Promise<{ authorization: { id_token: string } }>;
      };
    };
  }
}

export function SocialAuthButtons() {
  const navigate = useNavigate();
  const apiBase = getApiBase();
  const googleUrl = `${apiBase}/auth/google`;
  const appleClientId = import.meta.env.VITE_APPLE_CLIENT_ID;

  const handleAppleClick = async () => {
    if (!appleClientId) {
      alert('Apple Sign In is not configured. Set VITE_APPLE_CLIENT_ID in frontend .env');
      return;
    }
    try {
      if (typeof window.AppleID === 'undefined') {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js';
          script.onload = () => resolve();
          script.onerror = () => reject(new Error('Failed to load Apple SDK'));
          document.head.appendChild(script);
        });
      }
      if (typeof window.AppleID?.auth?.init === 'function') {
        window.AppleID.auth.init({
          clientId: appleClientId,
          scope: 'name email',
          redirectURI: `${window.location.origin}/auth/callback`,
        });
      }
      const res = await window.AppleID!.auth.signIn();
      const idToken = res?.authorization?.id_token;
      if (!idToken) {
        throw new Error('No id_token from Apple');
      }
      const data = await loginWithApple(idToken);
      const { useAuthStore } = await import('../store/authStore');
      useAuthStore.getState().setAuth(data.user, data.access_token);
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/dashboard', { replace: true });
    } catch (err) {
      console.error(err);
      alert('Apple Sign In failed. Try again or use email.');
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative my-4">
        <span className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-white/10" />
        </span>
        <span className="relative flex justify-center text-xs uppercase tracking-wider text-slate-500">
          Or continue with
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <a
          href={googleUrl}
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:border-white/20"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Google
        </a>
        <button
          type="button"
          onClick={handleAppleClick}
          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/10 hover:border-white/20"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
          </svg>
          Apple
        </button>
      </div>
    </div>
  );
}
