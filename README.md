# Budget Belly

Budget Belly is a browser-based meal discovery and planning app for people who need affordable food options. It includes meal discovery, favorites, a device-only meal journal, community recipes and stories, curated links to food blogs, and filters. The bundled menu combines West African meals with globally inspired options; naira costs are estimates that can vary by location and market.

## Run locally

The project is served as static files and has no frontend build step.

1. Clone this repository and open its root directory.
2. Start a static server, for example:
   ```bash
   npx live-server --entry-file=index.html
   ```
3. Open the local URL printed by the server.

The page loads Tailwind CSS and the Supabase JavaScript client from CDNs. Community recipes, blogs, and sign-in use the existing Supabase project when available; bundled recipes and browser-local preferences/favorites remain available if those services are offline. A visitor starts with an anonymous session. They can link an email to that session to keep its community identity, then request passwordless sign-in links on other devices. Preferences, favorites, and temporary meal skips sync to a private per-user profile after the database migration below is applied. No new Firebase project or scheduled job is needed. Supabase remains the current backend for community features; moving all of that data to a self-hosted Prisma/PostgreSQL API would be a separate migration.

Food preferences prioritize recipes with explicit preparation ideas (for example, keeping salty sauces separate or choosing unsalted beans). They are not medical filters or safety claims. Recipes and local-currency prices are starting points and can vary by market. A budget, ingredient list, or preference cannot establish that a meal is suitable for an ulcer, high blood pressure, diabetes, or another condition. Follow an individual plan from a qualified clinician or dietitian. The wellbeing guide links to [NIDDK ulcer nutrition guidance](https://www.niddk.nih.gov/health-information/digestive-diseases/peptic-ulcers-stomach-ulcers/eating-diet-nutrition), [CDC diabetes meal planning](https://www.cdc.gov/diabetes/healthy-eating/diabetes-meal-planning.html), and the [NHLBI DASH eating plan](https://www.nhlbi.nih.gov/health/dash-eating-plan).

The meal journal stores entries in this browser’s local storage and stays on this device. It is not encrypted by the app, is not included in cloud profile sync, and can be seen by anyone with access to the same browser profile. Avoid recording details you do not want stored on this device. Clearing browser data removes the entries.

The Blogs page links to independent recipe publishers rather than copying their recipes. Open each publisher’s page for its full ingredients and instructions; availability, adaptations, and prices may differ locally.

## Main files

- `index.html` — app shell and navigation
- `src/scripts/app.js` — page interactions and data access
- `src/scripts/meal-preferences.js` — cuisine and preparation preference matching
- `src/scripts/meal-journal.js` — private browser-local meal journal operations
- `src/scripts/food-blog-guides.js` — attributed links to independent food blogs
- `src/styles/main.css` — application styling
- `public/data/meals.json` — bundled meal data
- `public/images/` — logos and food imagery

## Enable accounts and cross-device sync

The account UI is optional. To enable it on the current Supabase project:

1. In Supabase Authentication, enable anonymous sign-ins, email sign-ins, and manual identity linking.
2. Add the GitHub Pages address and any local development address to the allowed redirect URLs. Keep the existing public project URL and anon key in the frontend; never put a service-role key in the repository.
3. Apply [`supabase/migrations/20261202000000_budget_belly_profile_sync.sql`](supabase/migrations/20261202000000_budget_belly_profile_sync.sql) to create the private profile table and owner-only policies.
4. Test linking a new email on the current browser. Verify the email, then open the sign-in link on a second device. Preferences and favorites merge with the cloud copy; the newest preference settings win.

Email confirmation behavior depends on the project’s Auth email configuration. Until the SQL migration and Auth settings are active, local preferences remain usable and the account UI reports sync errors without deleting the local copy.

## Current limitations

The local meal experience, journal, and curated food-blog links work without a backend, but community content and cloud accounts still depend on the existing Supabase project and its policies. Database backups are intentionally excluded from this repository. A backup was present in the public Git history, so treat its contents as exposed and review whether credentials or personal data need to be rotated or notified about. Removing the file from the current branch does not erase earlier Git history. Existing hosted Supabase data has not been exported or migrated by this repository change.
