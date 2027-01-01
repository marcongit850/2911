# 2911 Studio

Static company site for 2911 Studio. The homepage opens with the beach house hero, then what we do, our approach, a look back, a closing band, and the footer. Contact buttons open the form.

2911 Studio creates software, digital platforms, and media brands. The homepage eyebrow reads Ideas, Software, Digital Brands. There is no film link. The earlier hero film opens on the previous company name.

The public site name is [2911studio.com](https://2911studio.com/). Titles, canonical URLs, and meta tags use that name. This repo does not attach the domain or change DNS. `wrangler.jsonc` has no custom domain and no route.

## Preview locally

From the repository root:

```bash
npm install
npm test
npx wrangler dev
```

Wrangler prints a local URL. Open that URL.

## Deploy

The Cloudflare Worker name is `studio2911`. `wrangler.jsonc` serves these static files and runs `POST /api/contact`. Do not add a custom domain or route in that file. `2911studio.com` and `www.2911studio.com` are attached to `studio2911` in Cloudflare. `/dash` is a zone route to the separate `dashboard` Worker, not a page in this repo.

```bash
npx wrangler deploy
```

Cloudflare assigns the workers.dev hostname. That hostname is the preview. Leave the custom domain empty until the preview is approved.

`npm test` checks the page before you deploy: the contact route and the copy rules.

## Contact

Let's Talk, Get In Touch, and Contact Us open the contact form. There is no contact section at the bottom of the page. The page does not show an email address. `POST /api/contact` sends the message through Resend. The Worker reads these secret names and no others:

- `RESEND_API_KEY`
- `CONTACT_EMAIL`

Set them with `npx wrangler secret put`. Do not commit the values. On the live `studio2911` Worker both secrets are set in Cloudflare. If either one is missing, the form says the message could not be sent.

The From address is Resend's shared onboarding sender. Do not add a new Resend sending domain. That sender can deliver only to the address on the Resend account, so `CONTACT_EMAIL` has to be that address until a domain is verified in Resend.

## Left for a decision

- The placeholder Worker named `2911` is still in the account. Its hostnames were detached. It was not deleted.
- The previous hero film is not on this site. It opens on the previous company name.
- The look-back section keeps its heading and paragraph. The collage of magazines, a truck, and mugs is not included.
- Team HQ is not in this repo. `2911studio.com/dash` and `2911studio.com/dash/*` are routes to the `dashboard` Worker. The same paths on `whatshappeningnetwork.com` stay in place. The Dashboard repo's `wrangler.jsonc` still lists only the whatshappeningnetwork.com routes, so the next deploy of that repo should add the 2911studio.com patterns or those routes will be removed.
