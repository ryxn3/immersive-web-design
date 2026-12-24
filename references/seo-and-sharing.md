# Being found and understood

`publishing.md` covers the page head, link previews and hosting. This file is about content and structure for search engines and for AI answers.

## Contents
Order of work · Words · One page, one job · Structure · Structured data · Local · Speed · Several languages · Moving a site · Not worth it

## Order of work

1. Can it be read? Text in HTML, not only in canvas or after JavaScript. Test: switch JavaScript off.
2. Does each page answer one real question?
3. Is the title right?
4. Do pages link to each other in words?
5. Everything else.

## Words

- Collect the words customers use: emails, phone calls, reviews, the suggestions in the search field, the search terms in Search Console.
- "Bike repair Vienna" and "how do I fix a loose chain" are different visitors. The first wants a price and an address, the second an explanation.
- Write for the person. Search engines understand variations, so repeating the same phrase does nothing good.

## One page, one job

- A page for each service or product people search for by name, not one page with everything.
- Title: what it is, and the place or name. Around 55 letters, different on every page. "Bike repair in Vienna, done in a day | Spoke & Son".
- Description: one or two sentences, a reason to click. It does not change the rank, it changes who clicks.
- Short readable addresses: `/repair/brakes`.
- Two pages for the same question compete. Join them and redirect.

## Structure

- One `h1`, then levels in order. Headings that say something: "Brakes from €25", not "Services".
- Give the answer first and explain afterwards. Search results and AI answers quote short, complete passages: one question as heading, two or three sentences below that make sense alone.
- Facts with numbers, dates, names and sources are quoted more often than praise.
- Lists for steps, tables for comparisons.
- Say who wrote it and when it was last checked, on pages where trust matters.
- Alt texts describe what is in the picture. Models and canvases need a text next to them.

## Structured data

A block of JSON-LD in the page describes what it is about. Only state what is also visible on the page.

```html
<script type="application/ld+json">
{ "@context": "https://schema.org", "@type": "BikeStore", "name": "Spoke & Son", "telephone": "+43 1 234567",
  "address": { "@type": "PostalAddress", "streetAddress": "Mill Lane 4", "postalCode": "1070", "addressLocality": "Vienna", "addressCountry": "AT" },
  "openingHoursSpecification": [{ "@type": "OpeningHoursSpecification", "dayOfWeek": ["Tuesday","Wednesday","Thursday","Friday"], "opens": "10:00", "closes": "18:00" }] }
</script>
```

Useful types: `LocalBusiness` and its many children, `Product` with `Offer`, `Event`, `Article`, `Recipe`, `JobPosting`, `BreadcrumbList`, `VideoObject`. Never mark up reviews that do not exist.

## Local

Same name, address and phone number everywhere: site, map entry, directories. The map entry often matters more than the site. Real photos, right opening hours, answers to reviews.

## Speed

Search engines measure real visitors. Aim for: main content within 2.5 s, reaction within 200 ms, shift under 0.1. The usual cures are a smaller first picture, fewer typefaces, and 3D that loads after the text. `scripts/check-design.mjs` reports weight and shift.

## Several languages

One address per language (`/de/`, `/en/`), a visible switch, `lang` on the page and `hreflang` links in both directions. Do not redirect by country. Translate titles and alt texts too.

## Moving a site

List the old addresses, redirect each with a 301 to the page that replaces it, keep titles that worked, and watch Search Console for a few weeks. Forgotten redirects are the most common way to lose visitors.

## Not worth it

Keyword lists in the head, hidden text, bought links, hundreds of generated pages, a blog nobody has something to say for.
