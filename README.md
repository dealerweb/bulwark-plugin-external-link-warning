# external-link-warning (localized fork)

Localized fork of the Bulwark community `External Link Warning` plugin: the
warning dialog (title, message, buttons) and the "trusted" toast are translated
into 17 languages via the manifest `locales` table and `api.i18n.t()`.

Requires **Bulwark 1.7.2+** for in-dialog localization. On older hosts the
plugin still works but falls back to the bundled English strings.

## Install

1. Download the upload-ready ZIP from the latest
   [Release](https://github.com/dealerweb/bulwark-plugin-external-link-warning/releases/latest)
   — the asset named `external-link-warning-<version>.zip`.
2. In Bulwark: **Admin → Plugins → Upload Plugin** → pick the ZIP.

> The release also offers GitHub's auto-generated "Source code (zip)". Prefer
> the attached `external-link-warning-<version>.zip` asset: it contains only
> `manifest.json` + `index.js` at the root, which Bulwark's upload validator
> accepts (`.md` files are rejected).

## Languages

en, de, cs, da, es, fr, it, ja, ko, lv, nl, pl, pt, ru, tr, uk, zh

## Configuration

- **Admin** (`configSchema.trustedDomains`): a shared trusted-domain list — links
  to these domains never trigger the warning.
- **Per-user** (`settingsSchema`): a personal trusted-domain list plus a toggle to
  remember per-session "continue anyway" choices.

## Notes

This is a **fork**. When the upstream plugin updates, re-apply the localization
(the `tr()`/`api.i18n.t()` wiring in `index.js` and the `locales` table in
`manifest.json`). Contributing i18n upstream would be the cleaner long-term fix.
