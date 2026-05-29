# Congressional Activity Widget

A visual widget that displays [Jason Crow's House activity RSS feed](https://crow-rss-production.up.railway.app/feed.xml), styled to match [crow.house.gov](https://crow.house.gov).

**Canonical repository:** [BenKelsey/crow-activity-widget](https://github.com/BenKelsey/crow-activity-widget)  
**Live site (after Pages is enabled):** https://benkelsey.github.io/crow-activity-widget/

## Features

- Summary stats and proportional bar chart (sponsored, cosponsored, floor votes)
- Timeline feed with color-coded activity cards
- Filter by activity type and search
- Vote position badges (Yea / Nay) for floor votes
- Links to Congress.gov records and crow.house.gov

## Run locally

Open `index.html` in a browser, or serve the folder:

```sh
npx --yes serve . -p 3456
```

Then visit http://localhost:3456

## Embed

```html
<iframe
  src="https://benkelsey.github.io/crow-activity-widget/"
  title="Rep. Jason Crow Congressional Activity"
  width="100%"
  height="900"
  style="border: 0; max-width: 1100px;"
  loading="lazy"
></iframe>
```

## Deploy to BenKelsey/crow-activity-widget

### One-time setup

1. Create a public repo named `crow-activity-widget` under [BenKelsey](https://github.com/BenKelsey).
2. Enable **GitHub Pages**: **Settings → Pages →** branch **main**, folder **/ (root)**.
3. (Optional, for CI from `benkelsey.github.io`) Add secret **`CROW_WIDGET_DEPLOY_TOKEN`**: a PAT with **Contents: Read and write** on `BenKelsey/crow-activity-widget`.

### Manual push

From this directory:

```sh
git init -b main
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/BenKelsey/crow-activity-widget.git
git push -u origin main
```

Or from the `benkelsey.github.io` repo root:

```sh
./scripts/push-crow-widget-repo.sh
```

### Automatic deploy

When `crow-activity-widget/` changes on `master` in `benkelsey.github.io`, `.github/workflows/deploy-crow-widget.yml` publishes to `BenKelsey/crow-activity-widget` if `CROW_WIDGET_DEPLOY_TOKEN` is set.

## Design

Colors and typography follow the crow.house.gov Drupal theme:

- Navy `#192649`, mid navy `#2e3d67`
- Gold accent `#f7be07`
- League Spartan headings, Open Sans body text
