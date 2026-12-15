# RescueMeal

Restaurants may have surplus food while nearby community organisations need meals. RescueMeal is a student project that helps donors find NGOs, offer food and sign up to volunteer.

[Existing Vercel site](https://rescue-meal-eight.vercel.app) | [GitHub repository](https://github.com/devarora9875877-ux/RescueMeal) | [Viva guide](docs/viva.md)

The live site may differ from this branch. The Render service URL is pending.

## Features

- Explore campaigns, donors, volunteers and NGOs.
- Select an NGO and complete a donation or volunteer form.
- Register, sign in, edit a profile and sign out.
- Use the responsive menu and see the active page.
- Load pages on demand and show a fallback for unknown URLs.

Use fictional credentials only. The demo stores registered users and plaintext passwords in browser localStorage. The current session contains only a name and email. Anyone with browser access can modify this data. Real authentication requires a backend.

## Technology

React 19, JavaScript, CSS, React Router, Context API, Redux Toolkit, React Redux, React Icons, Vite and ESLint. NGO data comes from public/data/ngos.json in this checkout.

## Team contributions

Examples from the repository history

| Contributor | Work |
| --- | --- |
| Dev Arora | Active navigation and frontend integration |
| Gurveer | Nested layout, NGO selection, donation validation and submissions |
| Minalpreet Singh | Campaign state and campaign page |

## Run locally

Use Node.js 22.12 or later and npm. From the project folder run

~~~sh
npm ci
npm run dev
~~~

Open the local address printed by Vite. Try creating a sample account, refreshing the profile and signing out.

## Checks

~~~sh
npm run lint
npm run build
npm run preview
~~~

The build creates dist. Preview serves that build locally. Check the separate page files in dist/assets.

The tests in test/ use Jest and React Testing Library. This branch still needs the team's Jest dependencies, Babel and jsdom configuration, asset mocks including WebP, and npm test script. After integrating them run

~~~sh
npm test
npm test -- --runInBand
~~~

## Deployment

The frontend uses Vercel with build command npm run build and output directory dist. The rewrite in vercel.json serves index.html for direct visits so React Router can display the requested page.

The following steps depend on the team's JSON Server changes, including the api script and frontend API calls. Check docs/donation-demo.md when it arrives.

1. Create a Render Node web service using Node.js 22.12 or later. Build with `npm ci` and start with `npm run api -- --host 0.0.0.0`.
2. Set `VITE_API_URL` in Vercel to the Render service origin without an /api suffix. Vite embeds public environment values at build time. Keep secrets out of them.
3. Redeploy the frontend. Refresh /, /about, /contact, /campaigns, /donate, /donors, /volunteers, /ngos, /profile, /login and /signup. Check an unknown path too.
4. With sample data, read the collection, create a record, change one field and delete only that record. Verify GET, POST, PATCH and DELETE in the Network panel and confirm the final list.

Render's free filesystem may reset when the service restarts. Keep demo seed data available.
