# Budget Belly

Budget Belly is a browser-based meal discovery and planning app for people who need affordable food options. It includes meal discovery, favorites, a meal log, community recipes and blogs, filters, and supporting content. Its bundled menu includes Nigerian and globally inspired recipes with local naira cost estimates.

## Run locally

The project is served as static files and has no frontend build step.

1. Clone this repository and open its root directory.
2. Start a static server, for example:
   ```bash
   npx live-server --entry-file=index.html
   ```
3. Open the local URL printed by the server.

The page loads Tailwind CSS and the Supabase JavaScript client from CDNs. Community recipes, blogs, and account services use the existing Supabase project when available; bundled recipes and browser-local preferences/favorites remain available if those services are offline. The account flow currently creates anonymous sessions; email registration and cross-device progress sync are not complete. No new Firebase project is needed for the current deployment. A self-hosted PostgreSQL/Prisma migration remains a future step.

Preference matches prioritize recipes with explicit preparation ideas (for example, keeping sauces separate or using unsalted beans). They are not medical filters or safety claims. Recipes and local-currency prices are starting points and can vary by market. A budget, ingredient list, or preference cannot establish that a meal is suitable for an ulcer, high blood pressure, diabetes, or another condition. Follow an individual plan from a qualified clinician or dietitian. See [NIDDK ulcer nutrition guidance](https://www.niddk.nih.gov/health-information/digestive-diseases/peptic-ulcers-stomach-ulcers/eating-diet-nutrition), [CDC diabetes meal planning](https://www.cdc.gov/diabetes/healthy-eating/diabetes-meal-planning.html), and the [NHLBI DASH eating plan](https://www.nhlbi.nih.gov/health/dash-eating-plan).

## Main files

- `index.html` — app shell and navigation
- `src/scripts/app.js` — page interactions and data access
- `src/scripts/meal-preferences.js` — cuisine and preparation preference matching
- `src/styles/main.css` — application styling
- `public/data/meals.json` — bundled meal data
- `public/images/` — logos and food imagery

## Current limitations

The local meal experience works without a backend, but community content still depends on Supabase and its database policies. Database backups are intentionally excluded from this repository. A backup was present in the public Git history, so treat its contents as exposed and review whether credentials or personal data need to be rotated or notified about. Removing the file from the current branch does not erase earlier Git history. Existing hosted Supabase data has not been exported or migrated by this repository change.
