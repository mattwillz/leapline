# LeapLine

An original, installable nightlife web app (PWA) — line-skip passes, cover, and
event tickets for local bars. Scoped as a demo to three Newark, DE venues near
the University of Delaware. Hosted free on **GitHub Pages**.

> **LeapLine is its own brand.** It is not affiliated with any existing nightlife
> app and uses none of their names, logos, or UI. Rename it to whatever you want
> in one place (see below).

---

## What's inside

| File | Purpose |
|------|---------|
| `index.html` | App shell (top bar, screens, tab bar) |
| `styles.css` | All styling (dark theme) |
| `data.js` | **Edit this** — brand name, venues, passes, friends |
| `app.js` | Screen rendering, buy flow, pass storage |
| `manifest.webmanifest` | Makes it installable (name, icons, colors) |
| `service-worker.js` | Offline caching so it opens without signal |
| `icons/` | Home-screen icons (192, 512, maskable, apple-touch) |

Passes are stored on the device with `localStorage` for the prototype.

---

## Rename / rebrand

Open `data.js` and change:

```js
window.BRAND = { name: "LeapLine", tagline: "Skip the rope." };
```

Then swap the files in `icons/` for your own (keep the same filenames), and
update `name` / `short_name` in `manifest.webmanifest`.

---

## Deploy on GitHub Pages

1. Create a new repo on GitHub, e.g. `leapline` (public).
2. Upload every file here, keeping the folder structure (`icons/` stays a
   folder). You can drag-and-drop the whole set in the repo's **Add file →
   Upload files** screen.
3. Go to **Settings → Pages**.
4. Under **Build and deployment → Source**, pick **Deploy from a branch**.
5. Branch: `main`, folder: `/ (root)`. Save.
6. Wait ~1 minute. Your site goes live at:
   `https://<your-username>.github.io/leapline/`

That URL is your app.

---

## Install on iPhone (Add to Home Screen)

1. Open the GitHub Pages URL in **Safari** (must be Safari, not Chrome, for
   iOS install).
2. Tap the **Share** button (square with the up arrow).
3. Scroll down, tap **Add to Home Screen**.
4. Tap **Add**. The LeapLine icon appears on your home screen and launches
   full-screen with no Safari chrome — like a native app.

> iOS only installs PWAs over **HTTPS**. GitHub Pages serves HTTPS by default,
> so this works out of the box.

---

## From prototype to real product

This build mimics the *flow* of a line-skip app but intentionally stops short of
a few things a real company needs:

- **Payments.** The checkout sheet is a stub. Plug in a real processor (Stripe
  is the usual choice) so a pass is issued only after a confirmed charge.
- **A backend.** Right now passes live only on the phone. You'll want a server
  (or something like Supabase/Firebase) to issue passes, track redemptions, and
  stop a screenshot from being reused — e.g. rotating QR codes or a code the
  doorperson scans and marks used in real time.
- **Venue partnerships.** A pass only means something if the bar agrees to honor
  it at the door. The three venues here are placeholders — you'd sign each venue
  (a revenue split is the standard model) before going live there.
- **Door-side app.** Staff need a scanner view that validates and burns a pass
  so it can't be used twice.

Happy to build any of these next.
