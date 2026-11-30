# Budget Belly

Budget Belly is a browser-based meal discovery and planning app focused on meals that fit a user's budget and food needs. Its interface includes meal discovery, favorites, a meal log, meal submission, filters, and supporting content.

## Run locally

The project is served as static files and has no frontend build step.

1. Clone this repository and open its root directory.
2. Start a static server, for example:
   ```bash
   npx live-server --entry-file=index.html
   ```
3. Open the local URL printed by the server.

The page loads Tailwind CSS and the Supabase JavaScript client from CDNs, so those features require an internet connection. The application code also connects to a Supabase project; review its access policies before using real or personal data.

## Main files

- `index.html` — app shell and navigation
- `src/scripts/app.js` — page interactions and data access
- `src/styles/main.css` — application styling
- `public/data/meals.json` — bundled meal data
- `public/images/` — logos and food imagery

## Current limitations

This repository includes a database backup and a committed `node_modules` directory. Treat the backup as potentially sensitive and do not distribute it without checking its contents and ownership. Dependency folders should be installed from package manifests rather than committed. The current UI depends on a configured Supabase project and its database policies; a local static server alone does not provide a backend.
