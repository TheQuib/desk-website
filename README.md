# desk-website

The public website for Desk, at https://desk.quibtech.com.

## Run it

```bash
npm install
npm run dev
```

Run `npm install` again after pulling a Pebble update.

## Contact form

The form is a Desk form in the QuibTech help desk, so each message opens a ticket. Change its questions in **Settings → Forms**. No deploy needed.

`desk.quibtech.com` must be listed under the form's **Sites**, or the form won't show.

To use another form, copy the help desk's address and the form's ID (`f_...`) from its embed code into `site/config.js`.

## Deploy

Every push to `main` deploys to GitHub Pages. The deploy stops if the contact form's settings or a file is missing.

One-time setup:

1. In **Settings → Pages**, set **Source** to **GitHub Actions**.
2. Under **Custom domain**, enter `desk.quibtech.com`. Then add a DNS record for `quibtech.com`: `CNAME`, name `desk`, value `thequib.github.io`.
3. Once the certificate is issued, turn on **Enforce HTTPS**.

## Update

| What | How |
| --- | --- |
| Pebble | Dependabot opens a pull request for each new version. Before merging, run `npm install` and `npm run dev` on its branch and look at the page, because merging puts it live. `site/pebble` is copied from the package, so don't edit it |
