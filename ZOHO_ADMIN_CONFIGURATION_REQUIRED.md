# ZOHO COMMERCE ADMIN CONFIGURATION GUIDE: IAHE STOREFRONT

**Document Purpose:** Complete operational guide for Zoho Commerce administrators and store owners.  
**Theme:** IAHE Classic Theme (`iahe_classic_theme_zoho.zip`)  
**Theme Version:** 2.0.4  
**Date:** December 14, 2026  
**Audience:** E-Commerce Managers, Store Administrators, Zoho Implementation Partners  

---

## 1. Overview & Rationale

While the theme files (`iahe_classic_theme_zoho.zip`) define all HTML structures, Liquid templates, responsive styles, and interactive JavaScript modules, Zoho Commerce is a SaaS platform where catalog taxonomy, business logic, customer accounts, payment gateways, and shipping rules are configured strictly within the **Zoho Commerce Admin Dashboard**.

Uploading the theme ZIP alone will not populate products, navigation menus, or payment credentials. This document details every administrative configuration required to make the live storefront (`https://shop-test.iahe.com/` and `https://shop.iahe.com/`) 100% operational.

---

## 2. Admin Configuration Checklist

| # | Domain Area | Admin Navigation Path | Priority | Requires Client Approval? |
| :- | :--- | :--- | :--- | :--- |
| **1** | **Global Navigation Menu** | Visual Editor > Menus | **CRITICAL** | Yes (Hierarchy confirmation) |
| **2** | **Category Tree & Taxonomies** | Products > Categories | **CRITICAL** | Yes (Handle naming check) |
| **3** | **Featured Collections** | Products > Collections | **HIGH** | No (Standard setup) |
| **4** | **Custom CMS Pages** | Visual Editor > Pages | **HIGH** | Yes (Content sign-off) |
| **5** | **Customer Portal & Auth** | Settings > Customer Portal | **HIGH** | Yes (Policy choice) |
| **6** | **Payment Gateway (SecurePay)** | Settings > Payments | **CRITICAL** | Yes (Merchant credentials) |
| **7** | **Checkout & Guest Checkout** | Settings > Preferences > Checkout | **HIGH** | Yes (Business policy) |
| **8** | **Shipping & Tax Zones** | Settings > Shipping & Taxes | **MEDIUM** | Yes (Rates & tax rules) |
| **9** | **Product Custom Attributes** | Settings > Product Attributes | **HIGH** | No (Standard course specs) |

---

## 3. Detailed Step-by-Step Configuration

### 3.1. Navigation Menu Configuration

The theme's header navigation (`sections/header-group.json` and `sections/header.liquid`) is linked to a menu named `"Zoho Online Store Menu (All Items)"`.

- **Zoho Admin Navigation Path:** `Visual Editor` > `Menus` > `Add Menu` (or edit existing)
- **Menu Title:** `Zoho Online Store Menu (All Items)`
- **Menu Hierarchy to Construct:**

```text
├── Workshops (URL: /collections/workshops or #)
│   ├── Seminar Schedules
│   │   ├── Date Order Schedule (URL: /categories/seminar-schedule-date-order)
│   │   ├── Canada Schedule (URL: /categories/seminar-schedule-in-canada)
│   │   └── International Schedule (URL: /categories/intl-seminars)
│   ├── CranioSacral Therapy (URL: /categories/craniosacral-therapy)
│   │   ├── CS1 - CranioSacral Therapy 1 (URL: /categories/craniosacral-therapy-1-cs1)
│   │   ├── CS2 - CranioSacral Therapy 2 (URL: /categories/craniosacral-therapy-2-cs2)
│   │   ├── SER1 - SomatoEmotional Release 1 (URL: /categories/somatoemotional-release-1-ser1)
│   │   ├── SER2 - SomatoEmotional Release 2 (URL: /categories/somatoemotional-release-2-ser2)
│   │   └── ADV1 - Advanced CranioSacral Therapy (URL: /categories/advanced-craniosacral-therapy-adv1)
│   ├── Visceral Manipulation (URL: /categories/visceral-manipulation)
│   │   ├── VM1 - Abdomen 1 (URL: /categories/abdomen-1-vm1)
│   │   ├── VM2 - Abdomen 2 (URL: /categories/abdomen-2-vm2)
│   │   ├── VM3 - The Pelvis (URL: /categories/the-pelvis-vm3)
│   │   ├── VM4 - The Thorax (URL: /categories/the-thorax-vm4)
│   │   └── VM5 - Manual Thermal Evaluation (URL: /categories/manual-thermal-evaluation-vm5)
│   ├── Neural Manipulation (URL: /categories/neural-manipulation)
│   │   ├── NM1 - Neuromeningeal Manipulation (URL: /categories/neuromeningeal-manipulation-nm1)
│   │   ├── NM2 - Peripheral Nerve (Upper Body) (URL: /categories/peripheral-nerve-upper-nm2)
│   │   ├── NM3 - Peripheral Nerve (Lower Body) (URL: /categories/peripheral-nerve-lower-nm3)
│   │   └── NM4 - Cranial Nerve Manipulation (URL: /categories/cranial-nerve-nm4)
│   ├── Additional Modalities
│   │   ├── New Manual Articular Approach (URL: /categories/new-manual-articular-approach)
│   │   ├── Total Body Modification (URL: /categories/total-body-modification)
│   │   ├── Lymph Drainage Therapy (URL: /categories/lymph-drainage-therapy)
│   │   └── Zero Balancing (URL: /categories/zero-balancing)
│   └── Seminar Locator (URL: /pages/course-search)
├── Products (URL: /collections/all)
│   ├── Textbooks & Pocket Guides (URL: /categories/textbooks)
│   ├── Study Guides & Tri-Folds (URL: /categories/study-guides)
│   ├── Anatomical Charts & Posters (URL: /categories/charts-and-posters)
│   ├── Videos & Audio Downloads (URL: /categories/videos-and-audio)
│   └── Starter Kits & Tools (URL: /categories/starter-kits)
├── IAHP (URL: /pages/iahp)
│   ├── About IAHP (URL: /pages/iahp)
│   ├── Medallion Membership (URL: /products/iahp-medallion-membership)
│   └── Practitioner Directory (URL: /pages/iahp#directory)
├── Patient Info (URL: /pages/patient-info)
│   ├── Finding a Practitioner (URL: /pages/patient-info#find)
│   └── What is CranioSacral Therapy? (URL: /pages/patient-info#cst)
├── Distributors (URL: /pages/international-distributors)
└── Core-Paks (URL: /pages/core-paks)
```

- **Verification Check:** Confirm that when saved, the menu is selected in the Header Section Settings (`sections/header-group.json` > `header` > `menu`).

---

### 3.2. Categories & Slug Rules

Categories must be created in Zoho Admin with exact handle slugs so that theme Liquid conditions (`is_schedule_page`, `is_workshop_context`) match correctly.

- **Zoho Admin Navigation Path:** `Products` > `Categories` > `New Category`
- **Critical Category Handles:**
  1. **Seminar Schedule Date Order:** Handle must be `seminar-schedule-date-order` (Name: `Seminar Schedule - Date Order`).
  2. **Canada Seminar Schedule:** Handle must be `seminar-schedule-in-canada` (Name: `Seminar Schedule - Canada`).
  3. **International Seminar Schedule:** Handle must be `intl-seminars` or `seminar-schedule-international` (Name: `International Seminars`).
  4. **Workshops Root:** Handle must be `workshops` or `workshop-curriculums` (Category Type: Workshop).
  5. **Textbooks:** Handle: `textbooks`.
  6. **Study Guides:** Handle: `study-guides`.
  7. **Charts & Posters:** Handle: `charts-and-posters`.
- **Category Template Assignment:** For all categories, ensure the assigned page template is `category.json` (or default category template).

---

### 3.3. Featured Collections Configuration

The homepage (`pages/index.json`) relies on standard Zoho Collections to display featured carousels and showcase products.

- **Zoho Admin Navigation Path:** `Products` > `Collections` > `New Collection`
- **Required Collections:**
  1. **Featured Products:**
     - **Title:** `Featured Products`
     - **Handle / Slug:** `featured-products`
     - **Assignment:** Add 4 to 8 top-selling items (e.g. *Synoviolymphatic System of the Extremities*, *Manual Therapy Approach to the Brain*, *Your Inner Physician and You*, *Fascia Wall Chart*).
  2. **New Releases (Optional):** Handle `new-releases`.
  3. **Core-Pak Bundles (Optional):** Handle `core-pak-bundles`.

---

### 3.4. CMS Content Pages Configuration

The theme references several dedicated informational pages. These must be published in Zoho Admin so that the URLs resolve with HTTP 200 rather than falling through to a 404 page.

- **Zoho Admin Navigation Path:** `Visual Editor` > `Pages` > `Add Page`
- **Pages to Publish:**

| Page Title | Target URL Slug | Recommended Template | Key Content Required |
| :--- | :--- | :--- | :--- |
| **IAHP Association** | `iahp` (`/pages/iahp`) | `page` | Medallion Membership benefits, discounts on seminars, listing in Find a Practitioner directory. |
| **Patient Information** | `patient-info` (`/pages/patient-info`) | `page` | Clinical introductions to modalities, patient expectations, practitioner locator search link. |
| **International Distributors** | `international-distributors` (`/pages/international-distributors`) | `page` | Comprehensive international directory of educational partners by country/continent. |
| **Seminar Locator** | `course-search` (`/pages/course-search`) | `page` | Search instructions, quick links to Date Order, Canada, and International schedules. |
| **Core-Pak Savings** | `core-paks` (`/pages/core-paks`) | `page` | Multi-course tuition discount packages ($200-$400 savings), financing/payment plans. |
| **Video Format Guide** | `video-format-guide` (`/pages/video-format-guide`) | `page` | Streaming requirements, DVD/MP4 format technical specifications and compatibility notes. |

---

### 3.5. Customer Portal & Account Settings

To allow healthcare practitioners to manage their course registrations and view past CEU receipts:

- **Zoho Admin Navigation Path:** `Settings` > `Customer Portal` > `General Settings`
- **Required Settings:**
  - **Enable Customer Portal:** Toggle **ON** (`Enabled`).
  - **Registration Policy:** Set to **Open to All** (allows any visitor to create an account during registration or checkout).
  - **Portal URL:** Verify the sub-domain or custom domain mapping (e.g. `shop.iahe.com/portal`).
  - **Profile Fields:** Enable *First Name*, *Last Name*, *Email*, *Phone Number*, *Billing Address*, *Shipping Address*.
  - **Custom Profile Field (Recommended):** Add `License / Certification Number` and `State of Licensure` for CEU verification.

---

### 3.6. Payment Gateway Configuration (SecurePay)

The original IAHE website processed credit card payments through SecurePay. Zoho Commerce provides direct payment gateway integrations.

- **Zoho Admin Navigation Path:** `Settings` > `Payments` > `Payment Gateways`
- **Configuration Steps:**
  1. Click **Set Up** on your merchant provider (e.g. **SecurePay / Authorize.Net / Stripe / PayPal**).
  2. Enter **Merchant ID**, **API Login ID**, and **Transaction Key**.
  3. **Mode:** Start in **Test Mode / Sandbox** to perform end-to-end checkout verification.
  4. **Accepted Cards:** Visa, MasterCard, American Express, Discover.
  5. Once test transactions succeed, switch to **Live Mode**.
- **Important Note:** Theme files cannot store credit card credentials. Payment processing is executed securely via Zoho Commerce's PCI-DSS compliant checkout iframe.

---

### 3.7. Checkout & Guest Checkout Settings

- **Zoho Admin Navigation Path:** `Settings` > `Preferences` > `Checkout`
- **Required Settings:**
  - **Guest Checkout:** Set to **Allow Guest Checkout** (Crucial to prevent abandoned workshop registrations from first-time practitioners).
  - **Customer Accounts:** Set to **Optional** (give users the choice to create an account during the order flow).
  - **Checkout Type:** **One-Page Checkout** (Recommended for lower abandonment rates) or **Multi-Step Checkout**.
  - **Required Fields:**
    - *Full Name:* Required
    - *Phone Number:* Required (used for urgent seminar venue changes or weather alerts)
    - *Company / Practice Name:* Optional
    - *Address Line 2:* Optional
  - **Order Confirmation Email:** Verify that automated receipt emails are enabled with order summary and course details.

---

### 3.8. Shipping Rules & Sales Tax

- **Zoho Admin Navigation Path:** `Settings` > `Shipping` and `Settings` > `Taxes`
- **Shipping Rules:**
  - **Workshops / Digital Media:** Ensure workshop products have `"Requires Shipping": false` or weight set to `0`, so shipping charges are not applied to registrations!
  - **Physical Books & Charts:** Create Domestic Shipping Zones:
    - *Standard Media Mail:* Flat rate (e.g. $6.95)
    - *Priority Mail:* Calculated or flat rate (e.g. $14.95)
    - *International Shipping:* Carrier-calculated or tiered rate.
- **Tax Rules:**
  - Enable automated tax calculation via Zoho Tax integration or set state-specific tax rates (e.g., Florida 7.0% for products shipped to FL addresses).
  - Note: Tuition/seminars in many US states are exempt from sales tax; configure tax classes accordingly.

---

### 3.9. Product Specification Groups (Course Dates, Location, CEUs)

To display the rich structured course details on workshop pages (dates, venue, CEUs, prerequisites):

- **Zoho Admin Navigation Path:** `Settings` > `Product Attributes` (or `Specifications`)
- **Specification Group Title:** `Course Details` (or `Workshop Information`)
- **Attributes to Define:**
  1. `Course Dates` (Text / Date Range)
  2. `Location` (Text, e.g. City, State / Country)
  3. `CEU Contact Hours` (Text / Number, e.g. 24 Contact Hours / CEUs)
  4. `Prerequisite Course` (Text, e.g. CS1 or none)
  5. `Instructor / Faculty` (Text)
  6. `Accreditation Boards` (Text, e.g. NCBTMB, Florida CE Broker)

---

## 4. Verification & Sign-Off Checklist

Before announcing the new storefront to healthcare practitioners, complete this sign-off checklist:

- [ ] Navigation menu matches the complete IAHE hierarchy.
- [ ] Category handles match `seminar-schedule-date-order`, `seminar-schedule-in-canada`, and `intl-seminars`.
- [ ] Featured Products collection populated with at least 4 physical products.
- [ ] All 6 CMS pages (`iahp`, `patient-info`, `international-distributors`, `course-search`, `core-paks`, `video-format-guide`) are created and published.
- [ ] Guest checkout is enabled and verified in testing.
- [ ] Payment gateway test transaction completes with test credit card.
- [ ] Workshop products have `Requires Shipping = false` verified in checkout.
- [ ] Customer confirmation email templates review completed by IAHE office.
