# SRTM Foundry

A free, one-click **Snacks Ready to Munch (SRTM)** generator for tabletop game masters and players. The generator is setting-neutral: the GM decides which products, manufacturers, prices, and preparation methods exist in their campaign.

## Open the site

Once GitHub Pages is enabled, visit **https://zansterlanfire.github.io/srtm-foundry/**.

### Enable GitHub Pages (repository owner, one time)
1. Open [Settings → Pages](https://github.com/zansterlanfire/srtm-foundry/settings/pages).
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose **main**, **/(root)**, then **Save**.
4. When GitHub shows that the site is published, open the website link above.

The website serves `index.html` directly. There is no backend, account, package installation, or build step.

## Features

- Generate a complete random SRTM with a name, flavor, format, construction, portion, packaging, preparation or activation method, and taste.
- Edit generated fields and refresh the description.
- Build world-appropriate SRTM manufacturers and fabricator/vending-machine descriptions.
- Save, load, or clear created packets in your own browser.
- Export/import JSON data so a GM can move their packets between devices.
- Copy player-facing descriptions into a document.
- Designed to be usable on desktop and mobile.

## Existing flavor guide

The separately maintained [SRTM Flavor Guide — Player Edition](https://docs.google.com/document/d/1DpMwa9XeaWYIbWUaCbyDXyU7Z0yoD8mY01fQLT1NKwI/edit) contains 13 established example flavors, their portion sizes, construction, preparation methods, and descriptions.

## Privacy, storage, and campaign canon

Generated packets and world settings are saved **locally in your browser**; they are not synchronized between players or uploaded to a database. Export your creations for backup. If private GM secrets are included in an exported JSON file, do not send that file to players.

Nothing generated is automatically canon and the application grants no gameplay effects without the GM's approval. The generator does not need access to your Google account or GitHub account.

## Maintenance

This is a static, self-contained HTML application. To update the site, edit `index.html` on the `main` branch. GitHub Pages will republish changes when enabled.
