// Bargain Beacon's controller: hash routing, search, filters and sorting.
// The list lives at #/ (its filters are the query after #/?... so a filtered
// view is a link you can share), one deal at #/deal/<id>.
//
//   #/                                   the full list
//   #/?q=airpods&category=Audio          search + category filter
//   #/?store=Walmart&minDiscount=50      store + discount filter
//   #/?sort=discount                     biggest % off first
//   #/deal/airpods-pro-3                 one deal, with its verdict
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./deals.js";
import { percentOff, saved, VERDICT_RANK } from "./format.js";
import { listPage, dealPage, missingPage, dealRows, statsBar } from "./views.js";

const app = document.getElementById("app");

function readState() {
  const hash = location.hash.replace(/^#\/?/, "");
  const params = new URLSearchParams(hash.startsWith("?") ? hash.slice(1) : "");
  return {
    query: params.get("q") ?? "",
    category: params.get("category") ?? "All categories",
    store: params.get("store") ?? "All stores",
    minDiscount: Number(params.get("minDiscount") ?? 0),
    sort: params.get("sort") ?? "best",
  };
}

function applyFilters(state) {
  const q = state.query.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.category !== "All categories" && d.category !== state.category) return false;
    if (state.store !== "All stores" && d.store !== state.store) return false;
    if (percentOff(d) < state.minDiscount) return false;
    return true;
  });
  const by = {
    best: (a, b) => VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || percentOff(b) - percentOff(a),
    discount: (a, b) => percentOff(b) - percentOff(a),
    saving: (a, b) => saved(b) - saved(a),
    price: (a, b) => a.price - b.price,
  };
  return list.sort(by[state.sort] ?? by.best);
}

function writeHash(state) {
  const params = new URLSearchParams();
  if (state.query) params.set("q", state.query);
  if (state.category !== "All categories") params.set("category", state.category);
  if (state.store !== "All stores") params.set("store", state.store);
  if (state.minDiscount) params.set("minDiscount", String(state.minDiscount));
  if (state.sort !== "best") params.set("sort", state.sort);
  const next = "#/" + (params.toString() ? `?${params.toString()}` : "");
  if (location.hash !== next) history.replaceState(null, "", next);
}

function wireFilters(state) {
  const form = document.getElementById("filters");
  if (!form) return;
  form.addEventListener("submit", (event) => event.preventDefault());
  const update = () => {
    const next = {
      query: document.getElementById("q").value,
      category: document.getElementById("category").value,
      store: document.getElementById("store").value,
      minDiscount: Number(document.getElementById("minDiscount").value),
      sort: document.getElementById("sort").value,
    };
    writeHash(next);
    const list = applyFilters(next);
    document.getElementById("results").innerHTML = dealRows(list);
    const stats = document.querySelector(".stats");
    if (stats) stats.outerHTML = statsBar(list);
  };
  for (const id of ["q", "category", "store", "minDiscount", "sort"]) {
    const el = document.getElementById(id);
    el.addEventListener(id === "q" ? "input" : "change", update);
  }
}

function render() {
  window.__shotReady = false;
  const dealMatch = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : "Not found"} | Bargain Beacon`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    const state = readState();
    const list = applyFilters(state);
    document.title = "Bargain Beacon — Black Friday deals, checked for real";
    app.innerHTML = listPage(list, state);
    wireFilters(state);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
