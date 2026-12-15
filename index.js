"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.js
var index_exports = {};
__export(index_exports, {
  activate: () => activate,
  hooks: () => hooks
});
module.exports = __toCommonJS(index_exports);
// English fallback strings, used when the host doesn't expose api.i18n
// (older Bulwark) or has no translation for the active locale.
var EN_FALLBACK = {
  dialogTitle: "Open external link?",
  dialogMessage: "You're about to visit {hostname}.\n\n{href}\n\nThis domain isn't on your trusted list. Only continue if you recognise it.",
  confirmLabel: "Continue",
  cancelLabel: "Cancel",
  trustTitle: "Trust {hostname} from now on?",
  trustMessage: "Links to {hostname} and its subdomains will open without this warning.",
  trustConfirm: "Always trust {hostname}",
  trustCancel: "Just this once",
  trustedAdded: "Added to trusted domains"
};
function tr(key, vars) {
  var s = null;
  try {
    if (pluginApi && pluginApi.i18n && typeof pluginApi.i18n.t === "function") {
      s = pluginApi.i18n.t(key, vars);
    }
  } catch (e) { s = null; }
  if (s == null || s === key) s = EN_FALLBACK[key] || key;
  if (vars && typeof s === "string") {
    for (var k in vars) s = s.split("{" + k + "}").join(String(vars[k]));
  }
  return s;
}
function parseDomains(input) {
  if (!input) return [];
  if (Array.isArray(input)) {
    return input.map((d) => normaliseDomain(String(d))).filter(Boolean);
  }
  return String(input).split(/[\s,;]+/).map(normaliseDomain).filter(Boolean);
}
function normaliseDomain(raw) {
  let d = String(raw).trim().toLowerCase();
  if (!d) return "";
  d = d.replace(/^\*\./, "");
  d = d.replace(/^https?:\/\//, "");
  d = d.replace(/\/.*$/, "");
  return d;
}
function hostnameFromHref(href) {
  try {
    const url = new URL(href);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return url.hostname.toLowerCase();
  } catch {
    return "";
  }
}
function isTrusted(hostname, list) {
  if (!hostname) return false;
  for (const d of list) {
    if (!d) continue;
    if (hostname === d) return true;
    if (hostname.endsWith("." + d)) return true;
  }
  return false;
}
var pluginApi = null;
var cachedAdminDomains = [];
var adminFetched = false;
var adminFetchPromise = null;
// "Always trust" keeps one synced key per domain (api.storage with
// { sync: true }, Bulwark 1.22+). Bulwark deletes a plugin's storage when the
// account signs out; with settings sync on, the synced keys come back with the
// next sign-in and reach the account's other browsers. One key per domain lets
// two browsers add domains at the same time without overwriting each other,
// and leaves each domain removable on its own.
var TRUST_PREFIX = "trust:";
// Up to 1.3.1 the list lived under this one key, in this browser only.
var LEGACY_KEY = "localTrusted";
function fetchAdminDomains() {
  if (adminFetched) return Promise.resolve(cachedAdminDomains);
  if (adminFetchPromise) return adminFetchPromise;
  adminFetchPromise = (async () => {
    try {
      const value = await pluginApi.admin.getConfig("trustedDomains");
      cachedAdminDomains = parseDomains(value);
    } catch (err) {
      pluginApi.log.warn("Could not load admin trusted-domains list", err);
      cachedAdminDomains = [];
    } finally {
      adminFetched = true;
    }
    return cachedAdminDomains;
  })();
  return adminFetchPromise;
}
// Read on every link: the synced keys arrive with the sign-in, possibly after
// the plugin started, and the account's other browsers add to them.
async function readTrusted() {
  try {
    const keys = (await pluginApi.storage.keys()) || [];
    const domains = keys.filter((key) => typeof key === "string" && key.startsWith(TRUST_PREFIX)).map((key) => key.slice(TRUST_PREFIX.length));
    if (keys.includes(LEGACY_KEY)) {
      const legacy = await pluginApi.storage.get(LEGACY_KEY);
      if (Array.isArray(legacy)) domains.push(...legacy.filter((d) => typeof d === "string" && d));
    }
    return domains;
  } catch (err) {
    pluginApi.log.warn("Could not read the trusted domains", err);
    return [];
  }
}
async function getTrustedList() {
  const userDomains = parseDomains(pluginApi.plugin.settings.trustedDomainsCsv);
  const adminDomains = await fetchAdminDomains();
  const alwaysTrusted = await readTrusted();
  return [.../* @__PURE__ */ new Set([...adminDomains, ...userDomains, ...alwaysTrusted])];
}
async function remember(domain) {
  const key = TRUST_PREFIX + domain;
  try {
    await pluginApi.storage.set(key, true, { sync: true });
    return true;
  } catch (err) {
    pluginApi.log.warn("Could not sync the trusted domain, keeping it in this browser", err);
  }
  // Synced plugin storage is full (16 KB per plugin): this browser at least.
  try {
    await pluginApi.storage.set(key, true);
    return true;
  } catch (err) {
    pluginApi.log.warn("Could not remember the trusted domain", err);
    return false;
  }
}
async function addLocalTrust(domain) {
  if (!domain) return;
  if ((await readTrusted()).includes(domain)) return;
  if (await remember(domain)) pluginApi.toast.success(tr("trustedAdded"));
}
async function migrateLegacy() {
  const legacy = await pluginApi.storage.get(LEGACY_KEY);
  if (!Array.isArray(legacy)) return;
  let moved = true;
  for (const domain of legacy) {
    if (typeof domain === "string" && domain && !(await remember(domain))) moved = false;
  }
  if (moved) await pluginApi.storage.remove(LEGACY_KEY);
}
async function confirmAndOpen(href, target, hostname) {
  const proceed = await pluginApi.ui.confirm({
    title: tr("dialogTitle"),
    message: tr("dialogMessage", { hostname, href }),
    confirmLabel: tr("confirmLabel"),
    cancelLabel: tr("cancelLabel")
  });
  if (!proceed) return;
  // "Continue" opens the link once; only the follow-up's own button
  // remembers the domain.
  if (pluginApi.plugin.settings.rememberLocalChoices !== false) {
    const always = await pluginApi.ui.confirm({
      title: tr("trustTitle", { hostname }),
      message: tr("trustMessage", { hostname }),
      confirmLabel: tr("trustConfirm", { hostname }),
      cancelLabel: tr("trustCancel")
    });
    if (always) await addLocalTrust(hostname);
  }
  await pluginApi.ui.openExternalUrl(href, target || "_blank");
}
async function activate(api) {
  pluginApi = api;
  fetchAdminDomains().catch(() => {
  });
  migrateLegacy().catch((err) => {
    api.log.warn("Could not move the trusted domains to synced storage", err);
  });
  api.log.info("External Link Warning plugin activated");
}
var hooks = {
  async onBeforeExternalLink(ctx) {
    if (!pluginApi || !ctx?.href) return;
    const hostname = hostnameFromHref(ctx.href);
    if (!hostname) return;
    const trusted = await getTrustedList();
    if (isTrusted(hostname, trusted)) return;
    // Stop the host's navigation right away and ask on our own: awaiting the
    // dialogs here would let the host's hook timeout open the link while the
    // user is still deciding.
    confirmAndOpen(ctx.href, ctx.target, hostname).catch((err) => {
      pluginApi.log.warn("External link dialog failed", err);
    });
    return false;
  }
};
