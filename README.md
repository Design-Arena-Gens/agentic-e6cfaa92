# Mystery & Crime YouTube Automation

`mystery-crime-uploader/` is a Next.js + Node automation suite that validates cinematic long-form
videos, generates high CTR metadata, and publishes to YouTube with scheduling, playlist assignment,
and compliance logging.

## Getting Started

```bash
cd mystery-crime-uploader
npm install
cp .env.example .env.local # populate with your OAuth credentials and playlist id
npm run dev
```

Open http://localhost:3000 to access the automation console.

## Environment Variables

| Key | Purpose |
| --- | --- |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | OAuth 2.0 credentials for the YouTube Data API |
| `YOUTUBE_REFRESH_TOKEN` | Long-lived refresh token with `youtube.upload` scope |
| `GOOGLE_REDIRECT_URI` | OAuth redirect URL, defaults to the OAuth playground |
| `DEFAULT_PLAYLIST_ID` | Playlist to receive each public upload |
| `CHANNEL_TIMEZONE` | Timezone for scheduling heuristics (default `Asia/Kolkata`) |
| `UPLOAD_MAX_RETRIES` | Maximum upload retries (default `3`) |

## Capabilities

- Enforces 5–10 minute duration, Full HD 16:9 masters, and clean audio using ffprobe.
- Validates cinematic thumbnails (1280×720, < 2MB, JPG/PNG).
- Auto-generates dual-language aware titles, descriptions, tags, hashtags, and crime disclaimers.
- Schedules uploads using prime-time heuristics or fixed slots, sets visibility, and attaches playlists.
- Uploads via YouTube Data API v3 with thumbnail + playlist sync, health logging, and retry logic.
- Persists an audit trail in `data/upload-log.json` and surfaces it in the dashboard.

## Useful Scripts

- `npm run dev` – start the dashboard + API locally.
- `npm run build` – create a production build.
- `npm start` – run the production server.
- `npm run lint` – lint the codebase.

## Deployment

`npm run build` must succeed before deploying. The project is Vercel-ready; set the env vars inside
the Vercel project and run:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-e6cfaa92
```

After the deployment completes, verify:

```bash
curl https://agentic-e6cfaa92.vercel.app
```

## Notes

- Requires ffmpeg/ffprobe availability (provided via `ffprobe-static`).
- OAuth scopes: `https://www.googleapis.com/auth/youtube.upload`, `youtube.force-ssl`.
- All temporary uploads are stored in `.uploads/` and cleaned after each workflow.
