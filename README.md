# desk-website

The public website for Desk.

## Run it

```bash
npm run dev
```

## Connect the contact form

The form is a Desk form, so each message opens a ticket.

1. In the QuibTech help desk, go to **Settings → Forms → New form**.
2. Under **Sites**, add the website's address.
3. Copy the help desk's address and the form's ID (`f_...`) from the embed code into `site/config.js`.

## Deploy

Every push to `main` deploys to GitHub Pages. The deploy stops if the contact form isn't connected.

One-time setup:

1. In **Settings → Pages**, set **Source** to **GitHub Actions**.
2. Under **Custom domain**, enter the website's address. Add a `CNAME` DNS record for it with the value `thequib.github.io`.
3. Once the certificate is issued, turn on **Enforce HTTPS**.

## Update

| What | How |
| --- | --- |
| Screenshot of the ticket page | Crop and convert them from `docs/public/screenshots` in `desk-docs` |
| Pebble | Copy `tokens.css`, `pebble.css` and `theme.js` into `site/pebble`. Now on v0.5.0 |
