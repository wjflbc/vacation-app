import { useCallback, useState } from 'react';

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
const REDIRECT_URI = `${window.location.origin}${window.location.pathname}#/oauth/callback`;
const SCOPE = 'https://www.googleapis.com/auth/calendar.events';

const VERIFIER_KEY = 'vidnova_pkce_verifier';
const TOKEN_KEY = 'vidnova_google_token';

function base64UrlEncode(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let str = '';
  bytes.forEach((b) => (str += String.fromCharCode(b)));
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function generateVerifier(): string {
  const array = new Uint8Array(64);
  crypto.getRandomValues(array);
  return base64UrlEncode(array.buffer).slice(0, 128);
}

async function generateChallenge(verifier: string): Promise<string> {
  const data = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return base64UrlEncode(digest);
}

export function useGoogleCalendar() {
  const [error, setError] = useState<string | null>(null);
  const [isAuthorized, setIsAuthorized] = useState<boolean>(() => !!localStorage.getItem(TOKEN_KEY));

  const authorize = useCallback(async () => {
    if (!CLIENT_ID) {
      setError('VITE_GOOGLE_CLIENT_ID не налаштовано.');
      return;
    }
    setError(null);

    const verifier = generateVerifier();
    sessionStorage.setItem(VERIFIER_KEY, verifier);
    const challenge = await generateChallenge(verifier);

    const params = new URLSearchParams({
      client_id: CLIENT_ID,
      redirect_uri: REDIRECT_URI,
      response_type: 'code',
      scope: SCOPE,
      code_challenge: challenge,
      code_challenge_method: 'S256',
      access_type: 'online',
      prompt: 'consent',
    });

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    const popup = window.open(authUrl, 'google-oauth', 'width=480,height=640');

    return new Promise<boolean>((resolve) => {
      const timer = window.setInterval(async () => {
        if (!popup || popup.closed) {
          window.clearInterval(timer);
          const token = localStorage.getItem(TOKEN_KEY);
          setIsAuthorized(!!token);
          resolve(!!token);
          return;
        }

        try {
          const popupUrl = popup.location.href;
          if (popupUrl.startsWith(REDIRECT_URI)) {
            window.clearInterval(timer);
            const url = new URL(popupUrl);
            const code = url.searchParams.get('code');
            popup.close();

            if (!code) {
              setError('Не вдалося отримати код авторизації.');
              resolve(false);
              return;
            }

            const ok = await exchangeCodeForToken(code);
            setIsAuthorized(ok);
            if (!ok) setError('Не вдалося обміняти код на токен.');
            resolve(ok);
          }
        } catch {
          // cross-origin while on accounts.google.com — ignore until redirect
        }
      }, 500);
    });
  }, []);

  async function exchangeCodeForToken(code: string): Promise<boolean> {
    const verifier = sessionStorage.getItem(VERIFIER_KEY);
    if (!verifier || !CLIENT_ID) return false;

    try {
      const res = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: CLIENT_ID,
          code,
          code_verifier: verifier,
          grant_type: 'authorization_code',
          redirect_uri: REDIRECT_URI,
        }),
      });

      if (!res.ok) return false;
      const data = await res.json();
      if (!data.access_token) return false;
      localStorage.setItem(TOKEN_KEY, data.access_token);
      return true;
    } catch {
      return false;
    }
  }

  const createEvent = useCallback(async (summary: string, startDate: string, endDate: string): Promise<boolean> => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setError('Немає авторизації Google.');
      return false;
    }

    // Google all-day events: end date is exclusive, so add one day
    const end = new Date(endDate + 'T00:00:00');
    end.setDate(end.getDate() + 1);
    const endExclusive = end.toISOString().slice(0, 10);

    try {
      const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          summary,
          start: { date: startDate },
          end: { date: endExclusive },
        }),
      });

      if (!res.ok) {
        setError('Не вдалося створити подію в Google Календарі.');
        return false;
      }
      return true;
    } catch {
      setError('Помилка мережі під час синхронізації з Google Календарем.');
      return false;
    }
  }, []);

  return { authorize, createEvent, isAuthorized, error };
}
