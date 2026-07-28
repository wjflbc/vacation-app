# Відновлення (Vidnova) — Vacation Planning App

## Setup

```bash
npm install
npm run dev
```

App state is persisted to `localStorage` under the key `vidnova_state`.

## Google Calendar integration

The app uses an OAuth2 PKCE flow (no backend) to create an event for a saved plan in the user's primary Google Calendar.

### 1. Configure environment variable

Copy `.env.example` to `.env` and set your client ID:

```
VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
```

### 2. Google Cloud Console setup

1. Go to https://console.cloud.google.com/ and create (or select) a project.
2. Enable the **Google Calendar API** (APIs & Services → Library).
3. Go to **APIs & Services → Credentials** → **Create Credentials → OAuth client ID**.
4. Application type: **Web application**.
5. Add an **Authorized redirect URI**:
   - For local dev: `http://localhost:5173/#/oauth/callback`
   - For your deployed URL: `https://your-domain.com/#/oauth/callback`
6. Copy the generated **Client ID** into `VITE_GOOGLE_CLIENT_ID`.
7. Configure the **OAuth consent screen** with the `https://www.googleapis.com/auth/calendar.events` scope.

### How it works

- Clicking "Додати в Google Календар" opens a popup to Google's consent screen using a PKCE code challenge.
- After consent, Google redirects the popup to `/#/oauth/callback?code=...`.
- The app exchanges the code for an access token via `https://oauth2.googleapis.com/token`.
- It then creates an all-day event spanning the plan's start and end dates via the Calendar REST API.

If `VITE_GOOGLE_CLIENT_ID` is not set, or the flow fails, an inline error is shown — the plan can still be saved without Google sync via the "Зберегти" button.
