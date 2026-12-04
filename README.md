# Budget Belly

Budget Belly helps people find affordable meals that fit their tastes, ingredients, cooking time, and food preferences. It includes globally inspired recipes, a personal meal journal, favorites, community recipes and stories, and links to independent food publishers. Costs are estimates and may vary by location and market.

Food preferences are suggestions, not medical filters or safety claims. A recipe, budget, or ingredient list cannot determine whether a meal is suitable for an ulcer, high blood pressure, diabetes, or another condition. Follow guidance from a qualified clinician or dietitian. The wellbeing guide links to [NIDDK ulcer nutrition guidance](https://www.niddk.nih.gov/health-information/digestive-diseases/peptic-ulcers-stomach-ulcers/eating-diet-nutrition), [CDC diabetes meal planning](https://www.cdc.gov/diabetes/healthy-eating/diabetes-meal-planning.html), and the [NHLBI DASH eating plan](https://www.nhlbi.nih.gov/health/dash-eating-plan).

## Run locally

The app is static HTML, CSS, and JavaScript; there is no frontend build step.

1. Clone the repository and open its root directory.
2. Start a static server, for example:

   ```bash
   npx live-server --entry-file=index.html
   ```

3. Open the local URL printed by the server.

The bundled meals, preferences, favorites, and journal remain available in the browser. Community recipes, stories, comments, and media still use the existing Supabase project. If that service is unavailable, the local meal planner and journal remain usable.

## Accounts and cross-device sync

The Budget-Belly Firebase web app is registered as `budget-belly`. Once the Firebase setup below is complete, users can create a verified email/password account. Preferences, favorites, temporary meal skips, and the meal journal sync to that account. The app keeps local copies and reports sync failures without deleting those copies.

Firebase web configuration is in [`src/scripts/firebase-config.js`](src/scripts/firebase-config.js). Firebase web API keys identify a web app and are expected to be visible in a browser; Firestore access is restricted by [`firestore.rules`](firestore.rules), which allows verified users to access only their own profile and journal documents. Never add service-account credentials or private server keys to this static site.

Before accounts and sync work on GitHub Pages:

1. In Firebase Authentication, enable **Email/Password** sign-in and add `elorapeter.github.io` under **Authorized domains**. Add `localhost` if you test locally.
2. Open the [Cloud Firestore API page for Budget Belly](https://console.cloud.google.com/apis/library/firestore.googleapis.com?project=budget-belly) and enable the API.
3. Create the default Cloud Firestore database in `europe-west1`. Keep deletion protection enabled.
4. From this repository root, deploy the owner-only database rules:

   ```bash
   firebase deploy --only firestore:rules --project budget-belly
   ```

5. Test account creation, email verification, sign-in, password reset, and syncing on a second browser/device.

If Firebase is not set up yet, account actions show an error and the local copy remains available. The meal journal is personal information: entries are not medical records, and users should avoid notes they do not want stored in their browser or cloud account.

## Data migration status

Private account data now targets Firebase. Existing Supabase community features have not yet been migrated; they still rely on the current Supabase project, which may be paused. Existing Supabase accounts and community records are not automatically transferred to Firebase. Do not delete or replace the old project until its data has been reviewed and a migration plan is confirmed.

A database backup was present in the public Git history. Treat its contents as exposed and rotate any credentials it contained. Removing a file from the latest branch does not erase earlier history. Database backup files are excluded from the current repository.

## Main files

- `index.html` — app shell, account forms, and navigation
- `src/scripts/app.js` — app interactions, Firebase account sync, and community access
- `src/scripts/firebase-config.js` — public Firebase web-app configuration
- `src/scripts/profile-sync.js` — merge rules for preferences and favorites
- `src/scripts/meal-journal.js` — local meal journal validation and operations
- `src/scripts/meal-journal-sync.js` — cross-device journal merge and deletion handling
- `firestore.rules` — owner-only access for private profile and journal data
- `public/data/meals.json` — bundled recipe data
- `public/images/` — branding and food imagery

## Checks

```bash
npm test
```
