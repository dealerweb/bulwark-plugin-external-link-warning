# external-link-warning (localized fork)

Localized fork of the Bulwark community `External Link Warning` plugin: the
warning dialog (title, message, buttons), the "Always trust" question, the
"trusted" toast and the per-user settings are translated into all 34 languages
Bulwark offers, via the manifest `locales` table and `api.i18n.t()`.

Requires **Bulwark 1.21.2+**, the first version with the `links:check`
permission; older versions refuse the upload. "Always trust" outlasts a
sign-out from Bulwark 1.22.0 on, with settings sync (see Notes).

## Install

1. Download the upload-ready ZIP from the latest
   [Release](https://github.com/dealerweb/bulwark-plugin-external-link-warning/releases/latest),
   the asset named `external-link-warning-<version>.zip`.
2. In Bulwark: **Admin → Plugins → Upload Plugin** → pick the ZIP.

> The release also offers GitHub's auto-generated "Source code (zip)". Prefer
> the attached `external-link-warning-<version>.zip` asset: it contains only
> `manifest.json` + `index.js` at the root, which Bulwark's upload validator
> accepts (`.md` files are rejected).

## Languages

en, de, ar, ca, cs, da, el, es, et, fa, fr, he, hu, it, ja, ko, lv, mn, nb, nl,
nn, pl, pt, ro, ru, sk, sl, sv, th, tr, uk, vi, zh, zh-TW

Each language addresses the user the way Bulwark does in it: German with "Sie",
Portuguese as in Brazil.

## Configuration

- **Admin** (`configSchema.trustedDomains`): a shared trusted-domain list; links
  to these domains never trigger the warning.
- **Per-user** (`settingsSchema`): a personal trusted-domain list plus a toggle
  that offers "Always trust" after you continue to an unknown domain; only that
  button remembers the domain, with the account's synced settings (see Notes).

## Notes

This is a **fork**. When the upstream plugin updates, re-apply the localization
(the `tr()`/`api.i18n.t()` wiring in `index.js` and the `locales` table in
`manifest.json`). v1.3.1 carries the two fixes of upstream 1.3.0: the dialogs
run outside the hook, so the host's hook timeout can no longer open the link
while the user is deciding, and "Continue" no longer trusts the domain on its
own. Contributing i18n upstream would be the cleaner long-term fix.

v1.4.0 keeps "Always trust" with the account's synced settings: one plugin
storage key per domain, set with `{ sync: true }` (Bulwark 1.22.0+). Since
Bulwark 1.11.1 a sign-out deletes a plugin's storage, so the domains were gone
after every sign-in. With settings sync on (`SETTINGS_SYNC_ENABLED`) they now
come back with the next sign-in and reach every browser of the account;
without it they last until the sign-out, as before. The list 1.3.1 kept in the
browser moves over at the first start. The manifest now declares
`links:check`: Bulwark grants it to this plugin id without the declaration
only until a release declares it.

v1.5.0 covers all 34 Bulwark languages and translates the per-user settings:
Bulwark (1.15.0+) shows a setting's label or description translated when that
English text is a key in the plugin's `locales`. German now uses "Sie" and
Portuguese is Brazilian, like Bulwark's own texts. The "Warn even when sender
domain matches" toggle is gone: the link hook never learns the sender, so it
had no effect. The "Always trust" button no longer names the domain (the title
and the text do), so both buttons fit on one line: Bulwark's dialog buttons
have a fixed height, and a label that wraps fills it.
