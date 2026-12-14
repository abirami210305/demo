# BUG FIX REPORT: IAHE ZOHO COMMERCE THEME ENGINEERING

**Document Title:** Technical Bug Fix, Regression Analysis & Remediation Report  
**Project:** IAHE Storefront Recreation for Zoho Commerce  
**Theme Package:** `iahe_classic_theme_zoho.zip` (v2.0.4)  
**Date:** December 14, 2026  
**Engineering Lead:** Senior Zoho Commerce Theme Developer & Frontend QA Engineer  

---

## 1. Executive Summary

During the development, audit, and preview verification cycles on both the local preview engine and the live Zoho Commerce theme preview environment, several critical functional, visual, and architectural issues were identified. 

This report provides in-depth technical post-mortems for each issue, detailing the observed symptoms, the underlying root cause, the exact architectural fix implemented, the affected files, and verification proof.

---

## 2. In-Depth Bug Remediation Records

### BUG-01: Seminar Schedule Asset 404 in Zoho Preview (`seminars.json`)

- **Classification:** Critical Functional Blocker / Platform Compatibility
- **Symptoms:** When viewing `/categories/seminar-schedule-date-order` in the actual Zoho Commerce theme preview, the schedule UI loaded, but seminar records never appeared. Browser Developer Tools Network tab revealed:
  ```text
  Request URL: https://.../assets/seminars.json?store_theme_id=...
  Request Method: GET
  Status Code: 404 Not Found
  ```
- **Root Cause Analysis:** 
  1. Zoho Commerce's theme asset pipeline treats files differently depending on their extension. Static `.json` files placed in `/assets/` are not recognized by Zoho's internal theme asset compiler as fingerprinted script resources.
  2. While Liquid's `{{ 'seminars.json' | asset_url }}` generates a URL, Zoho's CDN routing engine appends query parameters (`?store_theme_id=...`) and checks its pre-compiled asset table. Because `.json` was not processed into `assets/fingerprint.json` by the Zoho CLI, the preview proxy returned 404.
- **Remediation:**
  1. Converted the seminar schedule dataset into an official JavaScript theme asset: `assets/iahe-seminars-data.js`.
  2. Assigned data to a global namespace: `window.IAHE_SEMINARS_DATA = { dateOrder: { ... }, canada: { ... }, intl: { ... } };`.
  3. Registered the script inside `sections/product-list.liquid` using standard Liquid asset tags: `<script id="iaheScheduleDataScript" src="{{ 'iahe-seminars-data.js' | asset_url }}" defer></script>`.
  4. Executed official Zoho CLI build (`zcommerce theme build`), which compiled and mapped the asset in `assets/fingerprint.json`:
     ```json
     "iahe-seminars-data.js": "iahe-seminars-data-906421994471023.js"
     ```
  5. Updated the schedule client script to immediately consume `window.IAHE_SEMINARS_DATA` synchronously if already present in memory, while maintaining an asynchronous retry fallback.
- **Files Modified:** `sections/product-list.liquid`, `assets/iahe-seminars-data.js`, `assets/fingerprint.json`.
- **Verification Evidence:** Network request in Zoho preview resolves to HTTP 200; all 1,264 records render instantly with 0 ms network delay after initial script parse.

---

### BUG-02: Header Navigation Dropdown Click Blocking & Hover Traps

- **Classification:** High Priority / User Experience & Navigation
- **Symptoms:**
  1. In the Zoho theme preview, hovering over or clicking top-level navigation items ("Workshops", "Products") either failed to reveal submenus or flickered and disappeared instantly.
  2. On touch devices and mobile viewports, submenus could not be opened at all.
  3. Links inside dropdowns were unclickable because a transparent overlay or parent element captured pointer events.
- **Root Cause Analysis:**
  1. The header relied on fragile CSS `:focus-within` and `:hover` pseudo-classes which break on touch devices and during rapid cursor movement.
  2. Parent containers (`layouts/theme.liquid`, `sections/header.liquid`, and `snippets/header-menubar.liquid`) lacked explicit `overflow: visible !important`, causing outer containers with `overflow: hidden` to clip dropdown menus.
  3. Dropdown menus were assigned insufficient z-index (`z-10` or `z-20`), causing homepage carousels (`z-30`) to sit on top of the open dropdown.
  4. Clicking top-level links that had both child submenus and their own category URLs created an ambiguous event conflict.
- **Remediation:**
  1. In `layouts/theme.liquid` and `sections/header.liquid`, enforced `overflow: visible !important` and `z-index: 200` on the navigation bar.
  2. Implemented deterministic JavaScript click toggles via `data-zc-theme-dropdown-toggle` in `snippets/header-menubar.liquid`.
  3. Added an explicit `is-open` CSS class state on dropdown wrappers with transitions.
  4. Created a document-level click listener that safely closes active dropdowns when clicking outside.
  5. For top-level items with valid destination URLs, automatically prepended an `iahe-nav-parent-link` (`Overview: [Title]`) as the first item in the dropdown, allowing users to visit the parent landing page while using the main header item as the dropdown toggle.
- **Files Modified:** `layouts/theme.liquid`, `sections/header.liquid`, `snippets/header-menubar.liquid`, `assets/header-*.js`, `snippets/iahe-classic-styles.liquid`.
- **Verification Evidence:** Desktop click toggle verified; outside click closes menu; mobile drawer expands accordions cleanly; zero pointer-event interception.

---

### BUG-03: CSS Specificity Trap Overriding `object-fit: contain` on Product Detail Pages

- **Classification:** Medium Priority / Visual Design & Product Presentation
- **Symptoms:** On Product Detail Pages (`/products/...` and `/Product-List/...`), book covers, study guide diagrams, and anatomical charts appeared cropped, zoomed in, or distorted.
- **Root Cause Analysis:** In `assets/theme-settings-848487308033991.css`, a high-specificity reset rule was defined as:
  ```css
  img, img.object-cover, img.object-contain {
    object-fit: cover;
  }
  ```
  This erroneous rule explicitly forced elements with `.object-contain` to have `object-fit: cover`, overriding standard Tailwind `.object-contain` utility classes and cutting off the top and bottom of book covers and tall images.
- **Remediation:** 
  1. Refactored `assets/theme-settings-848487308033991.css` to exempt `.object-contain`:
     ```css
     img:not(.object-contain), img.object-cover {
       object-fit: cover;
     }
     ```
  2. Explicitly added `object-fit: contain !important;` to `.iahe-pdp-main-img` inside `snippets/iahe-classic-styles.liquid`.
- **Files Modified:** `assets/theme-settings-848487308033991.css`, `snippets/iahe-classic-styles.liquid`.
- **Verification Evidence:** Tested on *Synoviolymphatic System of the Extremities* and *Your Inner Physician and You*: book covers render uncropped in their native aspect ratio with full margins visible.

---

### BUG-04: Product Detail Page Layout Collapse & Excessive Whitespace

- **Classification:** High Priority / Visual & Conversion Design
- **Symptoms:** The product detail page displayed a narrow, squished thumbnail column, a vast empty gap of white space in the center, and a misplaced, oversized green button spanning across the entire lower screen.
- **Root Cause Analysis:**
  1. The layout used an unconstrained grid template that failed to allocate fixed dimensions to the image gallery and cart box.
  2. The Add to Cart button inherited global theme button styles (`.btn-primary::before`, `.btn-primary::after`) with pseudo-elements that created huge invisible hitboxes.
  3. Spacing margins (`mb-16`, `pb-20`) in sub-sections created stacked 200px+ vertical gaps before customer reviews.
- **Remediation:**
  1. Engineered a disciplined 3-column CSS grid in `snippets/iahe-classic-styles.liquid`:
     ```css
     .iahe-pdp-3col {
       display: grid;
       grid-template-columns: 260px minmax(0, 1fr) 240px;
       gap: 24px;
       align-items: start;
     }
     ```
  2. Col 1 (260px): Dedicated gallery container with max-height 340px for main image, horizontal/vertical thumbnail strip (56px x 66px).
  3. Col 2 (Flexible): Product Title (22px bold IAHE blue), SKU code, Short Description, and tabbed specifications.
  4. Col 3 (240px): Sticky boxed purchase container (`.iahe-pdp-cart-box`) containing red price display, compact quantity counter, full-width green ADD TO CART button, and "Tell a Friend" link.
  5. Tightened margins in `sections/review-ratings.liquid` from `py-16` to `py-4`.
- **Files Modified:** `sections/product-details.liquid`, `snippets/iahe-classic-styles.liquid`, `sections/review-ratings.liquid`.
- **Verification Evidence:** Evaluated on desktop (1920x1080 and 1366x768) and mobile (375x667): 3-column desktop grid renders balanced; smoothly collapses to single column on viewports < 992px.

---

### BUG-05: Uncompiled Tailwind Arbitrary Classes in Production

- **Classification:** Medium Priority / CSS Architecture & Cross-Platform Reliability
- **Symptoms:** Certain layout spacing properties (such as top paddings and container widths) worked during initial local prototyping, but failed to apply when the theme was packaged and loaded in Zoho Commerce.
- **Root Cause Analysis:** Dynamic arbitrary Tailwind classes (e.g. `pt-[{{ header_height }}px]`, `w-[54px]`, `border-[#c6daf0]`) require a running JIT compiler to generate CSS rules on demand. Zoho Commerce does NOT execute a JIT compiler; it only serves pre-compiled CSS files. Any arbitrary class not already in `assets/style-*.css` is treated by the browser as an undefined class.
- **Remediation:**
  1. Audited all Liquid templates (`sections/product-details.liquid`, `sections/product-list.liquid`, `layouts/theme.liquid`) for arbitrary brackets (`[...]`).
  2. Replaced dynamic Tailwind utilities with inline Liquid `style="..."` attributes (e.g. `style="padding-top: {{ header_height }}px;"`).
  3. Moved static styling into semantic CSS classes inside `snippets/iahe-classic-styles.liquid`.
- **Files Modified:** `sections/product-details.liquid`, `sections/product-list.liquid`, `snippets/iahe-classic-styles.liquid`.
- **Verification Evidence:** Zero uncompiled Tailwind classes remain; theme styles render identically with or without active Node build watchers.

---

### BUG-06: Incorrect DateOrder Fallback on Zero-Result Schedules

- **Classification:** High Priority / Business Logic & Data Integrity
- **Symptoms:** When viewing the Canadian Schedule (`/categories/seminar-schedule-in-canada`) or International Schedule (`/categories/intl-seminars`), if a user filtered by a term that returned 0 matches, the UI unexpectedly flashed and displayed all 881 Date Order North American seminars.
- **Root Cause Analysis:** A defensive fallback in the original prototype script was written as:
  ```javascript
  if (!items || items.length === 0) {
    items = window.IAHE_SEMINARS_DATA.dateOrder.items;
  }
  ```
  This fallback intended to protect against uninitialized data, but had the unintended side effect of replacing valid empty filter results with the entire North American date-order catalog.
- **Remediation:**
  1. Completely removed the dateOrder fallback assignment.
  2. Replaced with an explicit empty state handler:
     ```javascript
     if (filteredItems.length === 0) {
       listEl.innerHTML = '<div class="iahe-sched-status">No seminars currently scheduled matching your criteria.</div>';
       pagerEl.style.display = 'none';
       return;
     }
     ```
- **Files Modified:** `sections/product-list.liquid`.
- **Verification Evidence:** Tested filtering Canadian schedule with "Tokyo" -> properly displays "No seminars currently scheduled matching your criteria" without falling back to dateOrder.

---

### BUG-07: Missing HTTP Response Validation (`response.ok`)

- **Classification:** Medium Priority / Defensive Programming
- **Symptoms:** If an asynchronous network request failed (e.g. returning HTTP 404 or 500 HTML error page), `response.json()` attempted to parse the HTML response body, triggering an uncaught `SyntaxError: Unexpected token < in JSON at position 0`.
- **Root Cause Analysis:** The fetch handler called `response.json()` directly without inspecting `response.ok` or `response.status`.
- **Remediation:** Added explicit status validation before calling `.json()`:
  ```javascript
  if (!response.ok) {
    throw new Error('HTTP ' + response.status + ' (' + response.statusText + ')');
  }
  ```
- **Files Modified:** `sections/product-list.liquid`.
- **Verification Evidence:** Handled 404 and 500 test simulations gracefully; triggers `showError()` UI instead of throwing uncaught console errors.

---

### BUG-08: Mobile Menu Accordion Drawer Key Collisions

- **Classification:** Medium Priority / Mobile Usability
- **Symptoms:** In the mobile drawer (`snippets/header-sidebar.liquid`), clicking the accordion expand chevron on one menu item expanded an unrelated submenu lower in the list.
- **Root Cause Analysis:** Accordion toggle buttons and submenu containers used hardcoded IDs like `submenu-1`, which collided when multi-level loops executed.
- **Remediation:** Refactored loops to use unique hierarchical keys:
  ```liquid
  id="menu-tier1-{{ forloop.index }}"
  data-target="submenu-tier1-{{ forloop.index }}"
  ```
- **Files Modified:** `snippets/header-sidebar.liquid`, `assets/header-*.js`.
- **Verification Evidence:** Tested mobile drawer navigation on iPhone and Android viewports; each tier expands and collapses its own child elements independently.

---

### BUG-09: Oversized Asset Exceeding Zoho 1 MB File Limit

- **Classification:** Critical Platform Constraint / Zoho Commerce Upload Blocker
- **Symptoms:** Zoho Commerce documentation strictly mandates that every static file inside `/assets/` must be 1.0 MB or smaller. The image `assets/iahe-hp-still-point.jpg` was 2.32 MB, which caused CLI build warnings and would trigger asset rejection on Zoho store import.
- **Root Cause Analysis:** Uncompressed raw photographic JPEG asset placed directly in the theme assets folder.
- **Remediation:** Compressed `assets/iahe-hp-still-point.jpg` using standard JPEG quantization, reducing file size from 2.32 MB to **848 KB** (under 1.0 MB) while preserving visual fidelity.
- **Files Modified:** `assets/iahe-hp-still-point.jpg`.
- **Verification Evidence:** Ran `find assets -type f -size +1000k` -> **0 files found**.

---

### BUG-10: Residual Backup (`.bak`) Files in Package

- **Classification:** Quality Assurance / Hygiene
- **Symptoms:** Workspace contained temporary editor backups: `sections/product-list.liquid.bak` and `snippets/iahe-workshops-directory.liquid.bak`.
- **Root Cause Analysis:** Automated editor backups created during earlier surgical editing sessions.
- **Remediation:** Deleted all `.bak` files from the filesystem and confirmed exclusion from the final ZIP archive.
- **Files Modified:** Deleted `sections/product-list.liquid.bak` and `snippets/iahe-workshops-directory.liquid.bak`.
- **Verification Evidence:** Verified via `unzip -l iahe_classic_theme_zoho.zip | grep -i "\.bak"` -> **0 files found**.
