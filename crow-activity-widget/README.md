# Congressional Activity Widget

A visual widget that displays [Jason Crow's House activity RSS feed](https://crow-rss-production.up.railway.app/feed.xml), styled to match [crow.house.gov](https://crow.house.gov).

## Features

- Summary stats and proportional bar chart (sponsored, cosponsored, floor votes)
- Timeline feed with color-coded activity cards
- Filter by activity type and search
- Vote position badges (Yea / Nay) for floor votes
- Links to Congress.gov records and crow.house.gov

## Run locally

Open `index.html` in a browser, or serve the folder:

```sh
npx --yes serve crow-activity-widget -p 3456
```

Then visit http://localhost:3456

## Embed

```html
<iframe
  src="https://your-host.example/crow-activity-widget/"
  title="Rep. Jason Crow Congressional Activity"
  width="100%"
  height="900"
  style="border: 0; max-width: 1100px;"
  loading="lazy"
></iframe>
```

## Design

Colors and typography follow the crow.house.gov Drupal theme:

- Navy `#192649`, mid navy `#2e3d67`
- Gold accent `#f7be07`
- League Spartan headings, Open Sans body text
