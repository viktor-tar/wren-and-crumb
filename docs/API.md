# API reference

The website talks to a Google Apps Script web app (`google-apps-script/`). This page describes every request it
accepts and what it answers. On the client, the same contract is defined as Zod schemas in
[`src/lib/api.ts`](../src/lib/api.ts), and every response is validated against them.

## Basics

- **One endpoint.** All requests go to the web app URL (`NEXT_PUBLIC_ORDER_API_URL`) as `POST`.
- **Body.** A JSON object sent as plain text, so the browser makes a simple request without a CORS preflight. The
  `action` field selects the operation.
- **Formats.** Dates are `YYYY-MM-DD`, times are `HH:MM` in the café's time zone (Europe/London), prices are text
  as shown (`£48`), and timestamps are milliseconds since 1970 (UTC).
- **Staff requests** must include the `token` returned by `login`. Tokens are HMAC-signed and expire after 12 hours.
  An invalid or expired token, or a staff member who has been deactivated, gets the `auth` error.

### Response envelope

Every answer has `ok`. On success the fields described below are added; on failure there is an `error` object with a
machine-readable `code` and a message that can be shown to the customer.

```json
{ "ok": true, "ref": "WC-DX3R", "status": "pending" }
```

```json
{
  "ok": false,
  "error": { "code": "slot_full", "message": "That time has just filled up. Please choose another." }
}
```

## Order rules

- **Notice:** a collection time must be at least `noticeHours` (48) after the order.
- **Collection times:** every hour on the half hour, from 30 minutes after opening to 30 minutes before closing.
- **Per time:** at most `cakesPerSlot` (2) cakes collected at the same time.
- **Per day:** at most `cakesPerDay` (12) cakes for one collection day.
- Orders that are waiting, confirmed, ready or collected count towards these limits; declined, cancelled and
  not-collected orders do not.
- Every order is checked again inside a script lock when it is saved, so two orders can never take the same place.

## Public requests

### `config`

Everything the order form needs.

**Request:** `{ "action": "config" }`

| Field           | Type   | Description                                                             |
| --------------- | ------ | ----------------------------------------------------------------------- |
| `name`          | string | Café name                                                               |
| `today`         | string | Today's date in York                                                    |
| `earliest`      | string | The first day with a free collection time                               |
| `noticeHours`   | number | Hours of notice an order needs                                          |
| `maxDaysAhead`  | number | How many days ahead cakes can be ordered                                |
| `messageLength` | number | Longest message that can be piped on a cake                             |
| `hours`         | array  | Seven entries, Sunday first: `{ closed, opens?, closes? }`              |
| `sizes`         | array  | `{ id, label, serves }`, for example `{ "id": "8", "label": "8 inch" }` |
| `cakes`         | array  | `{ name, description, photo, prices }`; `prices` maps size id to pounds |

### `slots`

Collection times for one day.

**Request:** `{ "action": "slots", "date": "2026-10-31" }`

| Field     | Type    | Description                                                             |
| --------- | ------- | ----------------------------------------------------------------------- |
| `date`    | string  | The requested day                                                       |
| `closed`  | boolean | `true` when the café is closed that day                                 |
| `dayFull` | boolean | `true` when the day already has `cakesPerDay` cakes                     |
| `slots`   | array   | `{ time, state }`, where `state` is `free`, `full` or `late` (too soon) |

**Errors:** `bad_date`

### `order`

Saves a cake order as `pending` and emails the customer and the café. The price comes from the Cakes tab, never from
the request.

| Field     | Type   | Required | Description                                       |
| --------- | ------ | -------- | ------------------------------------------------- |
| `cake`    | string | yes      | A cake name from `config`                         |
| `size`    | string | yes      | A size id that cake has a price for (`6` or `8`)  |
| `date`    | string | yes      | Collection day                                    |
| `time`    | string | yes      | One of the `free` times from `slots`              |
| `message` | string | no       | Piped on the cake, up to `messageLength`          |
| `name`    | string | yes      | At least 2 characters                             |
| `email`   | string | yes      | Where the confirmation goes                       |
| `phone`   | string | yes      | At least 7 digits                                 |
| `notes`   | string | no       | Allergies or anything else, up to 500 characters  |
| `website` | string | no       | Must be empty: a hidden field that only bots fill |

**Response:** `{ ref, status, date, time, cake, size, price, notified, emailed }`

**Errors:** `bad_cake`, `bad_size`, `bad_message`, `bad_date`, `bad_time`, `closed`, `too_soon`, `slot_full`,
`duplicate`, `bad_name`, `bad_email`, `bad_phone`, `slow_down`

### `menu` and `menuPhoto`

Used by the build (`scripts/sync-menu.mjs`). `menu` answers `{ categories, items, cakes, sizes }`; every item has
`{ row, name, description, price, category, menuOrder, photo, photoName, favourite, tag }`, where `photo` is
`{ id, name, type, size, updated }` or `null`. `menuPhoto` takes `{ id }` and answers the photo as base64
(`{ id, name, type, data }`), only for files inside the menu photos folder.

## Staff requests

### `login`

**Request:** `{ "action": "login", "username": "staff", "password": "…" }`

**Response:** `{ token, name, expires }`. After six failed attempts for a username, each further attempt waits three
seconds. A password typed into the Staff tab as plain text is replaced by its salted hash at the first sign-in.

**Errors:** `bad_login`

### `day`

**Request:** `{ "action": "day", "token": "…", "date": "2026-10-31" }` (no date: today)

| Field      | Type   | Description                                                                       |
| ---------- | ------ | --------------------------------------------------------------------------------- |
| `date`     | string | The day shown                                                                     |
| `today`    | string | Today in York                                                                     |
| `orders`   | array  | That day's orders, by collection time                                             |
| `requests` | array  | Every `pending` order from today on, any day                                      |
| `summary`  | object | Counts by status, `cakes` (orders that count) and `value` (their total in pounds) |
| `hours`    | object | `{ closed, opens?, closes? }` for that day                                        |
| `slots`    | array  | Collection times on that day                                                      |
| `cakes`    | array  | As in `config`, for the order dialog                                              |
| `sizes`    | array  | As in `config`                                                                    |
| `settings` | object | `{ cakesPerDay, cakesPerSlot, messageLength, name }`                              |

An order is `{ id, ref, created, date, time, cake, size, price, message, name, email, phone, notes, status, source,
updated, updatedBy }`. `source` is `web`, `phone` or `counter`.

### `setStatus`

**Request:** `{ "action": "setStatus", "token": "…", "id": "…", "status": "confirmed", "notify": true }`

| From        | Can move to                          |
| ----------- | ------------------------------------ |
| `pending`   | `confirmed`, `declined`, `cancelled` |
| `confirmed` | `ready`, `cancelled`, `pending`      |
| `ready`     | `collected`, `noshow`, `confirmed`   |
| `collected` | `ready`                              |
| `noshow`    | `ready`                              |
| `declined`  | `pending`                            |
| `cancelled` | `pending`                            |

The customer is emailed when an order is confirmed (from pending), ready (from confirmed), declined or cancelled,
unless `notify` is `false`. Bringing a declined or cancelled order back checks the day is not full.

**Errors:** `not_found`, `bad_move`, `day_full`

### `create` and `update`

Add an order taken by staff (saved as `confirmed`), or change an existing one (`id` required). Fields as in `order`,
plus `source` (`phone` or `counter`) and `notify` for `create`. Staff can go over the per-time limit, but the day
must be open and the time within opening hours. Phone and email are optional here.

**Errors:** `bad_date`, `bad_time`, `closed`, `bad_cake`, `bad_size`, `bad_message`, `bad_name`, `not_found`

### Menu editor: `menuAdmin`, `menuSave`, `menuUpload`, `menuPublish`

- `menuAdmin` answers `{ categories, tags, items, edited, published, canPublish }`, with hidden dishes included.
- `menuSave` saves a dish: `{ row?, was?, name, description, price, category, menuOrder, favourite, tag, active }`.
  `row` and `was` (the name the page last saw) identify an existing dish; a dish that changed in the sheet meanwhile
  gets the `changed` error. Positions in a section, and in Favourites, are numbered 1, 2, 3… again after each save.
- `menuUpload` stores a new photo: `{ row, was, type, data }` (base64, at most 4 MB, JPG, PNG, WebP or AVIF).
- `menuPublish` calls the Netlify build hook, at most once a minute. A call inside that minute answers
  `{ queued: true, retryIn }`, and the page sends it again after that many seconds.

**Errors:** `bad_name`, `bad_price`, `bad_category`, `bad_order`, `bad_favourite`, `duplicate`, `changed`,
`bad_type`, `bad_photo`, `too_big`, `no_hook`, `publish_failed`

## Errors any request can return

| Code          | Meaning                                                 |
| ------------- | ------------------------------------------------------- |
| `bad_request` | Unknown `action`                                        |
| `auth`        | Missing, invalid or expired token (staff requests only) |
| `not_ready`   | The sheet has not been set up yet: run `setup`          |
| `server`      | An unexpected error; details go to the Apps Script log  |
