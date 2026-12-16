# Found in the Feed

A public storefront with one page per persona. Each card is a product photo; tapping it opens the product on Amazon with our Associates tracking ID. Built for Lizzie's affiliate personas, separate from Photo Remix.

- Public, listed website: https://found-in-the-feed.pairedclove128.chatgpt.site/
- Active Amazon pages: `/celia/` and `/sloane/`. The former Layla link now opens a creator choice. Layla is TikTok-only.
- Card links for Pinterest pins: `/links/` (not linked from the site, hidden from search)

This is the Jekyll source for the storefront. The public site hosts the rendered pages and its own private aggregate counter. A GitHub push by itself does not deploy a new public storefront. Keep secrets out of this repo.

## How it fits together

| File | What it holds |
|---|---|
| `_config.yml` | Site title, base URL, the fallback Store ID `glowupfind043-20`, the Amazon disclosure line |
| `_data/personas.yml` | One entry per page: slug, name, handle, profile link, avatar, tracking ID |
| `_data/finds/<slug>.yml` | That page's products, newest first |
| `images/<slug>/` | Card photos (720x900 jpg) and `avatar.jpg` (400x400) |
| `_layouts/` | `base` (header, footer, disclosure), `persona` (the grid), `home` (the persona list) |
| `links.html` | The card-link list with Copy buttons |
| `tools/add_find.py` | Adds a product or avatar in one command |

## Adding a product

```
pip install pillow          # once; videos also need ffmpeg
python3 tools/add_find.py find celia "Teal Puffer Jacket" "https://www.amazon.com/dp/B0ABC12345" ~/clip.mp4
git add -A && git commit -m "Celia: Teal Puffer Jacket" && git push
```

The script crops the photo (or the frame 1 second into a video) to 4:5, keeps only the ASIN from an amazon.com link (any `tag=` in the pasted link is dropped; the site adds the page's own), accepts an `amzn.to` link exactly as given, refuses any other shortener, and prints the card link.

By hand: add an entry at the top of `_data/finds/<slug>.yml`:

```yaml
- name: "Teal Puffer Jacket"
  slug: teal-puffer-jacket      # the card's anchor; never change it once it's on a pin
  asin: B0ABC12345              # or: link: "https://amzn.to/xxxx"
  photo: images/celia/teal-puffer-jacket.jpg
```

To hide a card without deleting it (so old pins still land on the page), add `hidden: true`.

## Card links (for Pinterest)

Pinterest isn't an approved Amazon Associates site, so pins link to the card on this site instead of to Amazon: `https://found-in-the-feed.pairedclove128.chatgpt.site/celia/?src=pin&post=boots-01#hobibear-snow-boots`. Opening it scrolls to that card and outlines it while its hash is selected. Every link is listed at `/links/` with a Copy button. A card's `slug` must never change after a pin uses it.

## Profile pictures

```
python3 tools/add_find.py avatar sloane ~/sloane.jpg
```

Use the persona's own account avatar. No bot opens TikTok, Instagram, YouTube, Snapchat or Pinterest profiles to fetch one (Decision 78); Lizzie sends the picture.

## Tracking IDs

For each active creator verify a feed tracking ID and channel IDs directly in Amazon first. Use matching IDs in `_data/personas.yml` and the allowlist in `finds.js`. Unknown sources use the same creator’s feed ID. Link generation is available on `/links/`. Choose a platform (ig, pin, snap, yt) and a placement (bio or boots-01). Add new post keys to both the JS and the hosted server validation rules before use. Never place viewer identifiers in these fields. Shared bio links identify the platform, not an individual post. The aggregate counter measures landings and outbound clicks. Amazon reports orders and commissions by tracking ID.

## Amazon rules (Lizzie's standing rules, Dec 13)

1. One Associates account, a separate tracking ID per persona and platform.
2. Add this site's URL to the Associates site list **before** sharing any link to it.
3. The disclosure "As an Amazon Associate I earn from qualifying purchases" stays on every page (it's in the footer).
4. Only official Amazon links (amazon.com or amzn.to). No third-party shorteners or cloaking.
5. No misleading claims, no fake reviews, no prices (Amazon shows the current price).

If a change can't meet these, don't ship it; tell Lizzie.

## Previewing locally

```
gem install jekyll
jekyll serve        # then open http://localhost:4000/found-in-the-feed/
```

## Direct links

Use `/celia/#hobibear-snow-boots` or `/sloane/#hobibear-snow-boots` with the source and placement before the # for each campaign. Every published card has a copy-link button. The creator path and immutable product slug identify a specific card. A link opens the card even after search filtering. Only a shopper’s tap on the product opens Amazon. Keep one slug per item per page. The optional fields `feature`, `alt` and `focus: bottom` describe a product and support vertical lifestyle photos.
