# Saif Training

Independent fitness PWA extracted from `saifeddinehfn/anki-app`.

Tracks nutrition, weights, strength workouts and running. Includes an Open Food Facts search and a bring-your-own-key Gemini bridge via a Cloudflare Worker.

## Local development

```sh
npm install
npm test
npm run dev
```

## Deploy

```sh
npm run deploy
```

Cloudflare Workers serves the static `public/` directory and `/api/training/*` endpoints. Configure the Cloudflare account before deployment. Gemini keys are supplied in-app per session; do not commit API keys.

## Important migration note

Existing app data is kept in browser localStorage under `saif-training-v1`, scoped to the **original website's origin**. A separate domain does not automatically transfer progress. Export a JSON backup from the original Saif Training settings, then import it on the new website before removing the original deployment.

The old Anki repository should only be cleaned after this standalone app has been deployed and verified.
