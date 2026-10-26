# Wren & Crumb

A website for a bakery café, with online cake orders and a staff portal for managing orders and the menu.

Wren & Crumb is a fictional bakery café on Fossgate in York. The street and postcode are real; the café, its story,
its team, phone numbers (Ofcom drama numbers), email address and social media accounts are made up.

![Scrolling through the Wren & Crumb home page](docs/screenshots/home-scroll.gif)

## Highlights

- **No overbooked kitchen.** Every cake order is checked on the server, one at a time, against the notice period,
  opening hours, the number of cakes per collection time and the number of cakes the kitchen takes per day.
- **The café runs its own menu.** Dishes, prices and photos are edited in the staff portal and stored in Google
  Sheets and Drive. Saving triggers a Netlify build hook (a link that rebuilds the site), so the website updates
  without a developer.
- **Type-safe frontend.** TypeScript in strict mode, and one API client that checks every server response with Zod
  before the UI uses it.
- **Tested in a real browser.** Playwright tests cover the pages, cake orders, the order rules, the staff portal and
  the menu editor against a local copy of the backend.

## Features

### Website

- A hero film that plays as you scroll: the camera walks through the gate and up to the shopfront at dusk.
- Calm motion throughout: sections and grids rise in as they scroll into view, photos drift with CSS scroll-driven
  animations, the hero text arrives on load, and dishes, cakes and photos respond to hover. Nothing is hidden without
  JavaScript, nothing above the fold waits for a script, and visitors who prefer reduced motion get a still page.
- "On the counter today": favourites chosen by staff, then every part of the menu in tabs, with prices.
- A full menu page with seven sections and sticky section tabs, and an "Our story" page with the team, how to get
  here and a map.
- Opening hours that know what time it is in York ("Open until 17:00", or when the café opens next).
- Accessible: everything works with the keyboard, the phone menu and dialogs close with Escape and keep keyboard
  focus in the right place, and visitors who prefer reduced motion get a still hero.

![The full menu](docs/screenshots/menu.jpg)

### Cake orders (customers)

- Customers choose one of six whole cakes and a size (6 or 8 inch), pick a collection day and time, and add a
  message to be piped on top.
- Only collection times that are still free are offered. Cakes need 48 hours' notice; times that are full or too
  soon are crossed out.
- An order is saved as **waiting** with a reference number. The customer gets an email saying it has arrived, and
  the café gets a notification with a link to the staff portal. Payment is taken when the cake is collected.
- Built-in spam protection: a hidden field that catches spam bots, an hourly limit and a duplicate-order check.

![The cake order form](docs/screenshots/order-form.jpg)

### Staff portal: orders (`/staff`)

- Staff sign in with their own username and password.
- **New orders:** orders from the website can be confirmed or declined, and the customer is emailed automatically.
- **Collections:** every order for the chosen day, by collection time. Staff mark a cake as ready (the customer is
  emailed that it can be collected), collected or not collected.
- **To bake:** the day's cakes added up by cake and size, for the kitchen.
- Staff add orders taken over the phone and edit any order.

![A cake order from the website to the staff portal, with the emails and the Google Sheet](docs/screenshots/order-flow.gif)

The staff portal is password-protected, so the recording shows it in use. To try it yourself, run the project
locally with the mock backend (see [Running locally](#running-locally) for the sign-in details).

### Staff portal: menu editor

- Lists every dish with its photo, price and section, with search and section filters.
- Staff can add a dish, edit its name, description and price, give it a label (Vegan, Gluten-free…), choose its
  place on the home page's Favourites, or hide it without deleting it.
- Dish photos are uploaded straight from the browser. Large images are made smaller before upload.
- Saving publishes the change: the website rebuilds itself with the new menu.

![Changing a price in the menu editor and seeing it on the website](docs/screenshots/menu-update.gif)

### On a phone

![The home page, the order form and the menu on a phone](docs/screenshots/mobile.jpg)

## Architecture

```
Next.js site (Netlify)  ──POST requests──►  Google Apps Script web app  ──►  Google Sheets (all data)
                                                                       └─►  Google Drive (dish photos)
                                                                       └─►  Gmail (order emails)
Staff saves the menu  ──►  Netlify build hook  ──►  site rebuilt with the latest menu
```

### Frontend

The website is built with Next.js and exported as static pages, so it loads fast and needs no server of its own. The
order form and the staff portal talk to the backend through one typed API client (`src/lib/api.ts`). It uses
TanStack Query for loading and saving data, and every response is validated with Zod before it reaches the UI.

The hero film is 120 still frames drawn to a canvas as the page scrolls (smaller frames are used on phones), so it
plays smoothly in both directions and never needs to buffer a video.

### Backend: Google Apps Script

The backend is a Google Apps Script web app (`google-apps-script/`) published at a single URL. The site sends it JSON
requests, and the script reads and writes the Google Sheet, stores photos in Google Drive and sends emails. All order
rules are enforced here, and changes are processed one at a time, so two customers can never take the last place on
the same day.

| Request                               | Used by       | What it does                                                    |
| ------------------------------------- | ------------- | --------------------------------------------------------------- |
| `config`                              | Order form    | Cakes and prices, sizes, opening hours, the earliest day        |
| `slots`                               | Order form    | Collection times for a day, each free, full or too soon         |
| `order`                               | Order form    | Saves an order and emails the customer and the café             |
| `login`                               | Staff portal  | Checks the password and returns a signed token (valid 12 hours) |
| `day`                                 | Staff portal  | A day's orders, new orders and the day's totals                 |
| `setStatus`, `create`, `update`       | Staff portal  | Confirm, decline, ready, collected; add and edit orders         |
| `menuAdmin`, `menuSave`, `menuUpload` | Menu editor   | List, save and add photos to dishes                             |
| `menuPublish`                         | Menu editor   | Triggers a Netlify rebuild so the menu goes live                |
| `menu`, `menuPhoto`                   | Netlify build | Downloads the menu, the cakes and the photos into the site      |

Every staff request carries the signed token and is checked on the server. Request fields, responses and error
codes are documented in [docs/API.md](docs/API.md).

### Data: Google Sheets and Drive

The Google Sheet works as the database, so the café can also view and edit everything in a familiar spreadsheet.

| Tab      | Holds                                                                        |
| -------- | ---------------------------------------------------------------------------- |
| Orders   | Every cake order: customer, cake, size, price, message, collection, status   |
| Cakes    | The whole cakes that can be ordered, with a price for each size              |
| Hours    | Opening hours for each day of the week (collection times follow them)        |
| Settings | Café email, notice period, cakes per day and per collection time, emails     |
| Staff    | Staff accounts; passwords are stored as salted hashes, never as plain text   |
| Menu     | Dishes: name, description, price, section, position, photo, favourite, label |

Dish photos are stored in a Google Drive folder and copied into the site when it is built.

## Tech stack

| Area       | Technology                                                            |
| ---------- | --------------------------------------------------------------------- |
| Frontend   | Next.js 16 (App Router, static export), React 19, TypeScript (strict) |
| Styling    | Plain CSS with BEM class names and design tokens (custom properties)  |
| Data       | TanStack Query, native `fetch`                                        |
| Validation | Zod for every API response and form                                   |
| Backend    | Google Apps Script, Google Sheets, Google Drive, Gmail                |
| Hosting    | Netlify, deployed from GitHub, with a build hook for menu updates     |
| Testing    | Playwright end-to-end tests against a local copy of the backend       |
| Tooling    | ESLint, Prettier                                                      |

## Project structure

```
src/
  app/              routes: /, /menu, /about, /staff, 404, sitemap, robots
  components/       page sections (home) and the shared header and footer
  features/
    home/           hero film, opening hours, menu tabs
    order/          cake order form
    staff/          staff portal: sign-in, orders, order dialog, menu editor
    menu/           section tabs on the menu page
  lib/              API client with Zod schemas, café details, date helpers
  data/             menu and cakes, plus a saved copy used when no backend is connected
  styles/           design tokens and page styles
scripts/            build step that syncs the menu from the Sheet
google-apps-script/ backend (Code.gs, Menu.gs, MenuAdmin.gs) and a local test server
tests/e2e/          Playwright tests
public/             images, film frames, fonts
```

## Running locally

Requires Node.js 20.9 or newer.

```bash
npm install
npm run mock-api   # local backend on :8792 (sign-in: staff / local-test-pass)
npm run dev        # http://localhost:3000
```

Set `NEXT_PUBLIC_ORDER_API_URL` in `.env.local` (see `.env.example`). Left empty, online ordering is switched off:
the form still shows but asks customers to call, and the site uses a saved copy of the menu included in the repo.
Other scripts: `npm run build`, `npm run lint`, `npm run typecheck`.

## Testing

```bash
npx playwright install chromium   # once
npm run test:e2e
```

The tests start the mock backend, build the site against it and run in Chromium. Each test starts from fresh data.
They cover the public pages, a customer order (including the emails sent), full collection times and days, the
notice period, staff sign-in, confirming, declining, marking cakes ready and collected, phone orders, and the menu
editor: search and filters, price changes, hiding dishes, validation, photo upload, positions and favourites.

## Setting up the backend

1. Create a Google Sheet and open **Extensions → Apps Script**. Add the three files from `google-apps-script/`.
2. Run `setup` once, then `setupMenu`. They create the tabs with the cakes, opening hours and settings, a first
   staff account (its password is in the Staff tab), the starter menu and a Drive folder for dish photos.
3. Check the Settings tab: `cafeEmail` is where new orders are sent, and `portalUrl` is the address of the staff
   page.
4. Choose **Deploy → New deployment → Web app**, set **Execute as: Me** and **Who has access: Anyone**, then copy the
   web app URL.
5. Put the URL in `NEXT_PUBLIC_ORDER_API_URL`, both in `.env.local` and in the Netlify environment variables.
6. To let staff publish the menu, create a build hook in Netlify and add its URL to the Settings tab as
   `menuBuildHook`.

## License

The code is released under the [MIT License](LICENSE).

## Author

Built by **Victor Tar** · [LinkedIn](https://www.linkedin.com/in/viktor-tar/) ·
[GitHub](https://github.com/viktor-tar). Developed with AI-assisted tooling (Claude Code).
