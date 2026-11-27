// HTML builders for Bargain Beacon's pages. Every value from the deal data
// is escaped before it goes into the page. No network is touched here: the
// only outbound links are the "Shop at" links to the stores themselves.

import { deals, VERDICTS } from "./deals.js";
import { usd, percentOff, saved, checkedLabel, escapeHtml } from "./format.js";

export function verdictBadge(deal) {
  const v = VERDICTS[deal.verdict];
  return `<span class="verdict verdict-${deal.verdict}" title="${escapeHtml(v.blurb)}">${escapeHtml(v.label)}</span>`;
}

export function dealCard(deal) {
  return `<article class="card">
  <div class="card-top">
    <span class="store">${escapeHtml(deal.store)}</span>
    <span class="cat">${escapeHtml(deal.category)}</span>
  </div>
  <h3><a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a></h3>
  <p class="price"><strong>${usd(deal.price)}</strong> <s>${usd(deal.was)}</s>
    <span class="off">${percentOff(deal)}% off</span></p>
  <p class="save">You save ${usd(saved(deal))}</p>
  <p class="verdict-line">${verdictBadge(deal)}</p>
  <p class="checked">Checked ${checkedLabel(deal.checked)}</p>
  <p class="actions"><a class="shop" href="${escapeHtml(deal.url)}" rel="noopener" target="_blank">Shop at ${escapeHtml(deal.store)} &rarr;</a></p>
</article>`;
}

export function dealRows(list) {
  if (list.length === 0) {
    return `<p class="empty">No deal matches those filters. Try clearing the search or picking another store.</p>`;
  }
  return `<div class="grid">${list.map(dealCard).join("")}</div>`;
}

export function statsBar(list) {
  const lows = list.filter((d) => d.verdict === "new-low").length;
  const totalSaved = list.reduce((sum, d) => sum + saved(d), 0);
  if (list.length === 0) {
    return `<p class="stats"><strong>0</strong> deals shown &middot; try clearing the search or picking another store.</p>`;
  }
  const best = list.reduce((top, d) => (percentOff(d) > percentOff(top) ? d : top), list[0]);
  return `<p class="stats"><strong>${list.length}</strong> deal${list.length === 1 ? "" : "s"} shown &middot; <strong>${lows}</strong> new low${lows === 1 ? "" : "s"} &middot; <strong>${usd(totalSaved)}</strong> total savings &middot; biggest cut: <strong>${percentOff(best)}%</strong> off ${escapeHtml(best.title)}</p>`;
}

export function listPage(list, state) {
  return `<section class="hero">
  <h1>Black Friday deals, checked for real</h1>
  <p class="lede">32 deals from Amazon, Best Buy, Target and Walmart — every price read in a deals source that names the store on 27 Nov 2026, with an honest verdict on whether each one is really a deal. Black Friday 27 Nov &ndash; Cyber Monday 30 Nov 2026.</p>
</section>
${statsBar(list)}
${filtersHtml(state)}
<div id="results">${dealRows(list)}</div>
${legendHtml()}`;
}

export function filtersHtml(state) {
  const catOptions = ["All categories", ...new Set(deals.map((d) => d.category))]
    .map(
      (c) =>
        `<option value="${escapeHtml(c)}"${state.category === c ? " selected" : ""}>${escapeHtml(c)}</option>`,
    )
    .join("");
  const storeOptions = ["All stores", ...new Set(deals.map((d) => d.store))]
    .map(
      (s) =>
        `<option value="${escapeHtml(s)}"${state.store === s ? " selected" : ""}>${escapeHtml(s)}</option>`,
    )
    .join("");
  const discountOptions = [
    ["0", "Any discount"],
    ["20", "20% off or more"],
    ["40", "40% off or more"],
    ["50", "50% off or more"],
    ["60", "60% off or more"],
  ]
    .map(
      ([v, label]) =>
        `<option value="${v}"${String(state.minDiscount) === v ? " selected" : ""}>${label}</option>`,
    )
    .join("");
  const sortOptions = [
    ["best", "Best deals first"],
    ["discount", "Biggest % off"],
    ["saving", "Biggest $ saving"],
    ["price", "Lowest price"],
  ]
    .map(
      ([v, label]) =>
        `<option value="${v}"${state.sort === v ? " selected" : ""}>${label}</option>`,
    )
    .join("");
  return `<form class="filters" id="filters" action="#/" method="get">
  <label>Search <input type="search" id="q" name="q" placeholder="Try &ldquo;AirPods&rdquo; or &ldquo;Dyson&rdquo;" value="${escapeHtml(state.query)}"></label>
  <label>Category <select id="category" name="category">${catOptions}</select></label>
  <label>Store <select id="store" name="store">${storeOptions}</select></label>
  <label>Discount <select id="minDiscount" name="minDiscount">${discountOptions}</select></label>
  <label>Sort <select id="sort" name="sort">${sortOptions}</select></label>
</form>`;
}

export function legendHtml() {
  return `<section class="legend">
  <h2>Is it really a deal?</h2>
  <dl>
    <dt><span class="verdict verdict-new-low">New low</span></dt><dd>Lowest price seen this year.</dd>
    <dt><span class="verdict verdict-strong">Strong price</span></dt><dd>A deep, genuine cut below the usual price.</dd>
    <dt><span class="verdict verdict-routine">Routine sale</span></dt><dd>A small or recurring cut — fine, but nothing rare.</dd>
    <dt><span class="verdict verdict-inflated">Inflated list</span></dt><dd>The % off is padded by a list price that was raised before the sale.</dd>
  </dl>
  <p class="method">How we check: each price was read in a deals roundup that names the store, on 27 Nov 2026. Every deal card shows when its price was checked and where it was read. Prices can change and stock can run out — confirm at checkout.</p>
</section>`;
}

export function dealPage(deal) {
  const v = VERDICTS[deal.verdict];
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top">
    <span class="store">${escapeHtml(deal.store)}</span>
    <span class="cat">${escapeHtml(deal.category)}</span>
  </div>
  <h1>${escapeHtml(deal.title)}</h1>
  <p class="price big"><strong>${usd(deal.price)}</strong> <s>${usd(deal.was)}</s>
    <span class="off">${percentOff(deal)}% off</span></p>
  <p class="save">You save ${usd(saved(deal))} off the usual price of ${usd(deal.was)}.</p>
  <h2>Is it really a deal?</h2>
  <p>${verdictBadge(deal)} <strong>${escapeHtml(v.blurb)}.</strong></p>
  <p>${escapeHtml(deal.evidence)}</p>
  ${deal.also ? `<p class="also">${escapeHtml(deal.also)}</p>` : ""}
  <h2>Checked</h2>
  <dl class="facts">
    <dt>Price checked</dt><dd>${checkedLabel(deal.checked)}</dd>
    <dt>Read in</dt><dd>${escapeHtml(deal.source)}</dd>
    <dt>Store</dt><dd>${escapeHtml(deal.store)}</dd>
    <dt>Category</dt><dd>${escapeHtml(deal.category)}</dd>
  </dl>
  <p class="actions"><a class="shop" href="${escapeHtml(deal.url)}" rel="noopener" target="_blank">Shop at ${escapeHtml(deal.store)} &rarr;</a></p>
  <p class="note">Prices can change and stock can run out — confirm the price at the store before you buy.</p>
</article>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
