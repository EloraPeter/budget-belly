# Budget Belly

Budget Belly is a browser-based meal discovery and planning app for people who need affordable food options. It includes meal discovery, favorites, a meal log, community recipes and blogs, filters, and supporting content. The current bundled menu is small and primarily Nigerian; broad international meal coverage is a planned improvement.

## Run locally

The project is served as static files and has no frontend build step.

1. Clone this repository and open its root directory.
2. Start a static server, for example:
   ```bash
   npx live-server --entry-file=index.html
   ```
3. Open the local URL printed by the server.

The page loads Tailwind CSS and the Supabase JavaScript client from CDNs, so community features require an internet connection and a configured Supabase project. The current backend still uses Supabase. Moving to Firebase Auth and Firestore is planned, but is not complete; no Firebase project is configured yet. Do not expect cross-device accounts or synchronization until that migration and deployment setup are complete.

Meal suggestions are preference matching only. A budget, ingredient list, or food preference cannot establish that a meal is suitable for an ulcer, high blood pressure, diabetes, or another condition. Follow an individual plan from a qualified clinician or dietitian. See [NIDDK ulcer nutrition guidance](https://www.niddk.nih.gov/health-information/digestive-diseases/peptic-ulcers-stomach-ulcers/eating-diet-nutrition), [CDC diabetes meal planning](https://www.cdc.gov/diabetes/healthy-eating/diabetes-meal-planning.html), and the [NHLBI DASH eating plan](https://www.nhlbi.nih.gov/health/dash-eating-plan).

## Main files

- `index.html` — app shell and navigation
- `src/scripts/app.js` — page interactions and data access
- `src/styles/main.css` — application styling
- `public/data/meals.json` — bundled meal data
- `public/images/` — logos and food imagery

## Current limitations

The UI depends on a configured Supabase project and its database policies; a local static server alone does not provide a backend. Database backups are intentionally excluded from this repository. A backup was present in the public Git history, so treat its contents as exposed and review whether credentials or personal data need to be rotated or notified about. Removing the file from the current branch does not erase earlier Git history. Existing hosted Supabase data has not been exported or migrated by this repository change.
