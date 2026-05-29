(function () {
  "use strict";

  var FEED_URL = "https://crow-rss-production.up.railway.app/feed.xml";

  var state = {
    items: [],
    filter: "all",
    search: "",
  };

  var els = {
    feed: document.getElementById("crow-feed"),
    loading: document.getElementById("crow-loading"),
    updated: document.getElementById("crow-updated"),
    refresh: document.getElementById("crow-refresh"),
    search: document.getElementById("crow-search-input"),
    filters: document.querySelectorAll(".crow-filter"),
    stats: {
      sponsored: document.querySelector('[data-stat="sponsored"]'),
      cosponsored: document.querySelector('[data-stat="cosponsored"]'),
      votes: document.querySelector('[data-stat="votes"]'),
      total: document.querySelector('[data-stat="total"]'),
    },
    chart: {
      sponsored: document.getElementById("chart-sponsored"),
      cosponsored: document.getElementById("chart-cosponsored"),
      votes: document.getElementById("chart-votes"),
    },
  };

  function textContent(node, tag) {
    var found = node.getElementsByTagName(tag)[0];
    return found ? found.textContent.trim() : "";
  }

  function parseFeed(xmlText) {
    var doc = new DOMParser().parseFromString(xmlText, "text/xml");
    var parseError = doc.querySelector("parsererror");
    if (parseError) {
      throw new Error("Invalid RSS XML");
    }

    var channel = doc.querySelector("channel");
    if (!channel) {
      throw new Error("No RSS channel found");
    }

    var meta = {
      title: textContent(channel, "title"),
      description: textContent(channel, "description"),
      lastBuild: textContent(channel, "lastBuildDate"),
      link: textContent(channel, "link"),
    };

    var itemNodes = channel.querySelectorAll("item");
    var items = [];

    for (var i = 0; i < itemNodes.length; i++) {
      var node = itemNodes[i];
      var category = textContent(node, "category");
      var description = textContent(node, "description");
      items.push({
        title: textContent(node, "title"),
        link: textContent(node, "link"),
        guid: textContent(node, "guid"),
        pubDate: textContent(node, "pubDate"),
        description: description,
        category: category,
        votePosition: extractVotePosition(description),
        legislation: extractField(description, "Legislation:"),
        result: extractField(description, "Result:"),
      });
    }

    return { meta: meta, items: items };
  }

  function extractVotePosition(desc) {
    var match = desc.match(/voted\s+(Yea|No|Present|Not Voting)/i);
    return match ? match[1] : null;
  }

  function extractField(desc, label) {
    var re = new RegExp(label + "\\s*([^\\n]+)", "i");
    var match = desc.match(re);
    return match ? match[1].trim() : null;
  }

  function formatDate(pubDate) {
    var d = new Date(pubDate);
    if (isNaN(d.getTime())) return pubDate;
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  function categoryClass(category) {
    if (category === "Sponsored") return "sponsored";
    if (category === "Cosponsored") return "cosponsored";
    if (category === "Floor vote") return "vote";
    return "";
  }

  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function truncate(str, max) {
    if (!str || str.length <= max) return str;
    return str.slice(0, max).trim() + "…";
  }

  function updateStats(items, lastBuild) {
    var counts = { Sponsored: 0, Cosponsored: 0, "Floor vote": 0 };
    items.forEach(function (item) {
      if (counts[item.category] !== undefined) {
        counts[item.category]++;
      }
    });

    var total = items.length;
    els.stats.sponsored.textContent = counts.Sponsored;
    els.stats.cosponsored.textContent = counts.Cosponsored;
    els.stats.votes.textContent = counts["Floor vote"];
    els.stats.total.textContent = total;

    if (total > 0) {
      els.chart.sponsored.style.flexGrow = counts.Sponsored;
      els.chart.cosponsored.style.flexGrow = counts.Cosponsored;
      els.chart.votes.style.flexGrow = counts["Floor vote"];
    }

    var updated = lastBuild ? formatDate(lastBuild) : "unknown";
    els.updated.textContent =
      total +
      " items in feed · Last build: " +
      updated +
      " · Source: Congress.gov";
  }

  function filteredItems() {
    return state.items.filter(function (item) {
      if (state.filter !== "all" && item.category !== state.filter) {
        return false;
      }
      if (state.search) {
        var q = state.search.toLowerCase();
        var hay =
          (item.title + " " + item.description + " " + item.category).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderItems() {
    var items = filteredItems();

    if (items.length === 0) {
      els.feed.innerHTML =
        '<p class="crow-empty">No activity matches your filters.</p>';
      return;
    }

    var html = '<ol class="crow-timeline">';
    items.forEach(function (item) {
      var cls = categoryClass(item.category);
      var badgeClass = "crow-badge--" + (cls || "vote");
      var badgeLabel = item.category;

      if (item.category === "Floor vote" && item.votePosition) {
        badgeClass =
          item.votePosition.toLowerCase() === "yea"
            ? "crow-badge--yea"
            : item.votePosition.toLowerCase() === "nay"
              ? "crow-badge--nay"
              : "crow-badge--vote";
        badgeLabel = "Voted " + item.votePosition;
      }

      var metaHtml = "";
      if (item.legislation) {
        metaHtml +=
          "<span>" + escapeHtml(item.legislation) + "</span>";
      }
      if (item.result) {
        metaHtml += "<span>Result: " + escapeHtml(item.result) + "</span>";
      }

      html +=
        '<li class="crow-item crow-item--' +
        escapeHtml(cls) +
        '">' +
        '<span class="crow-item__dot" aria-hidden="true"></span>' +
        '<article class="crow-card">' +
        '<div class="crow-card__head">' +
        '<span class="crow-badge ' +
        badgeClass +
        '">' +
        escapeHtml(badgeLabel) +
        "</span>" +
        '<time class="crow-card__date" datetime="' +
        escapeHtml(item.pubDate) +
        '">' +
        escapeHtml(formatDate(item.pubDate)) +
        "</time>" +
        "</div>" +
        '<div class="crow-card__body">' +
        '<h2 class="crow-card__title"><a href="' +
        escapeHtml(item.link) +
        '" target="_blank" rel="noopener noreferrer">' +
        escapeHtml(item.title) +
        "</a></h2>" +
        '<p class="crow-card__desc">' +
        escapeHtml(truncate(item.description, 280)) +
        "</p>";

      if (metaHtml) {
        html += '<div class="crow-card__meta">' + metaHtml + "</div>";
      }

      html +=
        '<a class="crow-card__link" href="' +
        escapeHtml(item.link) +
        '" target="_blank" rel="noopener noreferrer">View on Congress.gov →</a>' +
        "</div></article></li>";
    });
    html += "</ol>";

    els.feed.innerHTML = html;
  }

  function showError(message) {
    els.feed.innerHTML =
      '<div class="crow-error" role="alert"><p><strong>Unable to load feed.</strong></p><p>' +
      escapeHtml(message) +
      "</p></div>";
    els.updated.textContent = "Feed unavailable";
  }

  async function loadFeed() {
    els.refresh.disabled = true;
    if (els.loading) {
      els.feed.innerHTML = "";
      els.feed.appendChild(els.loading);
      els.loading.hidden = false;
    }

    try {
      var response = await fetch(FEED_URL, { cache: "no-store" });
      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }
      var xmlText = await response.text();
      var parsed = parseFeed(xmlText);
      state.items = parsed.items;
      updateStats(parsed.items, parsed.meta.lastBuild);
      renderItems();
    } catch (err) {
      showError(err.message || String(err));
    } finally {
      if (els.loading) els.loading.hidden = true;
      els.refresh.disabled = false;
    }
  }

  els.filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.filter = btn.getAttribute("data-filter");
      els.filters.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("crow-filter--active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderItems();
    });
  });

  var searchTimeout;
  els.search.addEventListener("input", function () {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(function () {
      state.search = els.search.value.trim();
      renderItems();
    }, 200);
  });

  els.refresh.addEventListener("click", loadFeed);

  loadFeed();
})();
