# iPhone app (unsigned IPA) and PWA

This project is a **Python FastAPI server + a browser UI**, not a native iOS, React Native, or Flutter app. Video generation, TTS, subtitles, and ffmpeg all run on the server. The iPhone app is a Capacitor WebView wrapper around that UI.

## What already works on this machine

The server listens on port **8765**. Open `http://localhost:8765` in a browser to use it. The UI is mobile-friendly and can be installed as a **Home Screen web app (PWA)** once it is served over HTTPS.

## What the iPhone still needs

The unsigned `.ipa` only contains the UI. It **cannot** run Python or ffmpeg on the phone. You must host the backend somewhere the phone can reach (HTTPS is strongly recommended), then either:

1. Pass that URL as the `server_url` input when running the GitHub Actions workflow, so the app opens the hosted site directly, or
2. Leave `server_url` empty, then in the app go to **API Key** and save the **Server URL** plus your Agnes API key.

Get a free key at [https://platform.agnes-ai.com](https://platform.agnes-ai.com). Set it as `AGNES_API_KEY` on the server, or paste it in the app (it is stored on the server, not in the IPA).

The backend is a **single-user** app: anyone who can reach it can use your key and see your tasks. Do not put it on the public internet without protection (a tunnel with auth, a VPN, or basic auth).

## Build the unsigned IPA (you run this; nothing has been pushed)

This computer cannot build iOS apps (no Mac / Xcode). The workflow `.github/workflows/ios-unsigned-ipa.yml` is prepared locally but has **not** been pushed to GitHub.

1. Put this project in a GitHub repo you control (a fork or a new repo). Do not need write access to the original `uglylee/free-video-generator`.
2. On GitHub: **Actions → Build unsigned iOS IPA → Run workflow**.
3. Optionally fill `server_url` (for example `https://your-host.example.com`).
4. Download the `AgnesVideo-unsigned-ipa` artifact and sideload `AgnesVideo-unsigned.ipa` with your signer app.

The job runs `xcodebuild` with `CODE_SIGNING_ALLOWED=NO`, then zips `Payload/App.app` into the IPA.

## Hosting the backend (not deployed from here)

Any host that can run the included Docker image (or Python 3.10+ and ffmpeg) works. Examples: Render, Railway, Fly.io, Google Cloud Run, a small VPS, or a temporary HTTPS tunnel (Cloudflare Tunnel / ngrok) to this machine’s port 8765. You will need an account on the host — none was created here.

```bash
echo "AGNES_API_KEY=your-api-key" > .env
docker compose up -d --build
```

The container publishes port 8765. Use HTTPS in front of it for the iPhone app and for PWA “Add to Home Screen”.

## PWA (no IPA)

On iPhone Safari, open the hosted HTTPS site → Share → **Add to Home Screen**. The app has a web manifest, icons, and a service worker for that path.

## Capacitor later (signed App Store build)

The same Capacitor config (`capacitor.config.json`, `package.json`, `npm run prepare:www`, `npx cap add ios`, `npx cap sync`) is what you would use for a signed Xcode build or an App Store submission. You would still host the Python backend; Capacitor does not move video generation onto the phone.

## Host the backend on Render (free)

This repo includes a Render Blueprint (`render.yaml`) that defines a free Docker web service. The one-click deploy URL is:

[https://render.com/deploy?repo=https://github.com/ajwadyazdani/Video-generator-ios](https://render.com/deploy?repo=https://github.com/ajwadyazdani/Video-generator-ios)

That button works for this **public** GitHub repo. A private repo would require a logged-in Render account with access to the repo.

1. Open the deploy URL and create (or sign in to) a Render account.
2. After the first deploy, in the Render dashboard set **AGNES_API_KEY** (Render will not copy it from the Blueprint; `sync: false`).
3. Copy the generated **APP_ACCESS_TOKEN** and paste it into the app/UI **Access token** field, along with the service URL (for example `https://agnes-video-generator.onrender.com`) as **Server URL**.
4. Subsequent pushes to `main` auto-deploy (`autoDeployTrigger: commit`).

**Free-plan limits:** the instance has no persistent disk, so generated videos, uploads, and any API key saved only through the UI disappear when the service sleeps or is redeployed. Keep `AGNES_API_KEY` in the dashboard env vars. The free web service sleeps after about 15 minutes of inactivity; the first request after that can take a minute or two to wake the instance. Long video jobs may also hit the free plan's request or runtime limits.

The backend is still a single-user app. `APP_ACCESS_TOKEN` keeps strangers from using your Agnes key or seeing your tasks, but it is a shared secret, not a full login system. Do not post the token or the unprotected URL publicly.
