---
sessionId: session-261212-134533-w6yi
---

# Requirements

### Overview & Goals
Add a responsive public landing page at `/` to the TripMate React + TypeScript frontend. Visitors can understand the product and open login or signup forms in the hero without leaving the page; authenticated users are offered their dashboard.

### Scope
- In scope: the public landing page and carousel, synchronized theme rotation and matching decorative travel artwork on other frontend routes, and an in-place homepage login/signup overlay that reuses existing auth behavior.
- Out of scope: trip location sharing, unrelated changes to protected features, backend auth behavior, and auth flows outside the homepage overlay.

### Functional Requirements
- `/` renders the home page for logged-out and logged-in visitors without redirecting either group.
- Preserve existing `ProtectedRoute` behavior for protected trip/workspace, settings, notifications, and admin routes; logged-out visitors continue to be sent to `/login`. Leave the separate public invitation-acceptance route unchanged.
- On the logged-out homepage, Log in opens the sign-in form in the hero; Sign up and Get started open the signup form there. The forms can switch modes and close back to the hero without changing the existing auth logic or post-login redirect. Logged-in navigation and the primary call to action lead to `/trips`, the existing dashboard and post-login destination.
- The page includes a sticky brand navigation bar, responsive travel-themed hero with an accessible inline SVG illustration, product feature cards grounded in current app capabilities, original unattributed travel taglines, a second registration/dashboard CTA, and a footer with the current year.
- The hero is an accessible four-slide carousel with local inline SVG travel scenes, three-second autoplay, manual controls, touch swipes, pause-on-hover/focus, and reduced-motion support.
- The hero slide order starts with city breaks, followed by beach days; swap the headline and supporting copy between those two themes while keeping their illustrations and visual themes paired correctly.
- Give each hero slide its own tropical gradient, accent styling, colorful inline illustration, and gentle reduced-motion-aware visual transitions without changing copy, layout, or carousel behavior.
- Across non-home routes, rotate the shared tropical theme every three seconds and show a matching, decorative inline SVG travel scene; keep the homepage carousel as the theme source on `/` and disable timed changes for reduced-motion users.
- Use semantic landmarks, keyboard-accessible controls, visible focus, and descriptive accessible names; keep the layout responsive from mobile through desktop.

# Technical Design

### Current Implementation
- `frontend/src/App.tsx` maps `/` to the public `HomePage`; protected feature routes remain nested under `ProtectedRoute`.
- `frontend/src/auth/RouteGuards.tsx` uses `ProtectedRoute` and redirects unauthenticated visitors to `/login`; `PublicOnlyRoute` sends authenticated visitors from auth pages to `/trips`.
- `frontend/src/auth/useAuth.ts` exposes the `user` and `loading` values from `AuthProvider`. The loading state reflects validation of a stored session and should be respected when deciding which navigation actions to show.
- `frontend/src/components/AppLayout.tsx` uses `Compass` as the TripMate brand mark and demonstrates sticky navigation and mobile-menu conventions. `frontend/src/components/ui.tsx` provides `Button` and `Card` primitives.
- `frontend/src/tailwind.config.js` defines `brand` (`#2457d6`), `brand-dark`, `brand-soft`, `ink`, `canvas`, and the shared card shadow. `frontend/src/styles.css` defines Inter/system fonts and a visible focus outline. `frontend/src/features/auth/AuthPage.test.tsx` demonstrates Vitest + Testing Library patterns.
- `backend/src/main/java/com/tripmate/auth/security/SecurityConfig.java` keeps all unspecified routes authenticated without widening public matchers.
- `frontend/src/features/trips/TripWorkspace.tsx` uses internal tab state and conditionally mounts one section at a time; `apiClient` adds the bearer token. Vitest runs in jsdom with `src/test/setup.ts`.

### Proposed Changes
- Add a dedicated `HomePage` under `frontend/src/features/home/`, using small local components for the navbar, reusable hero carousel, feature cards, and footer where useful; use React Router `Link` elements for navigation and the existing auth context to select the logged-in or logged-out actions.
- Replace only the `/` redirect in `frontend/src/App.tsx` with the public home page. Leave auth routes, nested protected routes, route guards, and wildcard behavior unchanged.
- Reuse the `Compass` icon, `Card` component, and Tailwind theme tokens; style navigation links with the existing button treatment where links are required. Draw the beach/travel scene as decorative inline SVG, avoiding added image assets and network/license dependencies.
- Use compact mobile navigation with an accessible toggle (`aria-expanded` and a clear label), stack the hero illustration below copy on small screens, and use three or four cards to explain collaborative trip planning/itineraries, expense splitting/settlements, and invitations/documents.
- Use original taglines rather than attributing invented or unverified quotations. Keep the footer year dynamic.
- Implement the hero carousel from typed slide data with four inline SVG scenes, CSS cross-fade transitions, timer cleanup, accessible slide/control labels, and no autoplay or animation when reduced motion is requested.
- Present the existing login and signup forms in an accessible hero overlay with one `idle`/`login`/`signup` state, focus transfer and restoration, animated hero/nav transitions, reduced-motion support, and no changes to validation, API calls, or redirect behavior.
- Preserve existing protected trip navigation and authentication behavior while removing location-sharing-specific additions.
- Keep global theme cycling in the shared provider, avoid a second competing homepage timer, and render decorative per-theme SVG artwork behind non-home route content without affecting interaction or readability.

### File Structure
- Add `frontend/src/features/home/HomePage.tsx` for the landing page and its small local components.
- Add `frontend/src/features/home/HomePage.test.tsx` for auth-aware page links, mobile navigation, and semantic content.
- Add `frontend/src/features/home/HeroCarousel.tsx` for the reusable, typed carousel and `frontend/src/features/home/HeroCarousel.test.tsx` for autoplay, pause, controls, and reduced-motion behavior.
- Add `frontend/src/App.test.tsx` for the actual root route and protected-route behavior; modify `frontend/src/App.tsx` to register the page at `/`.
- Remove all location-sharing-only backend/frontend files and dependencies while retaining unrelated landing-page and authentication changes.

# Testing

### Validation Approach
- Use Vitest and Testing Library for the public home page and router behavior, following `frontend/src/features/auth/AuthPage.test.tsx` patterns.
- Run `npm run lint`, `npm run build`, and `npm test` from `frontend/`.
- If the local app can be launched, smoke-check the responsive page and public/protected route behavior; rebuild the frontend with `docker compose up --build -d` to include the UI.

### Key Scenarios
- Logged-out visitors see `/` without a redirect; Log in opens sign-in, while Sign up and Get started open signup in the hero. Closing or switching modes is keyboard accessible and does not change the route.
- Logged-in visitors can remain on `/` and see dashboard actions to `/trips`; auth-aware actions do not appear before session loading is resolved.
- A logged-out visitor requesting a protected route is redirected to `/login`; existing public invitation acceptance and auth routes retain current behavior.
- The mobile navigation can be opened and closed by keyboard-accessible controls, and page content retains semantic landmarks and accessible names.
- Carousel autoplay advances every three seconds, pauses on hover/focus, responds to dots/arrows/swipes, and stays static when reduced motion is enabled.
- On non-home routes the shared palette and decorative travel artwork rotate together every three seconds; reduced-motion users receive a stable theme and existing navigation/auth behavior remains unchanged.
- Verify the Share location trip tab, location API/hooks, and location backend package are absent; retain the homepage and existing protected-route behavior.

# Delivery Steps

### ✓ Step 1: Add the responsive public landing page
A standalone home page presents TripMate’s real capabilities with responsive, accessible navigation and content.
- Add `frontend/src/features/home/HomePage.tsx` (and colocated subcomponents if they improve clarity) with sticky branding, auth-aware navigation, a hero and inline travel SVG, feature cards, original taglines, lower CTA, and current-year footer.
- Reuse the `Compass` mark, shared `Card`, React Router links, and existing Tailwind theme; do not add dependencies or backend changes.
- Implement the mobile navigation and ensure the illustration stacks beneath the hero copy at narrow widths.

### ✓ Step 2: Make `/` public and preserve protected routing
The root route renders the landing page for all visitors while existing protected routes keep their current login redirect behavior.
- Update `frontend/src/App.tsx` to render `HomePage` at `/` instead of redirecting to `/trips`.
- Keep the existing auth routes, `ProtectedRoute`, and protected route tree unchanged; use `/trips` for authenticated dashboard actions.
- Add `frontend/src/App.test.tsx` route coverage for logged-out and logged-in root access and the unauthenticated protected-route redirect; leave the invitation acceptance route unchanged.

### ✓ Step 3: Validate landing-page behavior and frontend checks
The landing page passes frontend checks and its key navigation states are covered by tests.
- Add `frontend/src/features/home/HomePage.test.tsx` coverage for auth-aware links/CTA, semantic content, and mobile-menu interaction using the existing Testing Library/Vitest setup.
- Run `npm run lint`, `npm run build`, and `npm test` from `frontend/`, fixing any failures.
- If the local stack is available, smoke-check `/` and a protected route; rebuild the frontend with `docker compose up --build -d` to include the new UI.

### ✓ Step 4: Add the accessible hero slideshow
The public homepage hero becomes a responsive four-scene carousel while preserving its existing auth-aware CTA.
- Add a reusable `HeroCarousel` with typed beach, mountain, city, and countryside slide data and accessible inline SVG scenes.
- Support three-second looping autoplay, cross-fades, hover/focus pause, dot and arrow controls, touch swipes, and reduced-motion behavior with cleaned-up timers.
- Add focused tests for timed advance, pause, dot selection, reduced motion, and the unchanged logged-out/logged-in CTA destinations.
- Run frontend lint, build, and tests; rebuild the Docker stack as requested and smoke-check the public landing page if the stack is available.

### ✓ Step 5: Inspect location-sharing integration points
Map existing backend and frontend conventions before choosing exact component and service boundaries.
- Inspected trip membership checks and removal flows, authenticated principal access, validation/error responses, Redis configuration, OpenAPI conventions, and backend test patterns.
- Inspected trip tab/navigation and routing, existing API/query hooks, map-related dependencies, and frontend testing/mocking conventions.
- Recorded the integration points above; Leaflet packages must be added for the requested map.

### ✓ Step 6: Implement authenticated Redis location endpoints
Members can opt in, update, list, and stop sharing only within trips they belong to.
- Add PUT/DELETE `/api/trips/{tripId}/locations/me` and GET `/api/trips/{tripId}/locations`, deriving the user only from the authenticated principal and reusing existing membership checks.
- Validate coordinates; apply a per-user/per-trip five-second rate limit; store only the latest position with a five-minute TTL; avoid blocking Redis `KEYS` scans and coordinate logging.
- Delete a member's trip location when their membership is removed; document all endpoints in OpenAPI and preserve existing security public-route rules.
- Added service/controller tests for success, 403, 400, 429, delete, and trip-scoped active listing; the complete Maven suite passes.

### ✓ Step 7: Implement the responsive Share location frontend
Trip members can explicitly share their current position and see active sharers on an accessible map and list.
- Add the tab and route using current trip navigation patterns, plus API functions and focused hooks for geolocation sharing and trip position polling.
- Ask for permission only after opt-in; send updates every 20 seconds, stop sharing and call DELETE on manual opt-out, and poll every ten seconds only while the location tab is visible.
- Add an OpenStreetMap-backed Leaflet map with attribution, fit bounds, current-user highlighting, responsive text list, stale styling, friendly error/empty states, and HTTPS/privacy messaging.
- Added frontend tests for off-by-default sharing, permission denial, polling start/stop, empty state, map/list rendering, 20-second sending, unmount cleanup, and trip-tab navigation using fake timers and mocked geolocation.

### ✓ Step 8: Validate and rebuild the Docker stack
Backend and frontend checks pass, and the Docker images include the location-sharing implementation.
- Run `.\mvnw.cmd test` from `backend/`; run frontend lint, build, and all tests from `frontend/`, fixing failures.
- Smoke-check the Compose services and location UI/endpoints if a two-user browser setup is available; otherwise state the unverified manual two-user check explicitly.
- Rebuild using `docker compose up --build -d` from the repository root and report created/changed files and assumptions.

### ✓ Step 9: Keep sharing active for up to five minutes
Sharing stays active until its five-minute limit or the member manually stops it, without being stopped by a trip-tab switch or page visibility change.
- Keep the geolocation watch and five-minute session timer outside the conditionally mounted location section; do not send DELETE just because the user changes trip tabs or the page becomes hidden/unloads.
- Set a fixed five-minute Redis position TTL that updates cannot extend; clear any previous location at the start of a new explicit sharing session, preserve immediate deletion on manual stop and membership removal, and prevent client updates after the five-minute deadline.
- Tests cover five-minute auto-stop, manual stop, hidden-page behavior, tab switches, late geolocation callbacks, fixed/non-sliding Redis expiry, and capping legacy TTLs. Frontend lint/build/all 33 tests and 16 focused backend tests pass; the full Maven suite and manual two-user browser check were not rerun for this change. Browsers may throttle background timers, but Redis expiry enforces the sharing limit if the page closes.

### ✓ Step 10: Remove trip location sharing
Remove the location-sharing feature and its feature-specific integration changes while preserving the public homepage, carousel, authentication, and all unrelated trip functionality.
- Remove the Share location tab/section, frontend location API/hooks/tests, backend location package/tests, and Leaflet-only dependencies.
- Undo location-only changes to `TripService` and `SecurityConfig`; retain any unrelated existing changes in those files.
- Confirmed no Share location tab, frontend location API/hooks/components, backend location package, or Leaflet dependencies remain; preserved the homepage, carousel, authentication, and unrelated trip features.
- Frontend lint, build, and all 19 tests pass. Backend compilation succeeded and five tests passed; the application-context test failed because MySQL rejected the configured root password.

### ✓ Step 11: Tropicalize the homepage hero slider
Refresh only the four hero slides' visual presentation while preserving their text, layout, buttons, routing, and carousel logic.
- Add per-slide CSS theme variables for soft tropical gradients, readable accent/button colors, and illustration-card glow.
- Redraw the existing beach, mountain, night-city, and countryside SVG scenes with colorful tropical details and restrained motion that respects reduced-motion preferences.
- Style the badge, highlighted headline, CTA, arrows, and active dot from each slide's theme; add focused visual-theme coverage and run frontend lint, build, and tests.

### ✓ Step 12: Theme the closing homepage call to action
Restore the footer's original styling and apply the active hero slide's theme to the “Your great trip starts here” call to action without changing carousel behavior or routing.
- Share the current slide's theme colors with the closing call-to-action section using readable contrast and smooth theme transitions.
- Add focused coverage confirming the closing section follows the active slide theme and keeps its existing navigation destination.
- Restore the footer's original styling and run frontend lint, build, and tests; rebuild the frontend Docker service and smoke-check the homepage if available.

### ✓ Step 13: Apply the active hero theme across the application
Make the selected tropical hero palette follow users across homepage, authentication, dashboard, and trip pages without changing their functionality or navigation.
- Share active theme state above the router and preserve the selected theme when navigating between routes.
- Apply theme-aware colors and transitions to shared layouts and page surfaces while keeping contrast, focus visibility, and responsive behavior.
- Add tests confirming theme selection propagates across routes and existing auth/navigation behavior remains intact.

### ✓ Step 14: Verify application-wide theme behavior
Validate all frontend pages and the Docker-served application after the global theme integration.
- Run frontend lint, build, and tests; fix any issues introduced by the theme changes.
- Rebuild the frontend Docker service and smoke-check the site if available.

### ✓ Step 15: Rotate themed artwork throughout the app
Non-home routes rotate through the same tropical themes as the homepage, with matching local SVG artwork and reduced-motion support.
- Keep the homepage carousel as the only timer on `/`; rotate the shared theme every three seconds on other routes and clean up timers on route changes/unmount.
- Render one responsive, decorative inline SVG scene matching the current theme behind the non-home content, without obscuring controls or text.
- Add tests for timed theme rotation, matching artwork, and reduced-motion behavior; run frontend lint, build, and tests, then rebuild and smoke-check Docker if available.

### ✓ Step 16: Put city breaks first in the hero carousel
The hero carousel starts with the city slide, and the city and beach slides exchange their headline and supporting copy without swapping their scenes or theme styling.
- Update the typed carousel slide data to place the city slide first and exchange its text content with the beach slide.
- Keep each theme's illustration, colors, labels, controls, and carousel behavior associated with its intended destination; update focused tests to cover order and copy.
- Run focused carousel tests and the frontend lint/build/test checks.

### ✓ Step 17: Refresh the city-break illustration
Replace only the city slide's artwork with a night scene featuring a campfire and stars while preserving its existing city theme and carousel behavior.
- Update the city slide's local inline SVG and descriptive accessible name; keep its palette, copy, buttons, layout, and controls unchanged.
- Update focused illustration coverage and run the relevant frontend checks.

### ✓ Step 18: Restore the city-break night skyline
Remove the campfire artwork and restore the previous city-night illustration without changing its theme or carousel behavior.
- Restore the city slide's night-skyline artwork and accessible description, updating focused illustration coverage.
- Run focused carousel tests and frontend lint/build checks.

### ✓ Step 19: Make the homepage navbar transparent
Blend the homepage navbar into the hero section while preserving its existing logo, theme colors, and button styling.
- Remove the navbar's opaque white background without altering its contents or behavior.
- Add or update focused coverage and run relevant frontend checks.

### ✓ Step 20: Match City breaks navbar text to its yellow accent
In the first City breaks theme, style the TripMate wordmark and Log in link with the same yellow used by the logo mark.
- Update the relevant theme/navigation styling and regression coverage without changing other slide colors or navbar behavior.
- Run focused homepage tests and frontend lint.

### ✓ Step 21: Extend the homepage hero theme to the viewport
Ensure the active hero theme fills at least the visible screen and move the “A smoother way to go” feature kicker slightly lower.
- Give the hero section a viewport-height minimum without changing carousel content or behavior.
- Increase the features section’s top spacing slightly and verify the homepage layout with focused tests and frontend checks.

### ✓ Step 22: Blend themed illustrations into their backgrounds
Remove the square-card framing around themed travel illustrations so the artwork visually belongs to its matching background.
- Inspect the homepage hero illustration and shared non-home theme artwork to identify any opaque cards, borders, or box shadows.
- Update the relevant presentation and regression coverage without changing theme scenes, copy, layout, or carousel behavior.
- Run focused frontend tests, lint, and build.

### ✓ Step 23: Set the hero quote font
Change the font of each homepage hero slide’s quote-like headline to the Inter/system fallback stack while preserving its existing font size.
- Update the relevant hero headline styling and focused regression coverage without changing copy, layout, or carousel behavior.
- Run focused frontend tests and lint.

### ✓ Step 24: Shift hero copy left
Move the hero slide copy column approximately 100 px left on desktop across all themes without changing illustration placement or mobile layout.
- Apply a responsive left offset to the shared hero copy block, avoiding clipping at narrower desktop widths.
- Add focused coverage across the four slides and run the relevant frontend tests and lint.

### ✓ Step 25: Reposition carousel arrow and hide theme names
Move the carousel previous arrow to the left of the slide copy and remove theme-name labels from the hero slides.
- Update the carousel presentation and regression coverage without changing slide copy, illustration placement, or carousel behavior.
- Run focused carousel tests and frontend lint.

### * Step 26: Open authentication forms inside the homepage hero
Homepage login and signup appear in place over the hero, reusing current form behavior and preserving the carousel presentation and protected routing.
- Replace homepage auth navigation with a single `idle`/`login`/`signup` state: Log in opens sign-in; Sign up and Get started open signup; form links switch modes; close/back restores the hero.
- Reuse or extract the existing auth form logic so validation, API calls, and redirect-after-login remain unchanged; animate hero, form, and navbar actions with focus management and reduced-motion support.
- Add focused coverage for opening, mode switching, closing/focus restoration, form behavior, and unchanged hero carousel controls; run frontend lint, build, and all tests.