# NGO and donation demo

Use Node.js 22.12 or later. Run `npm ci`, then open two terminals:

- `npm run api` starts JSON Server on port 3000.
- `npm run dev` starts the React site. Open `/ngos`, choose an NGO, complete a demo donation, then open **My Donations** to edit or delete it.

`db.json` contains the starting records. The API makes an ignored `db.local.json` copy on first startup and keeps using that copy between local restarts. My Donations shows records created in the current browser. Use sample data. The mock API is public when hosted, and submitted contact details are kept out of the API payload.

## Render handoff

- Create a Node Web Service from the project. Use `npm ci` to build and `npm run api -- --host 0.0.0.0` to start. JSON Server reads Render's `PORT` variable.
- Set the frontend's `VITE_API_URL` to the Render API URL, with no `/api` suffix, and rebuild the frontend. Locally Vite forwards `/api` to port 3000.
- Free Render services reset file edits when they restart. With a paid disk mounted at `/var/data`, use `if [ ! -f /var/data/db.json ]; then cp db.json /var/data/db.json; fi && npm exec -- json-server /var/data/db.json --host 0.0.0.0` as the start command to keep edits on the disk.

## Tests

Run `npm test` from the project folder after installing the dependencies. To run just the form tests, use `npm test -- DonationFlow`.

Jest runs the tests. The dynamic import Babel plugin lets Jest load lazy pages. Use findByText to wait for text after navigation. React Testing Library renders the pages in jsdom and interacts with them. The helper in `test/renderPage.jsx` uses the app's routes, NGO provider and a fresh Redux store with submissions, auth and campaigns for each test. It replaces `fetch` with a mock, so these tests work without starting JSON Server and leave saved donations alone.

| File in `src/pages/__tests__` | What it checks |
| --- | --- |
| `donationFields.test.js` | Required fields and valid input |
| `Ngos.test.jsx` | API states, retry, search, filter, sort, dynamic routes and NGO selection |
| `DonationFlow.test.jsx` | Donor and volunteer validation, saving, retry and both Redux counters |
| `MyDonations.test.jsx` | Empty state, editing, cancellation, deletion and server failures |

For a live API check, use the two terminals above. Save a sample donation, refresh My Donations, edit the quantity and delete the sample.
