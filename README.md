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
