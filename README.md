# 🌌 Cosmos Vault — NASA APOD Explorer

A futuristic, single-page web application that brings NASA's **Astronomy Picture of the Day** (APOD) to your browser. Features a sleek space-themed UI with glassmorphism and neon accents, interactive date-based exploration, and seamless support for both images and videos.

## ✨ Features

- **Today's cosmic snapshot** — loads the latest APOD on page open
- **Time-travel picker** — pick any date to see what the universe looked like
- **Video support** — automatically renders YouTube/Vimeo iframes when media is a video
- **Loading & error states** — clear feedback for loading, failures, and rate limits

## 🛠 Setup

### 1. Get a NASA API Key

Sign up for a free, instant API key at [https://api.nasa.gov](https://api.nasa.gov).

### 2. Configure your environment

Create or edit `apps/.env` in the project root and add your key:

```
NASA_API_KEY=your_actual_key_here
```

The frontend expects this variable to be injected at build or serve time. When running locally with a simple static server, the app falls back to the public `DEMO_KEY`.

### 3. Open the app

Serve the `apps/web/` directory with any static file server, for example:

```bash
npx serve apps/web
```

Then open the URL shown in your terminal (usually `http://localhost:3000`).

## 🚦 Troubleshooting & Rate Limits

| Key Type     | Rate Limit              |
| ------------ | ----------------------- |
| Standard key | 1,000 requests / hour   |
| `DEMO_KEY`   | 30 requests / hour / IP |

### I'm getting a 429 error or seeing "Too Many Requests"

If you exceed NASA's rate limit the APOD API returns HTTP `429 Too Many Requests`. You'll see this message printed in the browser console.

**Quick workaround** — while waiting for the hourly reset:

1. Open `apps/.env`
2. Change your key to `NASA_API_KEY=DEMO_KEY`
3. Reload the page

`DEMO_KEY` is a public NASA key that allows 30 requests per hour per IP — enough for casual browsing.

### The app loads but no image appears

- Check the browser console (`Cmd+Option+I` on Mac / `F12` on Windows) for network errors
- Verify your key is correct in `apps/.env`
- Make sure the date you selected is valid (APOD archive starts 1995-06-16)

## 📡 Data Source

All imagery and descriptions are provided by NASA's [APOD API](https://api.nasa.gov).
