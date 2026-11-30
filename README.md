# The Cosmic Commissary

**SRTM Foundry** is the ration generator and worldbuilding workshop inside The Cosmic Commissary.

A free, one-click **Snacks Ready to Munch (SRTM)** generator for tabletop game masters and players. The generator is setting-neutral: the GM decides which products, manufacturers, prices, and preparation methods exist in their campaign.

## Official website and invitation link

**[Open The Cosmic Commissary](https://zansterlanfire.github.io/srtm-foundry/)**

Copy this address to share with the GM and players:

```text
https://zansterlanfire.github.io/srtm-foundry/
```

The `?v=deck4` suffix seen in previous invitations is optional. It is not needed to open the website. The website also includes a **Copy share link** button at the top of the page.

**Important:** `www.thecosmiccommissary.com` is *not* the current website address. The repository does not have a configured custom domain. Merely typing a .com domain into GitHub settings will not register the domain or configure its DNS. Do not share that .com address until you own it and its DNS and GitHub Pages settings are connected.

### GitHub Pages publishing

The site is currently published through GitHub Pages from the repository. To inspect status, open [Settings → Pages](https://github.com/zansterlanfire/srtm-foundry/settings/pages) or the [deployments and workflow runs](https://github.com/zansterlanfire/srtm-foundry/actions).

This is a static HTML application. It serves `index.html` directly without a backend, account, or installation. Keep the GitHub Pages base path `/srtm-foundry/` when sharing the link.

### Connection troubleshooting

If the official link fails, open the independent [Cosmic Commissary Connection Check](https://zansterlanfire.github.io/srtm-foundry/diagnostics.html). If the diagnostics pass but the main site is blank, share the error or browser console output. If neither link opens, investigate the browser, network, DNS, or GitHub Pages availability.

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
