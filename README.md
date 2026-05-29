# Congressional Activity Widget

Visual feed for [U.S. Rep. Jason Crow](https://crow.house.gov) House activity from [Congress.gov](https://www.congress.gov), via the [activity RSS feed](https://crow-rss-production.up.railway.app/feed.xml).

**Live site:** https://benkelsey.github.io/crow-activity-widget/

## Run locally

```sh
npx --yes serve . -p 3456
```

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

## Design

Styled to match [crow.house.gov](https://crow.house.gov): navy `#192649`, gold `#f7be07`, League Spartan + Open Sans.
