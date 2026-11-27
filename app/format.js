// Small formatting helpers for Bargain Beacon: money, discounts and times.
// Kept apart from the views so the numbers are computed in exactly one place.

export function usd(n) {
  return `$${Number(n).toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function percentOff(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saved(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

// "27 Nov 2026, 09:20 UTC" — the moment this deal's price was read.
export function checkedLabel(iso) {
  const d = new Date(iso);
  const day = d.getUTCDate();
  const month = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  const year = d.getUTCFullYear();
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${day} ${month} ${year}, ${hh}:${mm} UTC`;
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

// Verdict strength, best first, for the "Best deals first" sort.
export const VERDICT_RANK = { "new-low": 0, strong: 1, routine: 2, inflated: 3 };
