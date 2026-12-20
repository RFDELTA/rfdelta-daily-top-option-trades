// RFDELTA public metrics. Keep this module identical across the portfolio.
// No account IDs, cookies, storage, query strings, input values or full referrers.
const channels = ["reader_share", "academy", "facebook", "linkedin", "x", "google", "bing", "email", "guides", "signals", "beyond", "argus", "rfdelta", "direct", "other"];
const sites: Record<string, string> = {
  "www.intel.rfdelta.com": "intelligence", "www.dtm.rfdelta.com": "matrix",
  "train.rfdelta.com": "trainer", "www.brief.rfdelta.com": "brief",
  "www.declass.rfdelta.com": "declass", "www.trade.rfdelta.com": "trade",
  "www.space.rfdelta.com": "space", "www.quantum.rfdelta.com": "quantum",
  "www.argus.rfdelta.com": "audit"
};
const guides = new Set([
  "solar-panel-sizing-calculator",
  "battery-runtime-calculator",
  "starlink-power-consumption",
  "portable-power-station-sizing",
  "home-backup-battery-sizing",
  "solar-battery-payback-calculator",
  "generator-sizing-calculator",
  "starlink-vs-5g-home-internet",
  "security-camera-storage-calculator",
  "off-grid-solar-system-calculator",
  "lifepo4-vs-agm-battery",
  "home-ev-charging-cost-calculator",
  "inverter-sizing-calculator",
  "security-camera-bandwidth-calculator",
  "ups-runtime-calculator",
  "vehicle-battery-drain-calculator",
  "poe-switch-power-budget-calculator",
  "dc-wire-size-voltage-drop-calculator",
  "mobile-internet-rv-remote-work",
  "door-to-door-travel-time",
  "solar-charge-controller-sizing",
  "ev-charging-stop-time",
  "road-trip-cost-per-person",
  "ebike-battery-range",
  "power-station-recharge-time",
  "appliance-electricity-cost",
  "outage-load-planner",
  "file-transfer-time",
  "camera-timelapse-storage",
  "space-signal-delay"
]);
export const publicEvents = new Set([
  "view", "pricing", "follow", "academy", "discovery", "guides", "game", "signal",
  "calculator_used", "scenario_shared", "equipment_compared", "brief", "assessment",
  "mission_start", "checkpoint", "sprint_start", "sprint_finish", "plan_selected", "training",
  "manufacturer_specs", "experiment_used", "experiment_opened",
  "sample_started", "sample_completed", "cloud_inquiry", "weekly_preview",
  "challenge_started", "challenge_finished", "challenge_shared", "weekly_cup",
  "launch_planner", "launch_calendar", "space_plus_interest", "space_free_interest",
  "assessment_completed", "assessment_export", "assessment_inquiry"
]);

export function publicSite(origin: string) {
  const host = origin.replace(/^https:\/\//, "");
  if (origin !== "https://" + host) return undefined;
  const canonical = Object.hasOwn(sites, host) ? host : "www." + host;
  return Object.hasOwn(sites, canonical) ? sites[canonical] : undefined;
}

export function publicPage(site: string, path: string): string | undefined {
  if (path === "/") return "/";
  if (site === "intelligence") {
    if (["/weekly", "/academy/sample", "/sample-brief", "/fort-lauderdale-cloud-services"].includes(path)) return path;
    if (/^\/(signals|academy|pricing|contact|follow)$/.test(path)) return path;
    const signal = /^\/signals\/(\d{3})(?:-[a-z0-9-]+)?$/.exec(path);
    if (signal) return "/signals/" + signal[1];
  }
  if (site === "matrix") {
    if (path === "/guides" || path === "/reports/declassified-technologies") return path;
    if (path.startsWith("/guides/") && guides.has(path.slice(8))) return path;
    if (/^\/reports\/declassified-technologies\/20\d{2}-\d{2}-\d{2}$/.test(path)) return path;
  }
  if (site === "trainer" && /^\/(sprint|index|handbook)\.html$/.test(path)) return path;
  if (site !== "intelligence") {
    const section = /^\/(latest|archive|articles|sectors|methodology|reports|sponsor|assessment|audit-report|briefs?|launches|space-weather|viewing-guide|pricing|services|intake)(?:\/|$)/.exec(path);
    if (section) return "/" + section[1];
  }
}

export function publicChannel(value: string) {
  return channels.includes(value) ? value : "other";
}

function source() {
  const utm = new URLSearchParams(location.search).get("utm_source")?.toLowerCase();
  if (utm) return publicChannel(utm === "twitter" ? "x" : utm);
  if (!document.referrer) return "direct";
  let host: string;
  try { host = new URL(document.referrer).hostname; } catch { return "other"; }
  if (/^(.*\.)?(x\.com|twitter\.com|t\.co)$/.test(host)) return "x";
  for (const name of ["facebook", "linkedin", "google", "bing", "rfdelta"]) {
    if (host === name + ".com" || host.endsWith("." + name + ".com")) return name;
  }
  return "other";
}

export function measure(event: string) {
  if (typeof window === "undefined" || !publicEvents.has(event)) return;
  const site = publicSite(location.origin);
  const page = site && publicPage(site, location.pathname);
  if (!page || window.top !== window || navigator.webdriver || navigator.doNotTrack === "1" ||
    ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl) ||
    new URLSearchParams(location.search).has("rf_qa")) return;
  void fetch("https://www.intel.rfdelta.com/api/metrics", {
    method: "POST", mode: "cors", credentials: "omit", keepalive: true, referrerPolicy: "no-referrer",
    body: JSON.stringify({ page, event, channel: source() })
  }).catch(() => { /* Network or content filters must never break the site. */ });
}
