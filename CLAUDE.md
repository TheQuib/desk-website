# desk-website

The public website for Desk. Plain HTML, CSS and JavaScript in `site/`, with no build step. `npm run pebble` copies the shared styles into `site/pebble`.

## Voice

The site speaks as QuibTech, never as one person. No "I" or "my".

- Straight to the point. Say what Desk does, then stop.
- Plain, everyday words: "dead simple", "some random company", "just send an email".
- Talk to the reader as "you".
- No em dashes or semicolons.
- No filler: "seamless", "powerful", "effortless", "streamline", "leverage", "empower", "all-in-one". No slogans, and no "not just X, but Y".
- American spellings.
- Read it out loud. If nobody would say it to a client, cut it.

## Claims

Only claim what Desk does today. Check against the docs at https://desk-docs.quibtech.com. Sign-in is passwords and passkeys, not Google or Microsoft accounts.

Never make up testimonials, client names or numbers.

Don't name the services Desk runs on.

## Page

- Show each feature with a sample of it working, not only a sentence.
- No price before the pricing section.
- The samples are drawn in HTML so they take the visitor's name and color. Their words and layout match the app. Check them after a Desk release.

## Look

Pebble, installed as a package. `site/pebble` is copied from it and isn't in git, so don't edit it. The rules are in `node_modules/pebble/DESIGN.md`. Take colors, text sizes and corners from its tokens.
