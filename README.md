# Raah India

Raah India is an India travel planner built with React, TypeScript, Vite, and Leaflet. The [GitHub Pages demo](https://tejaskeerthi.github.io/yatra/) uses a built-in catalog of 257 attractions across 116 destinations spanning all 36 states and union territories, with credited Wikimedia Commons photographs.

## Run locally

Use Node.js 22 or later.

```sh
npm ci
npm run dev
```

Open the URL shown by Vite. Try **Jaipur**, **Goa**, or **Kochi**. Filter by destination and category, add attractions across searches, and reorder your stops in the trip panel. Raah India groups stops by destination and adds local food, hidden gems, activities, and accommodation search areas for three nightly budget targets. The interactive map links numbered pins in visit order. Each leg shows a straight-line distance and links to directions for route distance and travel time. Place details include visit timing, access notes, visitor help, and published entry fees where available. You can also add a custom stop using coordinates. PDF and share links include the destination guide. Hotel rates and availability are checked on the listing sites. Share links include the itinerary and open in another browser without an account.

```sh
npm exec tsc -- --noEmit
npm run build
npm run preview
```

## Configuration

- The public GitHub Pages workflow uses the catalog and builds without a Gemini key.
- To test Gemini in private local development, set `VITE_GEMINI_API_KEY` in `.env.local` and restart Vite. Vite exposes this variable to the browser. A public AI deployment needs a backend that keeps the key server-side.
- Image storage is optional. To enable it for a configured environment, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` and apply the repository's database and storage setup. Test access policies before exposing uploads publicly.

The workflow builds and type-checks pull requests and publishes pushes to `main` to the `gh-pages` branch.

## Traveler accounts and recommendations

Open **For you** to choose interests, a state or union territory, and travel pace. Recommendations rank catalog attractions by matching interests and pace, with a mix of destinations where possible. New travelers complete the preference quiz after signing in. Returning travelers see their recommendations immediately and can edit their saved preferences.

To enable accounts on a deployment:

1. Use a Supabase project with email/password authentication enabled. Run [the traveler profile migration](migrations/002_create_traveler_profiles.sql) in its SQL Editor. Row-level policies restrict profiles to their signed-in owner.
2. Set the Auth Site URL to the primary public app URL. Add the deployed account return URLs under Auth → URL Configuration → Redirect URLs. Use `https://yatra-66b.pages.dev/?view=profile` for Cloudflare, `https://tejaskeerthi.github.io/yatra/?view=profile` for GitHub Pages, and `http://localhost:3000/yatra/?view=profile` for local development as needed.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` at build time, or use the existing `VITE_SUPABASE_ANON_KEY` configuration. Use a publishable or legacy anon key only. When deploying a direct-upload Cloudflare ZIP, set these variables before building with `npm run build -- --base /`. For GitHub Pages, set them as repository Actions variables.
4. Configure an SMTP provider if you plan to send confirmation and password reset emails to public users. Test registration, confirmation, password reset, and profile persistence with two separate accounts.
