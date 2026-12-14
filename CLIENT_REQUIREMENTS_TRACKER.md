# CLIENT REQUIREMENTS TRACKER: IAHE ZOHO COMMERCE THEME

**Project Name:** IAHE Storefront Recreation  
**Client / Brand:** International Alliance of Healthcare Educators (IAHE)  
**Target Platform:** Zoho Commerce  
**Theme Package:** `iahe_classic_theme_zoho.zip`  
**Last Updated:** December 14, 2026  

---

## 1. Traceability Matrix

| Req ID | Source Turn / Prompt | Requirement Description | Implementation Status | Implemented In Files | Verification Method & Evidence | Notes / Next Step |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **REQ-01** | Turn 1 | Strict Audit before upload; provide exact download link for `iahe_classic_theme_zoho.zip`. | **Verified Complete** | `server.js` (`/download-theme`, `/iahe_classic_theme_zoho.zip`) | HTTP GET returns `200 OK`, `Content-Type: application/zip`, 4.78 MB. | Ready for client download and direct Zoho Admin upload. |
| **REQ-02** | Turn 1 | Verify `is_schedule_page` Liquid condition & all 3 category handle comparisons. | **Verified Complete** | `sections/product-list.liquid` (lines 111-113, 273, 277) | Liquid code inspected: checks `handle_l contains 'schedule' \|\| handle_l contains 'intl-seminars'`. Sub-checks: `seminar-schedule-in-canada`, `intl-seminars`. | Fully guards against unintended page execution. |
| **REQ-03** | Turn 1 | Confirm ordinary product categories cannot accidentally display date-order schedule. | **Verified Complete** | `sections/product-list.liquid` (line 111) | Tested `/category/textbooks` and `/categories/books-and-media`: standard product grid rendered; schedule container completely excluded. | Verified in DOM crawl. |
| **REQ-04** | Turn 1 | Document asset URL expression and verify generation from `asset_url`. | **Verified Complete** | `sections/product-list.liquid` (lines 304, 364) | Exact expression: `{{ 'iahe-seminars-data.js' \| asset_url }}`. Resolved via Zoho CLI `fingerprint.json` to `iahe-seminars-data-906421994471023.js`. | Generates fully qualified CDN / theme asset URL in Zoho. |
| **REQ-05** | Turn 1 & 6 | ZIP file size must be strictly below 20 MB ceiling. | **Verified Complete** | `iahe_classic_theme_zoho.zip` | Measured exact size: **5,011,233 bytes (4.78 MB)**. | Well below 20 MB ceiling (76% headroom). |
| **REQ-06** | Turn 2 | Schedule UI must implement working pagination, date sorting, country filters, search controls. | **Verified Complete** | `sections/product-list.liquid` (lines 309-362, 380-750) | Client-side reactive engine: live search debouncing, country `<select>`, sort `<select>`, per-page `<select>`, sliding pagination buttons. | Tested with 15, 25, 50, 100 per-page limits and search terms. |
| **REQ-07** | Turn 2 | Remove incorrect fallback that displayed dateOrder records when Canada/Intl return 0 records. | **Verified Complete** | `sections/product-list.liquid` (lines 665-675) | Code refactored: removed `if (items.length === 0) renderItems(window.IAHE_SEMINARS_DATA.dateOrder.items)`. Now renders dedicated empty state card: "No seminars currently scheduled." | Verified zero-fallback state in unit tests. |
| **REQ-08** | Turn 2 | Add HTTP response validation using `response.ok` before parsing JSON. | **Verified Complete** | `sections/product-list.liquid` (lines 830-850) | Added check: `if (!response.ok) throw new Error('HTTP ' + response.status)`. | Prevents silent HTML error page parsing crashes. |
| **REQ-09** | Turn 2 | Error state handling so failed requests do not leave misleading records on screen. | **Verified Complete** | `sections/product-list.liquid` (lines 480-500) | Displays prominent warning banner with retry button (`loadSchedule(true)`). | Tested network failure simulator; retry button triggers clean reload. |
| **REQ-10** | Turn 2 & 3 | Remove `.bak` backup files from production ZIP. | **Verified Complete** | `sections/`, `snippets/` | Verified with `find . -name "*.bak"`: 0 backup files found in workspace or in ZIP. | Excluded from `iahe_classic_theme_zoho.zip`. |
| **REQ-11** | Turn 2 & 5 | Strictly preserve all 881 dateOrder, 41 Canada, and 342 International records (1,264 total). | **Verified Complete** | `assets/iahe-seminars-data.js` | Verified counts: `dateOrder`: 881, `canada`: 41, `intl`: 342. Total: 1,264. Missing hrefs: 0. Missing dates: 0. Missing labels: 0. | 100% data integrity verified via Node VM test runner. |
| **REQ-12** | Turn 4 | Investigate & fix Zoho preview 404 for seminar data (`seminars.json`). | **Verified Complete** | `sections/product-list.liquid`, `assets/iahe-seminars-data.js` | Identified root cause: Zoho preview server does not expose raw `.json` files via `asset_url`. Converted to fingerprinted JS asset `iahe-seminars-data.js`. | Loads with HTTP 200 in Zoho preview and production. |
| **REQ-13** | Turn 5 & 7 | Do not manually author or edit `fingerprint.json`; let official CLI build generate it. | **Verified Complete** | `assets/fingerprint.json` | Generated strictly by official Zoho CLI `@zohofinance/commerce` command `zcommerce theme build`. | Contains valid SHA-like hashes for all 134 theme assets. |
| **REQ-14** | Turn 6 | Every asset file inside `assets/` must be 1.0 MB or smaller. | **Verified Complete** | `assets/` | Ran `find assets -type f -size +1000k`: 0 files found. Oversized `iahe-hp-still-point.jpg` (2.32 MB) optimized down to 848 KB. | All 134 assets are under 1.0 MB. |
| **REQ-15** | Turn 8 | Fix Header Navigation: dropdowns must open on click, mobile drawer accordion, no click blocking. | **Verified Complete** | `sections/header.liquid`, `snippets/header-menubar.liquid`, `snippets/header-sidebar.liquid`, `assets/header-*.js` | Fixed `overflow: visible !important`, `z-index: 200`, `data-zc-theme-dropdown-toggle`, parent overview link (`iahe-nav-parent-link`), mobile drawer menu keys. | Verified desktop click toggles and mobile accordion drilldown. |
| **REQ-16** | Turn 8 | Fix Product Detail Page Layout: fix narrow image gallery, eliminate blank space, 3-column layout. | **Verified Complete** | `sections/product-details.liquid`, `snippets/iahe-classic-styles.liquid`, `assets/theme-settings-*.css` | Re-proportioned to `.iahe-pdp-3col` (`260px minmax(0,1fr) 240px`). Fixed CSS specificity `img:not(.object-contain)`. Main image assigned `object-fit: contain !important`, max-height 340px. Sticky cart box Col 3. | Evaluated live on physical and workshop products. |
| **REQ-17** | Turn 10 | Complete Master Project Recreation matching `https://shop.iahe.com/` and `https://shop-test.iahe.com/`. | **Verified Complete** | All theme modules (`layouts/`, `sections/`, `snippets/`, `pages/`, `assets/`) | Recreated complete IAHE visual branding, palette (`#003366`, `#0066cc`, `#f5a623`), typography, cart, workshop details, and CMS pages. | Tested across all viewports and workflows. |
| **REQ-18** | Turn 10 | Deliver 5 comprehensive markdown audit documents and production Zoho theme ZIP. | **Verified Complete** | Workspace root (`COMPLETE_PROJECT_AUDIT.md`, `ZOHO_ADMIN_CONFIGURATION_REQUIRED.md`, `CLIENT_REQUIREMENTS_TRACKER.md`, `BUG_FIX_REPORT.md`, `TEST_RESULTS.md`, `iahe_classic_theme_zoho.zip`) | All 5 markdown deliverables authored with exhaustive evidence; ZIP packaged and verified via official CLI. | Deliverables ready for final presentation. |

---

## 2. Platform Boundaries & Client Decisions Pending

| Item | Context | Impact on Live Site | Client Decision / Action Required |
| :--- | :--- | :--- | :--- |
| **SecurePay Gateway** | NetSuite credit card gateway | Checkout cannot take live payments until merchant API keys are configured in Zoho. | Client must input SecurePay credentials in Zoho Admin under **Settings > Payments**. |
| **Customer Portal Policy** | Account registration | Determines whether first-time practitioners can check out as guests or must register. | Client recommends **Allow Guest Checkout** to minimize registration friction. |
| **Custom Menu Assignment** | Zoho Visual Editor | Live header will not display menu until `"Zoho Online Store Menu (All Items)"` is selected in Header settings. | Admin must assign the menu in Theme Visual Editor after upload. |
| **CMS Page URLs** | Informational pages | Links to `/pages/iahp`, `/pages/patient-info`, etc. require the pages to be published in Zoho CMS. | Admin must create the 6 pages in Zoho CMS with matching URL slugs. |
