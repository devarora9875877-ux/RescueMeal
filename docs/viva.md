# RescueMeal viva guide

## Walk through a sign-in

1. In `src/pages/Signup.jsx`, React keeps each field in state. The input gets its displayed text from `value`. Typing runs `onChange` and updates that state. This is a controlled input.
2. `e.preventDefault()` stops the form from reloading the page. `noValidate` lets our JavaScript show consistent messages. Each failed check sets an error and returns early. `name.trim()` removes outer spaces. A name containing only spaces becomes empty.
3. `email.trim().toLowerCase()` turns Sam@Example.com into sam@example.com. The regular expression checks for text before @ and a domain with a dot. It cannot verify that a mailbox exists. `some` returns true if any saved account matches. Passwords are compared exactly with `password !== confirmPassword`. Only the length check ignores outer spaces.
4. `src/pages/Login.jsx` uses `find` to return the first matching account. The existing 700 ms delay simulates waiting for a server. `await` lets the browser display the loading state while waiting. The button and fields are disabled during that wait.
5. Redux holds the request status. `dispatch(loginStarted())` sends an action to the existing auth reducer. A reducer describes how state changes. `useSelector((state) => state.auth)` reads the result. Success takes the user home. Failure shows the error. A fresh visit resets old feedback.
6. `src/context/AuthContext.jsx` provides the signed-in person to the component tree. `login` copies only name and email. The function passed to `useState` reads saved data on first render. `useEffect` runs after rendering when currentUser changes. It saves the profile or removes it on logout. JSON.stringify converts an object to text and JSON.parse reads it back. This also removes passwords from older saved sessions.
7. `src/context/useAuth.js` contains the existing hook and context. The hook reads the nearest provider and reports a missing provider. Keeping the provider component in its own JSX file allows Fast Refresh to update it while developing.
8. `src/pages/profile.jsx` finds the saved account, checks other accounts for the requested email and changes only the name and email. Calling `login(account)` updates the greeting too. The password stays in the demo users list. Never use a real password.

**Why use both Context and Redux?** Context answers who is signed in. Redux answers how the login attempt is going. A refresh creates a new Redux store, while localStorage survives.

## Walk through a page change

- `src/components/Navbar/Navbar.jsx` starts with `useState(false)`. Clicking the menu runs `setMenuOpen(!menuOpen)`. The exclamation mark flips true and false. The open class controls visibility and aria-expanded tells assistive technology the same state. Selecting a link closes the menu. NavLink adds the active class to the matching page. The Home link uses end so only the root matches.
- `Navbar.css` switches to the menu at 1200px and below to leave room for the signed-in controls. Long greetings end with an ellipsis. `src/pages/Login.css` uses border-box so padding fits inside the declared width. A 290px card with 20px padding on both sides still occupies 290px. min-width zero lets flex items shrink.
- `src/layouts/MainLayout.jsx` reads the URL path using useLocation. A different `key={pathname}` gives Navbar a fresh closed state even when a footer link changes the page. Outlet displays the child route. `MainLayout.css` now removes the default body margin on every route, including a direct visit to Signup.
- `src/App.jsx` declares `lazy(() => import("./pages/Donate"))`. React calls the import when Donate is first rendered. Vite creates separate JavaScript files called chunks. Suspense displays Loading page... while the import finishes. The index route displays Home at /. Login and Signup stay outside the layout. The wildcard * handles unknown paths. The dynamic route /ngos/:id uses useParams in NgoDetails.jsx to read the ID. For /ngos/2 the ID is 2.
- `vercel.json` tells Vercel to serve index.html for an app URL such as /ngos. The address stays /ngos so React Router can match it. A refresh asks the server first, which explains why a page can work through a link but give a 404 on refresh before the rewrite is deployed.

## Explain the homepage

- `Hero.jsx` reads currentUser so the second button opens Login or My Profile. The font link moved out of `Hero.css` so a slow font host does not hold up the lazy stylesheet. The first large image loads immediately.
- `src/assets/images/hero-image.webp`, `impact-image.webp`, `Green-logo.webp` and `logo.webp` are smaller copies for the hero, impact section, navbar and footer. The original PNGs remain available. `Impact.jsx`, `Testimonials.jsx` and `Footer.jsx` use loading="lazy" to let the browser defer images until they approach the screen.
- `Footer.jsx` uses real platform links and native details/summary sections for demo notices. Clicking a summary opens its text without JavaScript. `Footer.css` styles those controls.
- `Features.jsx`, `HowItWorks.jsx`, `Impact.jsx`, `Testimonials.jsx`, `Footer.jsx` and `Signup.jsx` dropped unused default React imports. Vite's JSX setup handles the conversion. Hooks still need named imports.

## Explain the tests and deployment

- `test/renderPage.jsx` wraps a page in the same providers used by the app. Each call creates a fresh store with auth, campaigns and submissions. MemoryRouter keeps a test URL in memory.
- `test/navigation.test.jsx` clicks links with fireEvent and checks the active page and menu state. within limits a search to one section so the two Login links are easy to distinguish. findBy waits for lazy pages to appear.
- `test/auth.test.jsx` clears storage before each case. For example, the wrong-password test submits a saved email with a different password, checks loading and then expects error. Unmounting and rendering again simulates a new app session with the same storage. jsdom simulates HTML in Jest. Real browser checks cover CSS widths.
- `README.md` covers setup, checks and deployment. Babel translates JSX for Jest. Vite builds the site. src/api.js reads `import.meta.env.VITE_API_URL` for the Render origin. GET reads records, POST creates one, PATCH changes selected fields and DELETE removes one. Vite forwards local /api requests to JSON Server on port 3000.
