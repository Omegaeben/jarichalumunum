# Jaricha Glass & Aluminum website

A static website: plain HTML, CSS and JavaScript, with nothing to install or build. Open `index.html`, or upload the folder to any web host.

## Changing prices

Prices are in the "Starting prices" list in `index.html`. Change the text and the `data-from` / `data-to` numbers on the same line; the quote form reads its guide price from those. Then run `python3 tools/build.py`.

## Replacing photos

Save the new photo in `photos/` under the same file name, then run:

```bash
pip install Pillow
```

```bash
python3 tools/build.py
```

This makes the small WebP copies the site uses (`assets/img/`) and stamps a new version. Also run it after any change to `index.html`, `css/style.css` or `js/main.js`, because phones keep a saved copy of the site (`sw.js`) and only update when the version changes.

The three big photos behind the top of the page are `hero-homes`, `hero-businesses` and `hero-repairs`, each with a tall `-phone` version.

Placeholders still to replace:

| File | What to show | Suggested size |
| --- | --- | --- |
| `person-prophet.jpg` | Prophet | 400 × 400 |

Some pictures are examples, not photos of Jaricha's own work: the `hero-` files, `step-1-contact`, `step-3-quote`, `questions`, `product-sliding-window`, `sliding-track`, `sliding-pane`, `product-casement`, `product-sliding-door`, `product-shopfront`, `product-custom`, `project` and every `style-` file. Jaricha has confirmed permission to use every picture on the site.

## Still to confirm

- **Projects completed:** the site says 114, in the top section and in Our work in `index.html`. Update both when the number changes.
- **Email:** ready to fill in under "TO ADD" in the contact section of `index.html`.
- **Opening hours:** the site says "Open from 8am"; the days and closing time are still needed.
- **WhatsApp number:** set at the top of `js/main.js`, and in the `wa.me` links in `index.html`. It uses Alfred's first number from the flier, +263 772 318 431.

## Hosting on Cloudflare Pages

Production branch `claude/cool-noether-i50onp`, build command `sh tools/publish.sh`, output directory `dist`. No framework preset.
Every push publishes the site. The script copies only the website, so notes and original photos stay out.

Live address: https://jarichaframes.co.zw/ (`www` works too). DNS is managed in Cloudflare; email stays on the Webzim server, so its records must remain "DNS only".
