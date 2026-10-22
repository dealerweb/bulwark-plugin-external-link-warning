# external-link-warning (localized fork)

Localized fork of the Bulwark community `External Link Warning` plugin: the
warning dialog (title, message, buttons) the "Always trust" question and the "trusted" toast are translated
into 17 languages via the manifest `locales` table and `api.i18n.t()`.

Requires **Bulwark 1.7.2+** for in-dialog localization. On older hosts the
plugin still works but falls back to the bundled English strings.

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

en, de, cs, da, es, fr, it, ja, ko, lv, nl, pl, pt, ru, tr, uk, zh

## Configuration

- **Admin** (`configSchema.trustedDomains`): a shared trusted-domain list; links
  to these domains never trigger the warning.
- **Per-user** (`settingsSchema`): a personal trusted-domain list plus a toggle
  that offers "Always trust" after you continue to an unknown domain; only that
  button remembers the domain on this device.

## Notes

This is a **fork**. When the upstream plugin updates, re-apply the localization
(the `tr()`/`api.i18n.t()` wiring in `index.js` and the `locales` table in
`manifest.json`). v1.3.1 carries the two fixes of upstream 1.3.0: the dialogs
run outside the hook, so the host's hook timeout can no longer open the link
while the user is deciding, and "Continue" no longer trusts the domain on its
own. Contributing i18n upstream would be the cleaner long-term fix.
