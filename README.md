# ScamShield AI

ScamShield checks a suspicious SMS, WhatsApp message, or screenshot before someone clicks, pays, or shares a code.

Pasted text and screenshots are sent to a server-side Gemini call. The API key never ships in the browser. The example card on the landing page is a local rule preview and is labeled as one.

## Gemini API key

1. Open [Google AI Studio](https://aistudio.google.com/apikey) and create an API key.
2. Copy `.env.example` to `.env` in this folder.
3. Set the key and, if you want, the model:

```bash
GEMINI_API_KEY=your-key
GEMINI_MODEL=gemini-3.8-flash
```

`GEMINI_MODEL` must be a Gemini model that accepts both text and images. The default is `gemini-3.8-flash`. Change it in `.env` when you want a different supported model. Do not prefix either name with `VITE_`.

The server reads these values from the environment. `.env` is ignored by git.

## Run it locally

```bash
npm install
npm run dev
```

The Vite dev server serves the app and `/api/analyze`. Open the printed local URL.

- `GET /api/analyze` reports whether a key is configured and which model name will be used. It does not return the key.
- `POST /api/analyze` accepts `{ "text": "..." }` or `{ "image": { "mimeType": "image/png", "data": "<base64>" } }`.

`npm run preview` uses the same API route after a production build.

## Deploy

The API lives in `api/analyze.js`, which is a Vercel-style serverless function. The same handler runs in local development.

On Vercel:

1. Import the repository and use the Vite defaults (`npm run build`, output `dist`).
2. Add `GEMINI_API_KEY` and `GEMINI_MODEL` in the project environment settings. They are server variables, not client variables.
3. Deploy.

Images are limited to PNG, JPG, and WEBP at 5 MB. Base64 makes the request larger than the file. Some hosts, including Vercel hobby, reject request bodies around 4.5 MB, so a screenshot near 5 MB can fail there even though the app accepts the file.

## What a result means

The score is a judgment from wording the model could quote. It is not a probability, and it is not proof that a message is fraudulent or safe. Evidence that does not appear in the submitted text, or in the text read from a screenshot, is discarded.
