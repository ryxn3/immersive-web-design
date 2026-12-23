# Finishing and publishing

Everything between "it works on my machine" and a link people can open. Limits and terms were checked on 2026-12-23. Check them again before relying on one.

## Contents
1. Before you publish 2. The head of the page 3. Link preview picture 4. Icons 5. Where to put it 6. Contact forms 7. Being found 8. After it's live

## 1. Before you publish

- Replace every placeholder. Search the files for `example`, `lorem`, `TODO`, `localhost` and `#` links.
- Host fonts, models and pictures with the site, not on someone else's server. Compress models (`3d-models.md`) and save pictures as AVIF or WebP.
- For a real site, install libraries with npm and build with Vite. A single page can keep pinned CDN links.
- File names are case sensitive on most hosts but not on Windows or macOS. `Hero.JPG` works at home and breaks online.
- No secret keys in the page. Anything the browser loads can be read by everyone.
- Publishing makes things public. Ask before the first deploy, and before connecting a domain.

## 2. The head of the page

```html
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Nordlys Bakery, sourdough in Bergen</title>
  <meta name="description" content="Bread baked overnight and sold from seven. Order before noon and pick up the next day.">
  <link rel="canonical" href="https://nordlys.example/">
  <meta property="og:type" content="website">
  <meta property="og:title" content="Nordlys Bakery">
  <meta property="og:description" content="Bread baked overnight and sold from seven.">
  <meta property="og:url" content="https://nordlys.example/">
  <meta property="og:image" content="https://nordlys.example/og.jpg">
  <meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="A cut sourdough loaf on a wooden board">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="/favicon-96.png" sizes="96x96">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <meta name="theme-color" content="#f3efe6">
</head>
```

The title says the name and what it is, in roughly 60 characters. The description is one or two honest sentences. Every page gets its own.

## 3. Link preview picture

What people see when the link is shared in a chat, so it gets seen more than the site itself.

- 1200 by 630 pixels, JPG or PNG, well under 1 MB, with the full `https://` address. Relative paths don't work here.
- Show the signature moment with a few large words. It's often viewed at 300 pixels wide.
- Easiest way to make one: open the page at 1200 by 630 in a browser and take a screenshot at a good moment.
- Apps remember old previews. After a change, use a new file name.

## 4. Icons

- `favicon.svg` for browsers, a 96px PNG for search results, `apple-touch-icon.png` at 180px without transparency.
- One simple shape in the site's accent colour. Detailed logos turn to mush at 16px.
- An SVG icon can switch in dark mode with a `prefers-color-scheme` rule in a `<style>` inside the file.

## 5. Where to put it

All of these give free HTTPS and can publish from a GitHub repo on every push.

| Host | Good for | Watch out for |
|---|---|---|
| Cloudflare Pages | Most static sites | One file can be 25 MiB at most, so compress models. 20,000 files on the free plan |
| Netlify | Static sites that need a form. Drag a folder onto app.netlify.com/drop to publish | Free plan runs on 300 credits a month, and sites wait for the next month when they run out |
| GitHub Pages | Projects, portfolios, demos | 1 GB per site, about 100 GB traffic a month. Not allowed for running an online business or shop |
| Vercel | Next.js | The free Hobby plan is for personal, non-commercial use only |

For a client or a shop, read the host's terms on commercial use first. Creating the account is the user's job, and so is typing any password or payment details.

A GitHub Pages project lives at `name.github.io/repo/`, so paths starting with `/` break. Use relative paths, or set `base: '/repo/'` in Vite.

**Domains:** buy it from any registrar, add it in the host's settings, then copy the DNS records it shows. It can take up to a day or two to work everywhere. Pick one of `www` or no `www` and redirect the other.

**Caching:** files with a hash in the name (`app.3f9c.js`) can be cached for a year. HTML should always be checked again.

## 6. Contact forms

A static page can't send email by itself. Options, simplest first:

1. A `mailto:` link and the address in plain text. Never fails.
2. Netlify Forms: add `data-netlify="true"` and a `name` to the form, on Netlify only.
3. A form service such as Formspree or Web3Forms: point `action` at the address they give you.
4. Your own function, with the key stored on the server.

```html
<form name="contact" method="POST" data-netlify="true" netlify-honeypot="website">
  <p hidden><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></p>
  <label>Your email <input type="email" name="email" autocomplete="email" required></label>
  <label>Message <textarea name="message" rows="5" required></textarea></label>
  <button>Send message</button>
</form>
```

Ask only for what's needed to answer. Say what happens next ("We reply within two days") only if it's true. Send a real test message after publishing. If the form collects personal details, the site needs a short privacy note saying who gets them.

## 7. Being found

- Text has to be in the HTML. Words that only exist inside a canvas are invisible to search and to screen readers.
- One `<h1>`, sensible heading order, links that say where they go, `alt` on pictures that carry meaning.
- Add the site to Google Search Console, submit `sitemap.xml`, and ask for the home page to be indexed with URL Inspection. It can take days or weeks.
- A local business gets more from a complete Google Business Profile than from any trick on the page.
- `robots.txt` with `Disallow: /` left over from testing is a common reason a site never shows up. So is a `noindex` tag.
- For products, events, recipes and businesses, add matching JSON-LD from schema.org, and only for things the page really shows. Test it with Google's Rich Results Test.

Nobody can promise a position in search results. Don't.

## 8. After it's live

- Open the real address on a phone, on mobile data, in a private window.
- Paste the link into a chat to see the preview.
- Run Lighthouse on the live page, then click every link and send the form.
- Check that a wrong address shows a useful 404 page.
- If you add analytics, choose one without cookies, or show a proper consent choice where the law asks for it.
