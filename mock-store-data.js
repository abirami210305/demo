'use strict';

function formatMoney(amount) {
  const num = Number(amount) || 0;
  return '$' + num.toFixed(2);
}

function makeProduct({
  id,
  handle,
  title,
  subtitle_italic = '',
  short_description,
  description,
  price,
  label_price = null,
  sku = '',
  image = '/assets/iahe-product-01-sse.jpg',
  categoryHandle = 'All-Products',
  categoryName = 'All Products',
  categoryUrl = null,
  ancestorCategories = [],
  scheduleHandles = [],
  rating = 4.9,
  reviewCount = 12,
  stock = 25,
  hidePrice = false,
  hideAddToCart = false,
  specs = [],
  options = [],
  variants = null,
  url = null,
}) {
  const isWorkshopCat =
    categoryHandle.toLowerCase().includes('workshop') ||
    categoryHandle.toLowerCase().includes('barral') ||
    categoryHandle.toLowerCase().includes('upledger') ||
    categoryHandle.toLowerCase().includes('abdomen') ||
    categoryHandle.toLowerCase().includes('thorax') ||
    categoryHandle.toLowerCase().includes('craniosacral-therapy-') ||
    categoryHandle.toLowerCase().includes('somatoemotional-release') ||
    categoryHandle.toLowerCase().includes('manual-approach-to-the-brain') ||
    categoryHandle.toLowerCase().includes('schedule') ||
    categoryHandle.toLowerCase().includes('intl-seminars') ||
    ancestorCategories.some((a) => String(a.handle || '').toLowerCase() === 'workshops');

  const resolvedCatUrl =
    categoryUrl ||
    (isWorkshopCat ? `/Workshops/${categoryHandle}` : `/Product-List/${categoryHandle}`);

  const variantList =
    variants && variants.length > 0
      ? variants
      : [
          {
            id: `${id}-v1`,
            title,
            sku: sku || `IAHE-${id}`,
            price,
            price_formatted: formatMoney(price),
            label_price: label_price || price,
            label_price_formatted: formatMoney(label_price || price),
            discount_percentage:
              label_price && label_price > price
                ? Math.round(((label_price - price) / label_price) * 100)
                : 0,
            available: stock > 0,
            is_stock_managed: true,
            available_stock: stock,
            options: [],
            cover_media: { url: image },
            media: [{ url: image }],
            channel_preferences: {
              hide_price: hidePrice,
              hide_add_to_cart: hideAddToCart,
              show_add_to_quote: false,
            },
          },
        ];

  const initialVariant = variantList[0];
  const prices = variantList.map((v) => v.price);
  const priceMin = Math.min(...prices);
  const priceMax = Math.max(...prices);

  let resolvedUrl = url || `/products/${handle}`;
  if (categoryHandle.toLowerCase() === 'textbooks' || categoryName.toLowerCase() === 'textbooks') {
    resolvedUrl = `/Product-List/Textbooks/${handle}`;
  } else if (categoryHandle.toLowerCase().includes('visceral-manipulation') || categoryHandle.toLowerCase().includes('charts')) {
    resolvedUrl = `/Product-List/${categoryHandle}/${handle}`;
  }

  return {
    id: String(id),
    handle,
    title,
    subtitle_italic,
    url: resolvedUrl,
    short_description,
    description,
    available: variantList.some((v) => v.available),
    on_sale: Boolean(label_price && label_price > price),
    average_rating: rating,
    review_count: reviewCount,
    price_min: priceMin,
    price_max: priceMax,
    price_min_formatted: formatMoney(priceMin),
    price_max_formatted: formatMoney(priceMax),
    cover_media: { url: image },
    featured_image: image,
    media: [{ url: image }],
    images: [{ url: image }],
    category: {
      handle: categoryHandle,
      name: categoryName,
      url: resolvedCatUrl,
    },
    ancestor_categories: ancestorCategories,
    schedule_handles: scheduleHandles,
    options,
    variants: variantList,
    initial_variant: initialVariant,
    specification_group: specs.length > 0 ? [{ name: 'Course & Product Details', attributes: specs }] : [],
    custom_fields: [],
  };
}

const PRODUCTS = [
  // === 10 AUTHENTIC FEATURED PRODUCTS FROM shop.iahe.com ===
  makeProduct({
    id: '23873',
    handle: 'synoviolymphatic-system-of-the-extremities',
    title: 'Synoviolymphatic System of the Extremities; Manual Therapy Perspective',
    subtitle_italic: 'Synoviolymphatic System of the Extremities; Manual Therapy Perspective',
    short_description:
      "Discover a groundbreaking approach to joint health and manual therapy with Jean-Pierre Barral's latest book. This pioneering work explores the often-overlooked synoviolymphatic system—an essential network responsible for maintaining fluid balance, waste removal, immune function, and intra-articular pressure within the joints.",
    description:
      "<p><em>Synoviolymphatic System of the Extremities; Manual Therapy Perspective</em></p><p>Discover a groundbreaking approach to joint health and manual therapy with Jean-Pierre Barral's latest book. This pioneering work explores the often-overlooked synoviolymphatic system—an essential network responsible for maintaining fluid balance, waste removal, immune function, and intra-articular pressure within the joints.</p>",
    price: 59.95,
    sku: '23873',
    image: '/assets/iahe-product-01-sse.jpg',
    categoryHandle: 'Textbooks',
    categoryName: 'Textbooks',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [
      { name: 'Item ID', value: 'SSE' },
      { name: 'SKU', value: '23873' },
      { name: 'Author', value: 'Jean-Pierre Barral, DO, MRO(F), PT' },
      { name: 'Format', value: 'Textbook' },
    ],
  }),
  makeProduct({
    id: '18608',
    handle: 'manual-therapy-approach-to-the-brain-volume-1',
    title: 'Manual Therapy Approach to the Brain - Volume 1',
    subtitle_italic: 'Manual Therapy Approach to the Brain - Volume 1',
    short_description:
      'BOOK - Manual Therapy Approach to the Brain - Volume 1 presents an innovative manual approach to working with the brain, the most complex and fascinating part of the body, and a territory that seems essentially inaccessible. It is the result of a rich clinical experience, and a long empirical and pragmatic journey that Jean-Pierre Barral began over four decades ago.',
    description:
      '<p><em>Manual Therapy Approach to the Brain - Volume 1</em></p><p>BOOK - Manual Therapy Approach to the Brain - Volume 1 presents an innovative manual approach to working with the brain, the most complex and fascinating part of the body, and a territory that seems essentially inaccessible. It is the result of a rich clinical experience, and a long empirical and pragmatic journey that Jean-Pierre Barral began over four decades ago.</p>',
    price: 125.95,
    sku: '18608',
    image: '/assets/iahe-product-02-mtab1.jpg',
    categoryHandle: 'Textbooks',
    categoryName: 'Textbooks',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [
      { name: 'Item ID', value: 'MTAB1' },
      { name: 'SKU', value: '18608' },
      { name: 'Author', value: 'Jean-Pierre Barral, DO, MRO(F), PT' },
      { name: 'Format', value: 'Hardcover Textbook' },
    ],
  }),
  makeProduct({
    id: '23810',
    handle: 'manual-therapy-approach-to-the-brain-volume-2',
    title: 'Manual Therapy Approach to the Brain - Volume 2',
    subtitle_italic: 'Manual Therapy Approach to the Brain – Volume 2',
    short_description:
      'Introducing the second volume in Jean-Pierre Barral’s groundbreaking series, Manual Therapy Approach to the Brain – Volume 2. Building on the foundational insights and hands-on techniques presented in Volume 1, this new volume deepens the clinical application, offering expanded protocols and refined strategies for therapeutic intervention. Nearly 140 detailed anatomical illustrations and step-by-step photos guide you through each technique.',
    description:
      '<p><em>Manual Therapy Approach to the Brain – Volume 2</em></p><p>Introducing the second volume in Jean-Pierre Barral’s groundbreaking series, Manual Therapy Approach to the Brain – Volume 2. Building on the foundational insights and hands-on techniques presented in Volume 1, this new volume deepens the clinical application, offering expanded protocols and refined strategies for therapeutic intervention. Nearly 140 detailed anatomical illustrations and step-by-step photos guide you through each technique.</p>',
    price: 125.95,
    sku: '23810',
    image: '/assets/iahe-product-03-mtab2.jpg',
    categoryHandle: 'Textbooks',
    categoryName: 'Textbooks',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [
      { name: 'Item ID', value: 'MTAB2' },
      { name: 'SKU', value: '23810' },
      { name: 'Author', value: 'Jean-Pierre Barral, DO, MRO(F), PT' },
      { name: 'Format', value: 'Hardcover Textbook' },
    ],
  }),
  makeProduct({
    id: '11049',
    handle: 'visceral-connective-tissue-pocket-guide',
    title: 'Pocket Guide - Visceral Connective Tissue Support System',
    short_description:
      'POCKET GUIDE - This Pocket Guide Book emphasizes specific details to give a clear understanding of the organ attachments and the potential for functional change.',
    description:
      '<p>POCKET GUIDE - This Pocket Guide Book emphasizes specific details to give a clear understanding of the organ attachments and the potential for functional change.</p>',
    price: 47.95,
    sku: '11049',
    image: '/assets/iahe-product-04-pg-vct.jpg',
    categoryHandle: 'Textbooks',
    categoryName: 'Textbooks',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [
      { name: 'Item ID', value: 'PG-VCT' },
      { name: 'SKU', value: '11049' },
      { name: 'Format', value: 'Pocket Guide' },
    ],
  }),
  makeProduct({
    id: '10525',
    handle: 'fascia-the-interwoven-body-wall-chart',
    title: 'Fascia; The Interwoven Body Wall Chart',
    short_description:
      'WALL CHART - Fascial interconnectedness is at the heart of CranioSacral Therapy, Visceral Manipulation, Neural Manipulation, and Total Body Balancing. This wall chart shows fascia as the body’s foundational substance in an easy and clear manner. It illustrates how fascial distortions alter the musculoskeletal system, organs, brain, and the spinal cord.',
    description:
      '<p>WALL CHART - Fascial interconnectedness is at the heart of CranioSacral Therapy, Visceral Manipulation, Neural Manipulation, and Total Body Balancing. This wall chart shows fascia as the body’s foundational substance in an easy and clear manner. It illustrates how fascial distortions alter the musculoskeletal system, organs, brain, and the spinal cord.</p>',
    price: 29.95,
    sku: '10525',
    image: '/assets/iahe-product-05-wc-fas.jpg',
    categoryHandle: 'Visceral-Manipulation-Products',
    categoryName: 'Visceral Manipulation Products',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [
      { name: 'Item ID', value: 'WC-FAS' },
      { name: 'SKU', value: '10525' },
      { name: 'Format', value: 'Wall Chart' },
    ],
  }),
  makeProduct({
    id: '12048',
    handle: 'unwinding-the-meridians-in-the-eyes-trifold-reference-chart',
    title: 'Unwinding the Meridians in the Eyes Trifold Reference Chart',
    short_description:
      'TRIFOLD REFERENCE CHART - From the lineage of the Unwinding the Meridians of Acupuncture with CranioSacral Therapy seminars (UMAC) comes a new and exciting Trifold Reference Chart for unwinding the Eye Meridians.',
    description:
      '<p>TRIFOLD REFERENCE CHART - From the lineage of the Unwinding the Meridians of Acupuncture with CranioSacral Therapy seminars (UMAC) comes a new and exciting Trifold Reference Chart for unwinding the Eye Meridians.</p>',
    price: 29.95,
    sku: '12048',
    image: '/assets/iahe-product-06-mc-ume.jpg',
    categoryHandle: 'Charts-and-Posters',
    categoryName: 'Charts and Posters',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [
      { name: 'Item ID', value: 'MC-UME' },
      { name: 'SKU', value: '12048' },
      { name: 'Format', value: 'Trifold Reference Chart' },
    ],
  }),
  makeProduct({
    id: '12742',
    handle: 'the-second-brain-understand-your-gut-and-achieve-better-health',
    title: 'The Second Brain; Understand Your Gut & Achieve Better Health Wall Chart',
    short_description: 'WALL CHART - The Second Brain; Understand Your Gut and Achieve Better Health',
    description: '<p>WALL CHART - The Second Brain; Understand Your Gut and Achieve Better Health</p>',
    price: 29.95,
    sku: '12742',
    image: '/assets/iahe-product-07-wc-sbuyg.jpg',
    categoryHandle: 'Visceral-Manipulation-Products',
    categoryName: 'Visceral Manipulation Products',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [
      { name: 'Item ID', value: 'WC-SBUYG' },
      { name: 'SKU', value: '12742' },
      { name: 'Format', value: 'Wall Chart' },
    ],
  }),
  makeProduct({
    id: '14428',
    handle: 'avenue-of-expression-trifold-reference-chart',
    title: 'Avenue of Expression Trifold Reference Chart',
    short_description:
      'TRIFOLD REFERENCE CHART - This beautifully illustrated trifold reference chart is a clear and concise review of the CranioSacral Therapy techniques for the Avenue of Expression (AOE). It is also a quick reference guide for the key anatomical structures of the AOE and a must have for all CST practitioners.',
    description:
      '<p>TRIFOLD REFERENCE CHART - This beautifully illustrated trifold reference chart is a clear and concise review of the CranioSacral Therapy techniques for the Avenue of Expression (AOE). It is also a quick reference guide for the key anatomical structures of the AOE and a must have for all CST practitioners.</p>',
    price: 29.95,
    label_price: 34.95,
    sku: '14428',
    image: '/assets/iahe-product-08-mc-aoe.jpg',
    categoryHandle: 'Charts-and-Posters',
    categoryName: 'Charts and Posters',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [
      { name: 'Item ID', value: 'MC-AOE' },
      { name: 'SKU', value: '14428' },
      { name: 'Format', value: 'Trifold Reference Chart' },
    ],
  }),
  makeProduct({
    id: '15540',
    handle: 'visceral-manipulation-motility-testing-pocket-guide',
    title: 'Pocket Guide - Visceral Manipulation Motility Testing',
    short_description:
      "POCKET GUIDE - This Pocket Guide is a 'must have' for the Visceral Manipulation Therapist. It is a comprehensive collection of anatomical drawings depicting the motility patterns of healthy organs. The mobility of each organ is clearly explained via illustration, as well as accompanied by supporting text. It will enhance your anatomical knowledge and understanding, and enhance your skill level.",
    description:
      "<p>POCKET GUIDE - This Pocket Guide is a 'must have' for the Visceral Manipulation Therapist. It is a comprehensive collection of anatomical drawings depicting the motility patterns of healthy organs. The mobility of each organ is clearly explained via illustration, as well as accompanied by supporting text. It will enhance your anatomical knowledge and understanding, and enhance your skill level.</p>",
    price: 42.95,
    label_price: 47.95,
    sku: '15540',
    image: '/assets/iahe-product-09-pg-vmot.jpg',
    categoryHandle: 'Textbooks',
    categoryName: 'Textbooks',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [
      { name: 'Item ID', value: 'PG-VMOT' },
      { name: 'SKU', value: '15540' },
      { name: 'Format', value: 'Pocket Guide' },
    ],
  }),
  makeProduct({
    id: '15541',
    handle: 'visceral-manipulation-mobility-testing-pocket-guide',
    title: 'Pocket Guide - Visceral Manipulation Mobility Testing',
    short_description:
      "POCKET GUIDE - This Pocket Guide is a 'must have' for the Visceral Manipulation Therapist. It is a comprehensive collection of anatomical drawings depicting the mobility patterns of healthy organs. The mobility of each organ is clearly explained via illustration, as well as accompanied by supporting text. It will enhance your anatomical knowledge and understanding, and enhance your skill level.",
    description:
      "<p>POCKET GUIDE - This Pocket Guide is a 'must have' for the Visceral Manipulation Therapist. It is a comprehensive collection of anatomical drawings depicting the mobility patterns of healthy organs. The mobility of each organ is clearly explained via illustration, as well as accompanied by supporting text. It will enhance your anatomical knowledge and understanding, and enhance your skill level.</p>",
    price: 42.95,
    label_price: 47.95,
    sku: '15541',
    image: '/assets/iahe-product-10-pg-vmob.jpg',
    categoryHandle: 'Textbooks',
    categoryName: 'Textbooks',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [
      { name: 'Item ID', value: 'PG-VMOB' },
      { name: 'SKU', value: '15541' },
      { name: 'Format', value: 'Pocket Guide' },
    ],
  }),
  makeProduct({
    id: '15542',
    handle: 'visceral-manipulation-pocket-guide-bundle',
    title: 'Visceral Manipulation Pocket Guide Study Set (Mobility & Motility)',
    short_description:
      'STARTER PACKAGE SET - Bundle of Visceral Manipulation Mobility Testing and Motility Testing Pocket Guides for Barral Institute VM1 & VM2 students.',
    description:
      '<p>Bundle of both illustrated Visceral Manipulation Pocket Guides for students preparing for Barral Institute VM1 and VM2 seminars.</p>',
    price: 75.00,
    label_price: 85.90,
    sku: 'VM1-KIT-PG',
    image: '/assets/iahe-product-10-pg-vmob.jpg',
    categoryHandle: 'Starter-Packages-and-Kits',
    categoryName: 'Starter Kits and Package Sets',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    options: [
      { name: 'Edition', values: ['Complete 2-Guide Set', 'With Connective Tissue Guide'] },
    ],
    variants: [
      {
        id: '15542-v1',
        title: 'Complete 2-Guide Set',
        sku: 'VM1-KIT-PG-2',
        price: 75.00,
        price_formatted: '$75.00',
        label_price: 85.90,
        label_price_formatted: '$85.90',
        discount_percentage: 13,
        available: true,
        is_stock_managed: true,
        available_stock: 18,
        options: [{ name: 'Edition', value: 'Complete 2-Guide Set' }],
        cover_media: { url: '/assets/iahe-product-10-pg-vmob.jpg' },
        media: [{ url: '/assets/iahe-product-10-pg-vmob.jpg' }],
        channel_preferences: { hide_price: false, hide_add_to_cart: false, show_add_to_quote: false },
      },
      {
        id: '15542-v2',
        title: 'With Connective Tissue Guide',
        sku: 'VM1-KIT-PG-3',
        price: 119.00,
        price_formatted: '$119.00',
        label_price: 133.85,
        label_price_formatted: '$133.85',
        discount_percentage: 11,
        available: true,
        is_stock_managed: true,
        available_stock: 12,
        options: [{ name: 'Edition', value: 'With Connective Tissue Guide' }],
        cover_media: { url: '/assets/iahe-product-04-pg-vct.jpg' },
        media: [{ url: '/assets/iahe-product-04-pg-vct.jpg' }],
        channel_preferences: { hide_price: false, hide_add_to_cart: false, show_add_to_quote: false },
      },
    ],
    specs: [
      { name: 'Item ID', value: 'VM1-KIT-PG' },
      { name: 'Curriculum', value: 'Barral Institute VM1 / VM2' },
    ],
  }),

  // === VERIFIED LIVE UPCOMING IAHE WORKSHOPS & SEMINARS FROM shop.iahe.com ===
  makeProduct({
    id: '2010',
    handle: 'cs1-12-17-20-26-orl',
    title: 'CS1: CranioSacral Therapy 1 — December 17-20, 2026 — Orlando, Florida',
    short_description:
      'CS1 December 17-20, 2026 Orlando, Florida. Assessment of Central Nervous System and Fascia for Full Body Treatment Protocol. Taught by Claudia Silva, PT, CST-D, CIMBE. (24 Contact Hours / 2.4 ASHA CEUs)',
    description:
      '<p><strong>Course:</strong> CS1: CranioSacral Therapy 1: Assessment of Central Nervous System and Fascia for Full Body Treatment Protocol</p><p><strong>Dates:</strong> December 17-20, 2026<br><strong>Location:</strong> Orlando, Florida<br><strong>Instructor:</strong> Claudia Silva, PT, CST-D, CIMBE</p><p><strong>Prerequisite:</strong> Licensed healthcare practitioner, student in healthcare program or graduate awaiting licensure/accreditation with light-touch palpation experience.</p><p><strong>Required Reading:</strong> <em>CranioSacral Therapy</em> (Chapters 1-6) &amp; <em>Your Inner Physician and You</em>.</p>',
    price: 795.00,
    sku: 'CS1-12.17-20.26-ORL',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'CranioSacral-Therapy-1-CS1',
    categoryName: 'CranioSacral Therapy 1 (CS1)',
    categoryUrl: '/Workshops/CranioSacral-Therapy-1-CS1',
    ancestorCategories: [
      { handle: 'Workshops', name: 'Workshops', url: '/Workshops' },
      { handle: 'Upledger-CST-Courses', name: 'Upledger CranioSacral Therapy', url: '/Workshops/Upledger-CST-Courses' },
    ],
    scheduleHandles: ['iahe-seminar-schedule-in-date-order', 'upledger-cst-courses', 'craniosacral-therapy-1-cs1', 'workshops'],
    stock: 14,
    specs: [
      { name: 'Dates', value: 'December 17-20, 2026' },
      { name: 'Location', value: 'Orlando, Florida' },
      { name: 'CEU / Contact Hours', value: '24 Contact Hours / 2.4 ASHA CEUs' },
      { name: 'Instructor', value: 'Claudia Silva, PT, CST-D, CIMBE' },
      { name: 'Prerequisite', value: 'Licensed healthcare practitioner or student with palpation experience' },
      { name: 'Tuition Tiers', value: '$595.00 (60+ days early) / $695.00 (30+ days) / $795.00 Standard' },
    ],
  }),
  makeProduct({
    id: '2011',
    handle: 'vm1-12-17-20-26-tamba',
    title: 'VM1: Visceral Manipulation: Abdomen 1 — December 17-20, 2026 — Tampa Bay Area, Florida',
    short_description:
      'VM1 December 17-20, 2026 Tampa Bay Area, Florida. Functional biomechanics of the abdominal viscera from Jean-Pierre Barral’s Visceral Manipulation approach. Taught by Joanne Muir LMT, CVTP. (24 Contact Hours)',
    description:
      '<p><strong>Course:</strong> VM1: Visceral Manipulation: Abdomen 1</p><p><strong>Dates:</strong> December 17-20, 2026<br><strong>Location:</strong> Tampa Bay Area, Florida<br><strong>Instructor:</strong> Joanne Muir LMT, CVTP</p><p>In this course, you will be introduced to the models and concepts of functional biomechanics as viewed from Jean-Pierre Barral\'s Visceral Manipulation approach. Focus is on the abdominal cavity and includes organs, membranes, ligaments, innervation, and spatial functional interrelationships.</p>',
    price: 795.00,
    sku: 'VM1-12.17-20.26-TAMBA',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'Abdomen-1-VM1',
    categoryName: 'Abdomen 1 (VM1)',
    categoryUrl: '/Workshops/Abdomen-1-VM1',
    ancestorCategories: [
      { handle: 'Workshops', name: 'Workshops', url: '/Workshops' },
      { handle: 'Barral-Institute', name: 'Barral Visceral and Neural Manipulation', url: '/Workshops/Barral-Institute' },
      { handle: 'Visceral-Manipulation-Barral', name: 'Visceral Manipulation', url: '/Workshops/Visceral-Manipulation-Barral' },
    ],
    scheduleHandles: ['iahe-seminar-schedule-in-date-order', 'barral-institute', 'visceral-manipulation-barral', 'abdomen-1-vm1', 'workshops'],
    stock: 16,
    specs: [
      { name: 'Dates', value: 'December 17-20, 2026' },
      { name: 'Location', value: 'Tampa Bay Area, Florida' },
      { name: 'CEU / Contact Hours', value: '24 Contact Hours' },
      { name: 'Instructor', value: 'Joanne Muir LMT, CVTP' },
      { name: 'Prerequisite', value: 'Licensed or certified healthcare professional with palpation skills' },
      { name: 'Tuition Tiers', value: '$595.00 (60+ days early) / $695.00 (30+ days) / $795.00 Standard' },
    ],
  }),
  makeProduct({
    id: '2012',
    handle: 'vm1-12-12-13-19-20-26-seoul',
    title: 'VM1: Visceral Manipulation: Abdomen 1 — December 12-13 & 19-20, 2026 — Seoul, Republic of Korea',
    short_description:
      'VM1 December 12-13 & 19-20, 2026 Seoul, Republic of Korea. Taught in Korean. Please contact satellite/sponsor to register.',
    description:
      '<p><strong>Course:</strong> VM1: Visceral Manipulation: Abdomen 1</p><p><strong>Dates:</strong> December 12-13 &amp; 19-20, 2026<br><strong>Location:</strong> Seoul, Republic of Korea<br><strong>Language:</strong> Taught in Korean</p><p>Please contact the local satellite/sponsor to register. Seminar price subject to change by sponsor.</p>',
    price: 0,
    hidePrice: true,
    hideAddToCart: true,
    sku: 'VM1-12.12-13-19-20.26-SEOUL',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'Abdomen-1-VM1',
    categoryName: 'Abdomen 1 (VM1)',
    categoryUrl: '/Workshops/Abdomen-1-VM1',
    ancestorCategories: [
      { handle: 'Workshops', name: 'Workshops', url: '/Workshops' },
      { handle: 'Barral-Institute', name: 'Barral Visceral and Neural Manipulation', url: '/Workshops/Barral-Institute' },
      { handle: 'Visceral-Manipulation-Barral', name: 'Visceral Manipulation', url: '/Workshops/Visceral-Manipulation-Barral' },
    ],
    scheduleHandles: ['iahe-seminar-schedule-in-date-order', 'barral-institute', 'visceral-manipulation-barral', 'abdomen-1-vm1', 'workshops'],
    stock: 15,
    specs: [
      { name: 'Dates', value: 'December 12-13 & 19-20, 2026' },
      { name: 'Location', value: 'Seoul, Republic of Korea' },
      { name: 'CEU / Contact Hours', value: '24 Contact Hours' },
      { name: 'Registration', value: 'Please contact Satellite/Sponsor to register (Taught in Korean)' },
    ],
  }),
  makeProduct({
    id: '2013',
    handle: 'cs1-01-07-10-27-stl',
    title: 'CS1: CranioSacral Therapy 1 — January 7-10, 2027 — St. Louis, Missouri',
    short_description:
      'CS1 January 7-10, 2027 St. Louis, Missouri. Learn the 10-Step CranioSacral Protocol, fascial diaphragm releases, and central nervous system evaluation. (24 Contact Hours)',
    description:
      '<p><strong>Course:</strong> CS1: CranioSacral Therapy 1: Assessment of Central Nervous System and Fascia for Full Body Treatment Protocol</p><p><strong>Dates:</strong> January 7-10, 2027<br><strong>Location:</strong> St. Louis, Missouri</p>',
    price: 795.00,
    sku: 'CS1-01.07-10.27-STL',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'CranioSacral-Therapy-1-CS1',
    categoryName: 'CranioSacral Therapy 1 (CS1)',
    categoryUrl: '/Workshops/CranioSacral-Therapy-1-CS1',
    ancestorCategories: [
      { handle: 'Workshops', name: 'Workshops', url: '/Workshops' },
      { handle: 'Upledger-CST-Courses', name: 'Upledger CranioSacral Therapy', url: '/Workshops/Upledger-CST-Courses' },
    ],
    scheduleHandles: ['iahe-seminar-schedule-in-date-order', 'upledger-cst-courses', 'craniosacral-therapy-1-cs1', 'workshops'],
    stock: 20,
    specs: [
      { name: 'Dates', value: 'January 7-10, 2027' },
      { name: 'Location', value: 'St. Louis, Missouri' },
      { name: 'CEU / Contact Hours', value: '24 Contact Hours / 2.4 ASHA CEUs' },
    ],
  }),
  makeProduct({
    id: '2014',
    handle: 'vm1-01-06-09-27-shang',
    title: 'VM1: Visceral Manipulation: Abdomen 1 — January 6-9, 2027 — Shanghai, China',
    short_description:
      'VM1 January 6-9, 2027 Shanghai, China. International seminar taught in English outside North America. Please contact satellite/sponsor to register.',
    description:
      '<p><strong>Course:</strong> VM1: Visceral Manipulation: Abdomen 1</p><p><strong>Dates:</strong> January 6-9, 2027<br><strong>Location:</strong> Shanghai, China<br><strong>Language:</strong> Taught in English</p><p>Please contact the international satellite/sponsor to register.</p>',
    price: 0,
    hidePrice: true,
    hideAddToCart: true,
    sku: 'VM1-01.06-09.27-SHANG',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'Intl-Seminars-Taught-in-English',
    categoryName: 'Seminars in English outside of North America',
    categoryUrl: '/Workshops/Intl-Seminars-Taught-in-English',
    ancestorCategories: [{ handle: 'Workshops', name: 'Workshops', url: '/Workshops' }],
    scheduleHandles: ['iahe-seminar-schedule-in-date-order', 'intl-seminars-taught-in-english', 'abdomen-1-vm1', 'workshops'],
    stock: 15,
    specs: [
      { name: 'Dates', value: 'January 6-9, 2027' },
      { name: 'Location', value: 'Shanghai, China' },
      { name: 'CEU / Contact Hours', value: '24 Contact Hours (Taught in English)' },
      { name: 'Registration', value: 'Contact International Satellite / Sponsor' },
    ],
  }),
  makeProduct({
    id: '2015',
    handle: 'sertip-01-14-17-27-pb',
    title: 'SERTIP: SomatoEmotional Release Technique: Mastering the Inner Physician — January 14-17, 2027 — Palm Beach, Florida',
    short_description:
      'SERTIP January 14-17, 2027 Palm Beach, Florida. Scheduled at the Upledger Institute International Classroom.',
    description:
      '<p><strong>Course:</strong> SERTIP: SomatoEmotional Release Technique: Mastering the Inner Physician</p><p><strong>Dates:</strong> January 14-17, 2027<br><strong>Location:</strong> Palm Beach, Florida (Upledger Institute International Classroom)</p>',
    price: 795.00,
    sku: 'SERTIP-01.14-17.27-PB',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'Seminars-Scheduled-at-Upledger-Institute-International-Classroom',
    categoryName: 'Seminars at Upledger Institute International',
    categoryUrl: '/Workshops/Seminars-Scheduled-at-Upledger-Institute-International-Classroom',
    ancestorCategories: [{ handle: 'Workshops', name: 'Workshops', url: '/Workshops' }],
    scheduleHandles: ['iahe-seminar-schedule-in-date-order', 'seminars-scheduled-at-upledger-institute-international-classroom', 'upledger-cst-courses', 'workshops'],
    stock: 12,
    specs: [
      { name: 'Dates', value: 'January 14-17, 2027' },
      { name: 'Location', value: 'Palm Beach, Florida (Upledger Classroom)' },
      { name: 'CEU / Contact Hours', value: '24 Contact Hours' },
    ],
  }),
  makeProduct({
    id: '2016',
    handle: 'vm4-01-21-24-27-pb',
    title: 'VM4: Visceral Manipulation: The Thorax — January 21-24, 2027 — Palm Beach, Florida',
    short_description:
      'VM4 January 21-24, 2027 Palm Beach, Florida. Thoracic viscera, pleura, pericardium, and mediastinal manual therapy at Upledger Institute International Classroom.',
    description:
      '<p><strong>Course:</strong> VM4: Visceral Manipulation: The Thorax</p><p><strong>Dates:</strong> January 21-24, 2027<br><strong>Location:</strong> Palm Beach, Florida (Upledger Institute International Classroom)</p>',
    price: 795.00,
    sku: 'VM4-01.21-24.27-PB',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'The-Thorax-VM4',
    categoryName: 'The Thorax (VM4)',
    categoryUrl: '/Workshops/The-Thorax-VM4',
    ancestorCategories: [
      { handle: 'Workshops', name: 'Workshops', url: '/Workshops' },
      { handle: 'Barral-Institute', name: 'Barral Visceral and Neural Manipulation', url: '/Workshops/Barral-Institute' },
    ],
    scheduleHandles: ['iahe-seminar-schedule-in-date-order', 'seminars-scheduled-at-upledger-institute-international-classroom', 'barral-institute', 'visceral-manipulation-barral', 'the-thorax-vm4', 'workshops'],
    stock: 14,
    specs: [
      { name: 'Dates', value: 'January 21-24, 2027' },
      { name: 'Location', value: 'Palm Beach, Florida (Upledger Classroom)' },
      { name: 'CEU / Contact Hours', value: '24 Contact Hours' },
    ],
  }),
  makeProduct({
    id: '2017',
    handle: 'cs1-02-11-14-27-cal',
    title: 'CS1: CranioSacral Therapy 1 — February 11-14, 2027 — Calgary, Alberta, Canada',
    short_description:
      'CS1 February 11-14, 2027 Calgary, Alberta, Canada. Entire IAHE Seminar Schedule in Canada.',
    description:
      '<p><strong>Course:</strong> CS1: CranioSacral Therapy 1: Assessment of Central Nervous System and Fascia for Full Body Treatment Protocol</p><p><strong>Dates:</strong> February 11-14, 2027<br><strong>Location:</strong> Calgary, Alberta, Canada</p>',
    price: 795.00,
    sku: 'CS1-02.11-14.27-CAL',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'Seminar-Schedule-in-Canada',
    categoryName: 'Seminar Schedule in Canada',
    categoryUrl: '/Workshops/Seminar-Schedule-in-Canada',
    ancestorCategories: [{ handle: 'Workshops', name: 'Workshops', url: '/Workshops' }],
    scheduleHandles: ['iahe-seminar-schedule-in-date-order', 'seminar-schedule-in-canada', 'upledger-cst-courses', 'craniosacral-therapy-1-cs1', 'workshops'],
    stock: 18,
    specs: [
      { name: 'Dates', value: 'February 11-14, 2027' },
      { name: 'Location', value: 'Calgary, Alberta, Canada' },
      { name: 'CEU / Contact Hours', value: '24 Contact Hours' },
    ],
  }),
  makeProduct({
    id: '2018',
    handle: 'cs2-02-18-21-27-van',
    title: 'CS2: CranioSacral Therapy 2 — February 18-21, 2027 — Vancouver, British Columbia, Canada',
    short_description:
      'CS2 February 18-21, 2027 Vancouver, British Columbia, Canada. Whole-body evaluation, cranial base dysfunctions, and stomatognathic system.',
    description:
      '<p><strong>Course:</strong> CS2: CranioSacral Therapy 2: Moving Beyond the Dura for Whole-Body Evaluation</p><p><strong>Dates:</strong> February 18-21, 2027<br><strong>Location:</strong> Vancouver, British Columbia, Canada</p>',
    price: 795.00,
    sku: 'CS2-02.18-21.27-VAN',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'Seminar-Schedule-in-Canada',
    categoryName: 'Seminar Schedule in Canada',
    categoryUrl: '/Workshops/Seminar-Schedule-in-Canada',
    ancestorCategories: [{ handle: 'Workshops', name: 'Workshops', url: '/Workshops' }],
    scheduleHandles: ['iahe-seminar-schedule-in-date-order', 'seminar-schedule-in-canada', 'upledger-cst-courses', 'craniosacral-therapy-2-cs2', 'workshops'],
    stock: 16,
    specs: [
      { name: 'Dates', value: 'February 18-21, 2027' },
      { name: 'Location', value: 'Vancouver, British Columbia, Canada' },
      { name: 'CEU / Contact Hours', value: '24 Contact Hours' },
    ],
  }),
  makeProduct({
    id: '2019',
    handle: 'vm1-02-18-21-27-pb',
    title: 'VM1: Visceral Manipulation: Abdomen 1 — February 18-21, 2027 — Palm Beach, Florida',
    short_description:
      'VM1 February 18-21, 2027 Palm Beach, Florida. Scheduled at the Upledger Institute International Classroom.',
    description:
      '<p><strong>Course:</strong> VM1: Visceral Manipulation: Abdomen 1</p><p><strong>Dates:</strong> February 18-21, 2027<br><strong>Location:</strong> Palm Beach, Florida (Upledger Institute International Classroom)</p>',
    price: 795.00,
    sku: 'VM1-02.18-21.27-PB',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'Seminars-Scheduled-at-Upledger-Institute-International-Classroom',
    categoryName: 'Seminars at Upledger Institute International',
    categoryUrl: '/Workshops/Seminars-Scheduled-at-Upledger-Institute-International-Classroom',
    ancestorCategories: [{ handle: 'Workshops', name: 'Workshops', url: '/Workshops' }],
    scheduleHandles: ['iahe-seminar-schedule-in-date-order', 'seminars-scheduled-at-upledger-institute-international-classroom', 'barral-institute', 'visceral-manipulation-barral', 'abdomen-1-vm1', 'workshops'],
    stock: 18,
    specs: [
      { name: 'Dates', value: 'February 18-21, 2027' },
      { name: 'Location', value: 'Palm Beach, Florida (Upledger Classroom)' },
      { name: 'CEU / Contact Hours', value: '24 Contact Hours' },
    ],
  }),
  makeProduct({
    id: '2020',
    handle: 'mab1-03-12-14-27-shang',
    title: 'MAB1: Manual Approach to the Brain 1 — March 12-14, 2027 — Shanghai, China',
    short_description:
      'MAB1 March 12-14, 2027 Shanghai, China. International Barral Institute workshop taught in English outside North America.',
    description:
      '<p><strong>Course:</strong> MAB1: Manual Approach to the Brain 1</p><p><strong>Dates:</strong> March 12-14, 2027<br><strong>Location:</strong> Shanghai, China<br><strong>Language:</strong> Taught in English</p><p>Please contact the international satellite/sponsor to register.</p>',
    price: 0,
    hidePrice: true,
    hideAddToCart: true,
    sku: 'MAB1-03.12-14.27-SHANG',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'Intl-Seminars-Taught-in-English',
    categoryName: 'Seminars in English outside of North America',
    categoryUrl: '/Workshops/Intl-Seminars-Taught-in-English',
    ancestorCategories: [{ handle: 'Workshops', name: 'Workshops', url: '/Workshops' }],
    scheduleHandles: ['iahe-seminar-schedule-in-date-order', 'intl-seminars-taught-in-english', 'barral-institute', 'manual-approach-to-the-brain', 'workshops'],
    stock: 15,
    specs: [
      { name: 'Dates', value: 'March 12-14, 2027' },
      { name: 'Location', value: 'Shanghai, China' },
      { name: 'CEU / Contact Hours', value: '18 Contact Hours (Taught in English)' },
      { name: 'Registration', value: 'Contact International Satellite / Sponsor' },
    ],
  }),
  makeProduct({
    id: '2021',
    handle: 'cs1-04-01-04-27-pb',
    title: 'CS1: CranioSacral Therapy 1 — April 1-4, 2027 — Palm Beach, Florida',
    short_description:
      'CS1 April 1-4, 2027 Palm Beach, Florida. Scheduled at the Upledger Institute International Classroom. (24 Contact Hours / 2.4 ASHA CEUs)',
    description:
      '<p><strong>Course:</strong> CS1: CranioSacral Therapy 1: Assessment of Central Nervous System and Fascia for Full Body Treatment Protocol</p><p><strong>Dates:</strong> April 1-4, 2027<br><strong>Location:</strong> Palm Beach, Florida (Upledger Institute International Classroom)</p>',
    price: 795.00,
    sku: 'CS1-04.01-04.27-PB',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'Seminars-Scheduled-at-Upledger-Institute-International-Classroom',
    categoryName: 'Seminars at Upledger Institute International',
    categoryUrl: '/Workshops/Seminars-Scheduled-at-Upledger-Institute-International-Classroom',
    ancestorCategories: [{ handle: 'Workshops', name: 'Workshops', url: '/Workshops' }],
    scheduleHandles: ['iahe-seminar-schedule-in-date-order', 'seminars-scheduled-at-upledger-institute-international-classroom', 'upledger-cst-courses', 'craniosacral-therapy-1-cs1', 'workshops'],
    stock: 18,
    specs: [
      { name: 'Dates', value: 'April 1-4, 2027' },
      { name: 'Location', value: 'Palm Beach, Florida (Upledger Classroom)' },
      { name: 'CEU / Contact Hours', value: '24 Contact Hours / 2.4 ASHA CEUs' },
    ],
  }),
  makeProduct({
    id: '2022',
    handle: 'vm2-05-27-30-27-van',
    title: 'VM2: Visceral Manipulation: Abdomen 2 — May 27-30, 2027 — Vancouver, British Columbia, Canada',
    short_description:
      'VM2 May 27-30, 2027 Vancouver, British Columbia, Canada. Kidney, spleen, pancreas, greater omentum, and deep peritoneal attachments.',
    description:
      '<p><strong>Course:</strong> VM2: Visceral Manipulation: Abdomen 2</p><p><strong>Dates:</strong> May 27-30, 2027<br><strong>Location:</strong> Vancouver, British Columbia, Canada</p>',
    price: 795.00,
    sku: 'VM2-05.27-30.27-VAN',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'Seminar-Schedule-in-Canada',
    categoryName: 'Seminar Schedule in Canada',
    categoryUrl: '/Workshops/Seminar-Schedule-in-Canada',
    ancestorCategories: [{ handle: 'Workshops', name: 'Workshops', url: '/Workshops' }],
    scheduleHandles: ['iahe-seminar-schedule-in-date-order', 'seminar-schedule-in-canada', 'barral-institute', 'visceral-manipulation-barral', 'abdomen-2-vm2', 'workshops'],
    stock: 16,
    specs: [
      { name: 'Dates', value: 'May 27-30, 2027' },
      { name: 'Location', value: 'Vancouver, British Columbia, Canada' },
      { name: 'CEU / Contact Hours', value: '24 Contact Hours' },
    ],
  }),
  makeProduct({
    id: '2003',
    handle: 'online-anatomy-craniosacral-foundations',
    title: 'Online Learning Programs and Workshops — Self-Paced CE',
    short_description:
      'Self-paced online continuing education programs with HD video lectures, study guides, and CE certificates.',
    description:
      '<p>Complete self-paced online learning workshops from any device. Includes guided clinical instruction, anatomical study guides, and online CE credit.</p>',
    price: 295.00,
    sku: 'OLP-CST-100',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'Online-Learning-Workshops',
    categoryName: 'Online Learning Programs and Workshops',
    categoryUrl: '/Workshops/Online-Learning-Workshops',
    ancestorCategories: [{ handle: 'Workshops', name: 'Workshops', url: '/Workshops' }],
    scheduleHandles: ['online-learning-workshops', 'workshops'],
    stock: 100,
    specs: [
      { name: 'Dates', value: 'On-Demand / Self-Paced' },
      { name: 'Location', value: 'Online / Worldwide' },
      { name: 'CEU / Contact Hours', value: 'Up to 12 Online CE Hours' },
    ],
  }),

  // === IAHP MEMBERSHIP PRODUCTS ===
  makeProduct({
    id: '3000',
    handle: 'iahp-annual-medallion-membership',
    title: 'IAHP Annual Medallion Membership',
    short_description:
      'One-year Medallion Membership in the International Association of Healthcare Practitioners (IAHP).',
    description:
      '<p>One-year Medallion Membership in the International Association of Healthcare Practitioners (IAHP). Includes practitioner directory profile visibility and member clinical resources.</p>',
    price: 140.00,
    sku: 'IAHP Member',
    image: '/assets/iahe-iahp-seal.jpg',
    categoryHandle: 'IAHP',
    categoryName: 'IAHP',
    categoryUrl: '/IAHP',
    stock: 999,
    specs: [{ name: 'Term', value: '1 Year' }],
  }),
  makeProduct({
    id: '3001',
    handle: 'iahp-auto-renew-annual-medallion-membership',
    title: 'IAHP Auto Renew Annual Medallion Membership',
    short_description:
      'One-year automatically-renewing Medallion Membership in the International Association of Healthcare Practitioners (IAHP).',
    description:
      '<p>Grow Your Business with Help from Your IAHP. Includes practitioner directory profile visibility, member-only clinical resources, and automated annual renewal.</p>',
    price: 130.00,
    sku: 'IAHP-MED-AUTO',
    image: '/assets/iahe-iahp-seal.jpg',
    categoryHandle: 'IAHP',
    categoryName: 'IAHP',
    categoryUrl: '/IAHP',
    stock: 999,
    specs: [{ name: 'Term', value: '1 Year (Auto-Renew)' }],
  }),
  makeProduct({
    id: '3002',
    handle: 'iahp-four-year-medallion-membership',
    title: 'IAHP Four-Year Medallion Membership',
    short_description:
      'Four-year Medallion Membership in the International Association of Healthcare Practitioners (IAHP).',
    description:
      '<p>Grow Your Business with Help from Your IAHP. Multi-year practitioner directory visibility and member clinical resources.</p>',
    price: 450.00,
    sku: 'IAHP-MED-4YR',
    image: '/assets/iahe-iahp-seal.jpg',
    categoryHandle: 'IAHP',
    categoryName: 'IAHP',
    categoryUrl: '/IAHP',
    stock: 999,
    specs: [{ name: 'Term', value: '4 Years' }],
  }),

  // === PATIENT INFO, DISTRIBUTORS & CORE-PAK PRODUCTS FROM shop.iahe.com ===
  makeProduct({
    id: '2501',
    handle: 'still-point-inducer',
    title: 'Still Point Inducer™',
    short_description:
      'HEALTH AND WELLNESS - Use this simple, yet effective, healthcare device inspired by Dr. John Upledger and created by John Matthew Upledger to create soothing Still Points like those you can achieve with CranioSacral Therapy. Includes downloadable soothing music performed by an accomplished CST practitioner to encourage deep relaxation.',
    description:
      '<p>HEALTH AND WELLNESS - Use this simple, yet effective, healthcare device inspired by Dr. John Upledger and created by John Matthew Upledger to create soothing Still Points like those you can achieve with CranioSacral Therapy. Includes downloadable soothing music performed by an accomplished CST practitioner to encourage deep relaxation.</p>',
    price: 29.95,
    sku: 'SPI',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'Health-and-Wellness',
    categoryName: 'Health and Wellness',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [
      { name: 'Item ID', value: 'SPI' },
      { name: 'Category', value: 'Health and Wellness' },
    ],
  }),
  makeProduct({
    id: '2502',
    handle: 'your-inner-physician-and-you',
    title: 'Your Inner Physician and You',
    short_description:
      'BOOK - This lively book describes the discovery and therapeutic value of the craniosacral system in easy, understandable terms healthcare professionals and laypeople alike can understand.',
    description:
      '<p>BOOK - This lively book describes the discovery and therapeutic value of the craniosacral system in easy, understandable terms healthcare professionals and laypeople alike can understand.</p><p>By John E. Upledger, D.O., O.M.M.</p>',
    price: 18.00,
    sku: 'YIP',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'Books',
    categoryName: 'Books',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [
      { name: 'Item ID', value: 'YIP' },
      { name: 'Author', value: 'John E. Upledger, DO, OMM' },
    ],
  }),
  makeProduct({
    id: '2503',
    handle: 'an-answer-to-your-pain',
    title: 'An Answer to Your Pain',
    short_description:
      'BOOK - CranioSacral Therapy (CST) is a gentle, hands-on method of evaluating and enhancing the functioning of a physiological body system called the craniosacral system — comprised of the membranes and cerebrospinal fluid that surround and protect the brain and spinal cord.',
    description:
      '<p>BOOK - CranioSacral Therapy (CST) is a gentle, hands-on method of evaluating and enhancing the functioning of a physiological body system called the craniosacral system — comprised of the membranes and cerebrospinal fluid that surround and protect the brain and spinal cord.</p>',
    price: 22.95,
    sku: 'AAYP',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'Books',
    categoryName: 'Books',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [{ name: 'Item ID', value: 'AAYP' }],
  }),
  makeProduct({
    id: '2504',
    handle: 'craniosacral-system-wall-chart',
    title: 'CranioSacral System Wall Chart',
    short_description:
      'WALL CHART - This beautiful wall-sized poster allows you to see the entire craniosacral system in vivid detail.',
    description:
      '<p>WALL CHART - This beautiful wall-sized poster allows you to see the entire craniosacral system in vivid detail.</p>',
    price: 29.95,
    sku: 'WC-CST',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'Charts-and-Posters',
    categoryName: 'Charts and Posters',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [{ name: 'Item ID', value: 'WC-CST' }],
  }),
  makeProduct({
    id: '2505',
    handle: 'craniosacral-system-trifold-reference-chart',
    title: 'CranioSacral System Trifold Reference Chart',
    short_description:
      'TRIFOLD REFERENCE CHART - This beautiful trifold reference chart allows you to see the entire craniosacral system in vivid detail.',
    description:
      '<p>TRIFOLD REFERENCE CHART - This beautiful trifold reference chart allows you to see the entire craniosacral system in vivid detail.</p>',
    price: 29.95,
    sku: 'MC-CST',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'Trifold-Reference-Charts',
    categoryName: 'Trifold Reference Charts',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [{ name: 'Item ID', value: 'MC-CST' }],
  }),
  makeProduct({
    id: '2506',
    handle: 'tmj-evaluation-and-treatment-plan-pocket-guide',
    title: 'Pocket Guide - TMJ Evaluation and Treatment Plan',
    short_description:
      'POCKET GUIDE - This pocket guide is a comprehensive collection of anatomical drawings that illustrates the anatomy and physiology of temporomandibular joint syndrome (TMJ), and details causes of TMJ dysfunctions and the efficacy of various treatment modalities.',
    description:
      '<p>POCKET GUIDE - This pocket guide is a comprehensive collection of anatomical drawings that illustrates the anatomy and physiology of temporomandibular joint syndrome (TMJ), and details causes of TMJ dysfunctions and the efficacy of various treatment modalities.</p>',
    price: 47.95,
    sku: 'PG-TMJ',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'Textbooks',
    categoryName: 'Textbooks',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [{ name: 'Item ID', value: 'PG-TMJ' }],
  }),
  makeProduct({
    id: '2507',
    handle: 'manual-lymphatic-techniques-for-the-orthopedic-manual-therapist',
    title: 'Manual Lymphatic Techniques for Orthopedic Manual Therapist',
    short_description:
      'BOOK - Practical manual lymphatic drainage and orthopedic rehabilitation applications for manual therapists.',
    description:
      '<p>BOOK - Practical manual lymphatic drainage and orthopedic rehabilitation applications for manual therapists.</p>',
    price: 65.00,
    sku: 'MLT-OMT',
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: 'Lymph-Balancing-Products',
    categoryName: 'Fascia and Lymph Products',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [{ name: 'Item ID', value: 'MLT-OMT' }],
  }),
  makeProduct({
    id: '2601',
    handle: 'adv-pak-craniosacral-therapy',
    title: 'Adv-Pak: CranioSacral Therapy',
    short_description:
      'The Adv-Pak series includes ADV1, ADV2 and CST Diplomate Certification (CST-D). Convenient $100/month schedule. Your Savings: $600!',
    description:
      '<p>This is a United States/Canada* seminar series package that offers you a substantial discount for the seminars. And the payment is set up on a convenient schedule of $100 per month, so it helps you to budget for your continuing education. The Adv-Pak series includes ADV1, ADV2 and CST Diplomate Certification (CST-D).</p><p><strong>Your Savings: $600!</strong></p><p><em>* This program is available for United States/Canada courses only, and excludes classes in Puerto Rico and in-house locations.</em></p>',
    price: 100.00,
    sku: 'ADV-PAK-CST',
    image: '/assets/iahe-core-pak.jpg',
    categoryHandle: 'Starter-Packages-and-Kits',
    categoryName: 'Starter Kits and Package Sets',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [
      { name: 'Program Savings', value: '$600' },
      { name: 'Included Series', value: 'ADV1, ADV2, CST-D Certification' },
    ],
  }),
  makeProduct({
    id: '2602',
    handle: 'trak-pak-craniosacral-therapy-immune-response',
    title: 'Trak-Pak: CranioSacral Therapy and Immune Response',
    short_description:
      'The Trak-Pak for CranioSacral Therapy Immune Response includes CSIR, CSIRAB, CSIREX, CSIRPE and CSIRTH. Convenient $100/month schedule. Your Savings: $1300!',
    description:
      '<p>This is a United States/Canada* seminar series package that offers you a substantial discount for the seminars. And the payment is set up on a convenient schedule of $100 per month, so it helps you to budget for your continuing education. The Trak-Pak for the CranioSacral Therapy Immune Response series includes CSIR. CSIRAB, CSIREX CSIRPE and CSIRTH.</p><p><strong>Your Savings: $1300!</strong></p><p><em>*This program is available for United States/Canada courses only, and excludes classes in Puerto Rico and in-house locations.</em></p>',
    price: 100.00,
    sku: 'TRAK-PAK-CSIR',
    image: '/assets/iahe-core-pak.jpg',
    categoryHandle: 'Starter-Packages-and-Kits',
    categoryName: 'Starter Kits and Package Sets',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [
      { name: 'Program Savings', value: '$1300' },
      { name: 'Included Series', value: 'CSIR, CSIRAB, CSIREX, CSIRPE, CSIRTH' },
    ],
  }),
  makeProduct({
    id: '2603',
    handle: 'core-pak-craniosacral-therapy',
    title: 'Core-Pak: CranioSacral Therapy',
    short_description:
      'The CranioSacral Therapy Core-Pak series includes CS1, CS2, SER1, SER2, Self-Care Online Videos and CST-T Certification (CST-T). Your Savings: $1430!',
    description:
      '<p>This is a United States/Canada* seminar series package that offers you a substantial discount for the seminars. And the payment is set up on a convenient schedule of $100 per month, so it helps you to budget for your continuing education. The CranioSacral Therapy Core-Pak series includes CS1, CS2, SER1, SER2, Self-Care Online Videos and CST-T Certification (CST-T).</p><p><strong>Your Savings: $1430!</strong></p><p><em>*This program is available for United States/Canada courses only, and excludes classes in Puerto Rico and in-house locations.</em></p>',
    price: 100.00,
    sku: 'CORE-PAK-CST',
    image: '/assets/iahe-core-pak.jpg',
    categoryHandle: 'Starter-Packages-and-Kits',
    categoryName: 'Starter Kits and Package Sets',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [
      { name: 'Program Savings', value: '$1430' },
      { name: 'Included Series', value: 'CS1, CS2, SER1, SER2, Self-Care Online Videos, CST-T Certification' },
    ],
  }),
  makeProduct({
    id: '2604',
    handle: 'core-pak-neural-manipulation',
    title: 'Core-Pak: Neural Manipulation',
    short_description:
      'The Neural Manipulation Core-Pak series includes NM1, NM2, NM3, NM4 and NM Certification. Convenient $100/month schedule. Your Savings: $1080!',
    description:
      '<p>This is a United States/Canada* seminar series package that offers you a substantial discount for the seminars. And the payment is set up on a convenient schedule of $100 per month, so it helps you to budget for your continuing education. The Neural Manipulation Core-Pak series includes NM1, NM2, NM3, NM4 and NM Certification.</p><p><strong>Your Savings: $1080!</strong></p><p><em>*This program is available for United States/Canada courses only, and excludes classes in Puerto Rico and in-house locations.</em></p>',
    price: 100.00,
    sku: 'CORE-PAK-NM',
    image: '/assets/iahe-core-pak.jpg',
    categoryHandle: 'Starter-Packages-and-Kits',
    categoryName: 'Starter Kits and Package Sets',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [
      { name: 'Program Savings', value: '$1080' },
      { name: 'Included Series', value: 'NM1, NM2, NM3, NM4, NM Certification' },
    ],
  }),
  makeProduct({
    id: '2605',
    handle: 'core-pak-visceral-manipulation',
    title: 'Core-Pak: Visceral Manipulation',
    short_description:
      'The Visceral Manipulation Core-Pak series includes VM1, VM2, VM3, VM4, VM5, VM1-4 Virtual Component Videos and VM Certification (CVTP). Your Savings: $1975!',
    description:
      '<p>This is a United States/Canada* seminar series package that offers you a substantial discount for the seminars. And the payment is set up on a convenient schedule of $100 per month, so it helps you to budget for your continuing education. The Visceral Manipulation Core-Pak series includes VM1, VM2, VM3, VM4, VM5, VM1-4 Virtual Component Videos and VM Certification (CVTP).</p><p><strong>Your Savings: $1975!</strong></p><p><em>*This program is available for United States/Canada courses only, and excludes classes in Puerto Rico and in-house locations.</em></p>',
    price: 100.00,
    sku: 'CORE-PAK-VM',
    image: '/assets/iahe-core-pak.jpg',
    categoryHandle: 'Starter-Packages-and-Kits',
    categoryName: 'Starter Kits and Package Sets',
    ancestorCategories: [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }],
    specs: [
      { name: 'Program Savings', value: '$1975' },
      { name: 'Included Series', value: 'VM1-VM5, Virtual Component Videos, CVTP Certification' },
    ],
  }),
];

const RAW_SCHEDULES = require('./mock-schedules-data.json');
const CANADA_HREF_SET = new Set(RAW_SCHEDULES.canada.items.map((i) => i.href.toLowerCase()));
const INTL_HREF_SET = new Set(RAW_SCHEDULES.intl.items.map((i) => i.href.toLowerCase()));
const EXISTING_HANDLE_SET = new Set(PRODUCTS.map((p) => p.handle.toLowerCase()));
const SCHEDULE_BY_HREF = new Map();

function buildScheduleProduct(item, idx) {
  const href = item.href || '';
  const hrefLower = href.toLowerCase();
  if (SCHEDULE_BY_HREF.has(hrefLower)) return SCHEDULE_BY_HREF.get(hrefLower);

  const label = String(item.label || '').trim();
  const isIntl = INTL_HREF_SET.has(hrefLower);
  const isCanada = CANADA_HREF_SET.has(hrefLower);
  const segs = href.split('/').filter(Boolean);
  const isPatientInfo = segs[0] && segs[0].toLowerCase() === 'patient-info';
  const rawIdMatch = href.match(/\/id\.(\d+)\//i);
  const lastSeg = rawIdMatch ? `id-${rawIdMatch[1]}` : (segs[segs.length - 1] || `seminar-${idx + 1}`);
  const normHandle = lastSeg.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const firstSpace = label.indexOf(' ');
  const courseCode = firstSpace > 0 ? label.slice(0, firstSpace) : 'SEMINAR';
  const restLabel = firstSpace > 0 ? label.slice(firstSpace + 1) : label;
  const subHandle = segs[0] && segs[0].toLowerCase() === 'workshops' && segs[1] ? segs[1] : (isIntl ? 'Intl-Seminars-Taught-in-English' : isCanada ? 'Seminar-Schedule-in-Canada' : 'IAHE-Seminar-Schedule-in-Date-Order');
  const subName = subHandle.replace(/-/g, ' ');

  const schedHandles = ['iahe-seminar-schedule-in-date-order', 'workshops'];
  if (isCanada) schedHandles.push('seminar-schedule-in-canada');
  if (isIntl) schedHandles.push('intl-seminars-taught-in-english');
  if (subHandle) schedHandles.push(subHandle.toLowerCase());

  const yearMatch = restLabel.match(/^(.+?\b20\d{2})\s+(.+)$/);
  const dateDisplay = yearMatch ? yearMatch[1].trim() : (item.startdate || 'Scheduled');
  const locDisplay = yearMatch ? yearMatch[2].trim() : restLabel;
  const fullTitle = yearMatch ? `${courseCode} — ${dateDisplay} — ${locDisplay}` : label;

  let productHandle = normHandle;
  let suffix = 1;
  while (EXISTING_HANDLE_SET.has(productHandle)) {
    productHandle = `${normHandle}-${suffix++}`;
  }
  EXISTING_HANDLE_SET.add(productHandle);

  const prod = makeProduct({
    id: String(5000 + idx),
    handle: productHandle,
    url: href,
    title: fullTitle,
    short_description: `${label}. ${isIntl ? 'Taught in English outside of North America. Please contact the Satellite/Sponsor to register.' : isPatientInfo ? 'Patient treatment program sponsored by IAHE / Upledger Foundation.' : 'Continuing-education seminar offered through IAHE.'}`,
    description: `<p><strong>Course:</strong> ${label}</p><p><strong>Dates:</strong> ${dateDisplay}<br><strong>Location:</strong> ${locDisplay}</p><p>${isIntl ? 'Please contact the local international Satellite/Sponsor for registration details and pricing.' : 'Register online through IAHE. Review prerequisite requirements before enrolling.'}</p>`,
    price: isIntl ? 0 : 795.00,
    hidePrice: isIntl || isPatientInfo,
    hideAddToCart: isIntl || isPatientInfo,
    sku: lastSeg.toUpperCase(),
    image: '/assets/no-image-648470868736026.webp',
    categoryHandle: subHandle,
    categoryName: subName,
    categoryUrl: isPatientInfo ? '/Patient-Info' : `/Workshops/${subHandle}`,
    ancestorCategories: isPatientInfo
      ? [{ handle: 'Patient-Info', name: 'Patient Info', url: '/Patient-Info' }]
      : [{ handle: 'Workshops', name: 'Workshops', url: '/Workshops' }],
    scheduleHandles: schedHandles,
    stock: 20,
    specs: [
      { name: 'Course Dates', value: dateDisplay },
      { name: 'Location', value: locDisplay },
      { name: 'CEU / Contact Hours', value: '24 Contact Hours' },
      ...(isIntl ? [{ name: 'Registration', value: 'Contact International Satellite / Sponsor' }] : []),
    ],
  });

  SCHEDULE_BY_HREF.set(hrefLower, prod);
  if (!isPatientInfo) {
    PRODUCTS.push(prod);
  }
  return prod;
}

const SCHEDULE_DATE_ORDER_PRODUCTS = RAW_SCHEDULES.dateOrder.items.map((item, idx) => buildScheduleProduct(item, idx));
const SCHEDULE_CANADA_PRODUCTS = RAW_SCHEDULES.canada.items.map((item, idx) => buildScheduleProduct(item, 9000 + idx));
const SCHEDULE_INTL_PRODUCTS = RAW_SCHEDULES.intl.items.map((item, idx) => buildScheduleProduct(item, 9500 + idx));

const CATEGORIES_DEF = [
  { handle: 'All-Products', name: 'All Products', description: 'Complete IAHE peer-reviewed catalog of textbooks, anatomical models, charts, learning tools, and online videos.' },
  { handle: 'New-Releases', name: 'New Releases', description: 'Newly released products.' },
  { handle: 'Audio-and-Visual', name: 'Audio and Visual', description: 'Educational DVDs, audio programs, and clinical demonstration media.' },
  { handle: 'Online-Videos', name: 'Audio and Visual - Online Videos', description: 'On-demand streaming clinical demonstrations and lectures.' },
  { handle: 'Books', name: 'Books', description: 'Foundational books on CranioSacral Therapy, Visceral Manipulation, Neural Manipulation, and integrative care.' },
  { handle: 'EBooks', name: 'EBooks', description: 'Digital editions of IAHE textbooks and clinical guides.' },
  { handle: 'Textbooks', name: 'Textbooks', description: 'Comprehensive clinical textbooks and pocket guides used across IAHE seminars worldwide.' },
  { handle: 'Starter-Packages-and-Kits', name: 'Starter Kits and Package Sets', description: 'Bundled study packages and Core-Pak programs for students and practitioners.' },
  { handle: 'Anatomical-Models', name: 'Anatomical Models', description: 'Didactic cranial, spinal, and visceral anatomical models for study and patient education.' },
  { handle: 'Charts-and-Posters', name: 'Charts and Posters', description: 'Laminated wall posters and clinical anatomy charts.' },
  { handle: 'Consumer-Information-brochures', name: 'Consumer Information/Brochures', description: 'Patient education brochures for clinics and outreach.' },
  { handle: 'Health-and-Wellness', name: 'Health and Wellness', description: 'Self-care tools and wellness resources.' },
  { handle: 'Trifold-Reference-Charts', name: 'Trifold Reference Charts', description: 'Compact laminated clinical reference guides.' },
  { handle: 'Learning-Tools', name: 'Learning Tools', description: 'Still Point Inducers, palpation aids, and hands-on practice tools.' },
  { handle: 'CranioSacral-Therapy-Products', name: 'CranioSacral Therapy Products', description: 'Resources supporting the Upledger Institute CranioSacral Therapy curriculum.' },
  { handle: 'Visceral-Manipulation-Products', name: 'Visceral Manipulation Products', description: 'Textbooks and tools supporting the Barral Institute Visceral Manipulation curriculum.' },
  { handle: 'Neural-Manipulation-Products', name: 'Neural Manipulation Products', description: 'Resources for peripheral and neuromeningeal manual therapy.' },
  { handle: 'New-Manual-Articular-Approach-Products', name: 'New Manual Articular Approach Products', description: 'Articular and joint mobilization clinical guides.' },
  { handle: 'Lymph-Balancing-Products', name: 'Fascia and Lymph Products', description: 'Fascial and lymphatic manual therapy educational materials.' },
  { handle: 'SALE-Items', name: '*SALE ITEMS', description: 'Current promotional savings on select IAHE books, kits, and anatomical models.' },
  { handle: 'Viewing-Online-Videos-Only', name: 'Viewing Online Videos', description: 'Thank you for your purchase of an online video program. See new access instructions below.' },
];

const DISTRIBUTOR_CATEGORIES_DEF = [
  { handle: 'Distributors', name: 'Healthcare Product Distributors', description: 'Join us in enhancing the health and education of your customers!' },
  { handle: 'Healthcare-Professionals', name: 'Healthcare Professionals', description: 'Products for Healthcare Professionals' },
  { handle: 'General-Public', name: 'General Public', description: 'Products for the General Public' },
  { handle: 'products-hp', name: 'Products for Healthcare Professionals', description: 'Clinical tools, pocket guides, models, and wall charts for healthcare professionals.' },
  { handle: 'books-hp', name: 'Books for Healthcare Professionals', description: 'Peer-reviewed books and clinical texts for healthcare professionals.' },
  { handle: 'charts-and-posters-hp', name: 'Charts and Posters for Healthcare Professionals', description: 'Laminated anatomical wall posters and trifold reference charts.' },
  { handle: 'homestudy-programs-and-dvds-hp', name: 'Homestudy Programs and DVDs', description: 'Homestudy programs and educational DVDs for healthcare professionals.' },
  { handle: 'products-gp', name: 'Products for the General Public', description: 'Self-help wellness tools designed for the general public.' },
  { handle: 'books-gp', name: 'Books for the General Public', description: 'Accessible patient and public health books on CranioSacral Therapy and Visceral Manipulation.' },
  { handle: 'patient-info', name: 'Patient Information and Resources', description: '' },
];

const CATEGORY_HANDLE_ALIASES = {
  online_videos: 'online-videos',
  anatomical_models: 'anatomical-models',
  charts: 'charts-and-posters',
  'starter-kits-and-package-sets': 'starter-packages-and-kits',
  'fascia-and-lymph-products': 'lymph-balancing-products',
  'viewing-online-videos': 'viewing-online-videos-only',
  products: 'product-list',
  'barral-visceral-and-neural-manipulation-new-manual-articular-approach-brain': 'barral-institute',
  'upledger-craniosacral-therapy': 'upledger-cst-courses',
  'seminars-at-upledger-institute-international': 'seminars-scheduled-at-upledger-institute-international-classroom',
  'healing-from-the-core': 'healing-from-the-core-workshops',
  'fascial-integration': 'fascial-integration-workshops-schonfeld',
  'zero-balancing': 'zero-balancing-workshops-smith',
  'visceral-manipulation': 'visceral-manipulation-barral',
  seminar: 'iahe-seminar-schedule-in-date-order',
  memberships: 'iahp',
  resources: 'all-products',
};

function resolveCanonicalCategoryHandle(handle) {
  const norm = String(handle || '').toLowerCase();
  return CATEGORY_HANDLE_ALIASES[norm] || norm;
}

const WORKSHOPS_DEF = [
  { handle: 'Barral-Institute', name: 'Barral Visceral and Neural Manipulation, New Manual Articular Approach, Brain', description: 'Jean-Pierre Barral, DO, MRO(F), RPT & Alain Croibier, DO, MRO(F)', thumbnail: '/assets/iahe-barral-logo.jpg' },
  { handle: 'Upledger-CST-Courses', name: 'Upledger CranioSacral Therapy', description: 'John E. Upledger, DO, OMM', thumbnail: '/assets/iahe-upledger-logo.jpg' },
  { handle: 'Online-Learning-Workshops', name: 'Online Learning Programs and Workshops', description: 'Free and For Pay Programs. Please keep checking back for more!', thumbnail: '' },
  { handle: 'Patient-Demonstration-Opportunity', name: 'Patient Demonstration Opportunity', description: 'View a list of classes that offer real patient demonstrations during class.', thumbnail: '' },
  { handle: 'Intl-Seminars-Taught-in-English', name: 'Seminars in English outside of North America', description: 'This is a complete listing of all seminars offered outside of North America, taught in English.', thumbnail: '' },
  { handle: 'Seminar-Schedule-in-Canada', name: 'Seminar Schedule in Canada', description: 'This is a complete listing of all seminars in Canada.', thumbnail: '' },
  { handle: 'IAHE-Seminar-Schedule-in-Date-Order', name: 'IAHE Seminar Schedule in Date Order', description: 'This is a complete listing of all seminars in date order.', thumbnail: '' },
  { handle: 'Seminars-Scheduled-at-Upledger-Institute-International-Classroom', name: 'Seminars at Upledger Institute International', description: 'View classes at Upledger Institute International', thumbnail: '' },
  { handle: 'Healing-From-the-Core-Workshops', name: 'Healing From the Core', description: 'Suzanne Scurlock, CMT, CST-D', thumbnail: '/assets/iahe-hfc-logo.jpg' },
  { handle: 'Body-Alchemy', name: 'Body Alchemy', description: 'Rebecca M. Ridge Ph.D, TEP', thumbnail: '' },
  { handle: 'Fascial-Integration-Workshops-Schonfeld', name: 'Fascial Integration', description: 'Bruce Schonfeld Advanced Rolfer', thumbnail: '/assets/iahe-fascial-logo.jpg' },
  { handle: 'The-Feldenkrais-Method', name: 'The Feldenkrais Method', description: 'Ann Harman, DO', thumbnail: '/assets/iahe-feldenkrais-logo.jpg' },
  { handle: 'Neuromuscular-Therapy', name: 'Neuromuscular Therapy', description: 'Judith DeLany, LMT', thumbnail: '/assets/iahe-nmt-logo.jpg' },
  { handle: 'Stecco-Fascial-Manipulation', name: 'Stecco Fascial Manipulation', description: 'Luigi Stecco PT and Antonio Stecco, MD', thumbnail: '/assets/iahe-stecco-logo.jpg' },
  { handle: 'Zero-Balancing-Workshops-Smith', name: 'Zero Balancing', description: 'Fritz Smith, MD', thumbnail: '/assets/iahe-zerobalancing-logo.jpg' },
];

const WORKSHOP_SUBS_DEF = [
  { handle: 'Visceral-Manipulation-Barral', parent: 'Barral-Institute', name: 'Visceral Manipulation', description: 'Jean-Pierre Barral, DO, MRO(F), RPT' },
  { handle: 'Neural-Manipulation', parent: 'Barral-Institute', name: 'Neural Manipulation', description: 'Jean-Pierre Barral, DO, MRO(F), RPT & Alain Croibier, DO, MRO(F)' },
  { handle: 'New-Manual-Articular-Approach', parent: 'Barral-Institute', name: 'New Manual Articular Approach', description: 'Jean-Pierre Barral, DO, MRO(F), RPT & Alain Croibier, DO, MRO(F)' },
  { handle: 'Manual-Approach-to-the-Brain', parent: 'Barral-Institute', name: 'Manual Approach to the Brain', description: 'Jean-Pierre Barral, DO, MRO(F), RPT' },
  { handle: 'Fascial-Decoding', parent: 'Barral-Institute', name: 'Fascial Decoding', description: 'Serge Paoletti, DO (UK)' },
  { handle: 'BI-Support-Information', parent: 'Barral-Institute', name: 'Support Information', description: 'Curriculum flowchart, Complete Seminar Schedule, BI Curriculum Descriptions, and Barral Institute Policies.' },
  { handle: 'Abdomen-1-VM1', parent: 'Visceral-Manipulation-Barral', name: 'Abdomen 1 (VM1)', description: 'Functional biomechanics and manual evaluation of the abdominal cavity.' },
  { handle: 'Abdomen-2-VM2', parent: 'Visceral-Manipulation-Barral', name: 'Abdomen 2 (VM2)', description: 'Deeper abdominal organs: kidneys, spleen, pancreas, and omental attachments.' },
  { handle: 'The-Thorax-VM4', parent: 'Visceral-Manipulation-Barral', name: 'The Thorax (VM4)', description: 'Thoracic viscera, pleura, pericardium, and mediastinum.' },

  // All 35 Upledger CranioSacral Therapy subcategories matching https://shop.iahe.com/Workshops/Upledger-CST-Courses
  { handle: 'CranioSacral-Therapy-1-CS1', parent: 'Upledger-CST-Courses', name: 'CranioSacral Therapy 1 (CS1)', description: 'Assessment of Central Nervous System and Fascia for Full Body Treatment Protocol. Prerequisite: Licensed healthcare practitioner, student in healthcare program or graduate awaiting licensure/accreditation with light-touch palpation experience.' },
  { handle: 'CranioSacral-Therapy-2-CS2', parent: 'Upledger-CST-Courses', name: 'CranioSacral Therapy 2 (CS2)', description: 'Moving Beyond the Dura for Assessing Acute and Chronic Conditions. Prerequisite: CranioSacral Therapy 1 (CS1) and thorough working knowledge of the 10-Step Protocol.' },
  { handle: 'SomatoEmotional-Release-1-SER1', parent: 'Upledger-CST-Courses', name: 'SomatoEmotional Release 1 (SER1)', description: 'Full Range of CranioSacral Therapy Tools for Supporting Gentle Trauma Resolution. Prerequisite: CranioSacral Therapy 2 (CS2) in-person class or equivalent.' },
  { handle: 'SomatoEmotional-Release-2-SER2', parent: 'Upledger-CST-Courses', name: 'SomatoEmotional Release 2 (SER2)', description: 'Intention, Inner Physician and Dialogue - Deepening Principles and Practice of Upledger CranioSacral Therapy. Prerequisite: SomatoEmotional Release 1 (SER1).' },
  { handle: 'Advanced-CranioSacral-Therapy', parent: 'Upledger-CST-Courses', name: 'Advanced CranioSacral Therapy', description: 'ADV1. Prerequisite: SomatoEmotional Release 2 (SER2).' },
  { handle: 'CST-Study-Resources', parent: 'Upledger-CST-Courses', name: 'CST Study Resources', description: 'Prerequisite: Varies' },
  { handle: 'CST-Techniques-Certification-Applicant-Preparation-CATP', parent: 'Upledger-CST-Courses', name: 'CST Techniques Certification Applicant Preparation (CATP)', description: 'Prerequisite: CranioSacral Therapy 2 (CS2) and be in process of CST Certification' },
  { handle: 'CranioSacral-Dissection-CSD', parent: 'Upledger-CST-Courses', name: 'CranioSacral Dissection (CSD)', description: 'Prerequisite: CranioSacral Therapy 1 (CS1)' },
  { handle: 'SomatoEmotional-Release-Technique-Mastering-the-Inner-Physician-SERTIP', parent: 'Upledger-CST-Courses', name: 'SomatoEmotional Release Technique: Mastering the Inner Physician (SERTIP)', description: 'Prerequisite: SomatoEmotional Release 1 (SER1). Formerly known as: Therapeutic Imagery and Dialogue (TIDI)' },
  { handle: 'The-Brain-Speaks-1', parent: 'Upledger-CST-Courses', name: 'The Brain Speaks 1 (TBS1)', description: 'CranioSacral Therapy Techniques for Listening to and Working with the Brain. Prerequisite: SomatoEmotional Release 1 (SER1)' },
  { handle: 'The-Brain-Speaks-2', parent: 'Upledger-CST-Courses', name: 'The Brain Speaks 2 (TBS2)', description: 'Addressing Developmental Trauma and Unresolved Shock Trauma and their roles in Brain Dysfunctions and Conditions. Prerequisite: The Brain Speaks 1 (TBS1).' },
  { handle: 'CranioSacral-Therapy-Applications-for-Concussion-CSTAC', parent: 'Upledger-CST-Courses', name: 'CranioSacral Therapy Applications for Concussion (CSTAC)', description: 'Prerequisite: SomatoEmotional Release 1 (SER1)' },
  { handle: 'CST-Touching-The-Brain-Stimulating-Self-Correction-Through-the-Glial-Interface', parent: 'Upledger-CST-Courses', name: 'CST Touching The Brain: Stimulating Self-Correction - Glial Interface (CTTB1-2)', description: 'Prerequisite CTTB1: CranioSacral Therapy 2 (CS2); Prerequisite CTTB2: CTTB1.' },
  { handle: 'CranioSacral-Therapy-for-Pediatrics-1-CSP1', parent: 'Upledger-CST-Courses', name: 'CranioSacral Therapy for Pediatrics 1 (CSP1)', description: 'A Comprehensive Overview Needed to Appropriately and Effectively Treat Children and Babies Three Months and Older. Prerequisite: SomatoEmotional Release 1 (SER1)' },
  { handle: 'CranioSacral-Therapy-for-Pediatrics-2-CSP2', parent: 'Upledger-CST-Courses', name: 'CranioSacral Therapy for Pediatrics 2 (CSP2)', description: 'Deepening Family Dynamics Application, Brain Anatomy and Physiology, and Creative Dialoguing for Fine-Tuning Pediatric Treatment. Prerequisite: CranioSacral Therapy for Pediatrics (CSP1)' },
  { handle: 'CranioSacral-Applications-for-Conception-Pregnancy-and-Birthing', parent: 'Upledger-CST-Courses', name: 'CranioSacral Applications for Conception, Pregnancy and Birthing (CCPB1)', description: 'Prerequisite: SomatoEmotional Release 1 (SER1)' },
  { handle: 'CST-via-the-Matrix-CSTMAP', parent: 'Upledger-CST-Courses', name: 'CST via the Matrix; Addressing our Primal Health-Embodying our Embryo (CSTMAP)', description: 'Prerequisite: SomatoEmotional Release 1' },
  { handle: 'CST-for-Infants-with-Special-Circumstances-CSISC', parent: 'Upledger-CST-Courses', name: 'CranioSacral Therapy for Infants with Special Circumstances (CSISC)', description: 'Prerequisite: Approved application and CSP1 or CCPB1.' },
  { handle: 'Sensory-Integration-for-CranioSacral-Therapists-SICS', parent: 'Upledger-CST-Courses', name: 'Sensory Integration for CranioSacral Therapists (SICS)', description: 'Sensory Processing Disorder and Autism Applications. Prerequisite: CranioSacral Therapy 1 and a thorough working knowledge of the 10-Step Protocol.' },
  { handle: 'CranioSacral-Therapy-and-the-Immune-Response-CSIR', parent: 'Upledger-CST-Courses', name: 'CranioSacral Therapy and the Immune Response Curriculum', description: 'Detailed A&P of the Immune System – Palpation, Mapping, and Application of CST to Issues Caused by Inflammation. Prerequisite: SomatoEmotional Release 1 (SER1)' },
  { handle: 'CranioSacral-Therapy-for-Longevity-Reversal-of-the-Aging-Process-CSLRAP', parent: 'Upledger-CST-Courses', name: 'CST for Longevity: Reversal of the Aging Process (CSLRAP)', description: 'Prerequisite: SomatoEmotional Release 1 (SER1) or CTTB1.' },
  { handle: 'CranioSacral-Therapy-Beyond-the-Cranial-Base-BCB', parent: 'Upledger-CST-Courses', name: 'CranioSacral Therapy; Beyond the Cranial Base (BCB)', description: 'Prerequisite: SomatoEmotional Release 1 (SER1)' },
  { handle: 'CST-and-Working-with-Chronic-Depletion-CSWCD', parent: 'Upledger-CST-Courses', name: 'CST and Working with Chronic Depletion (CSWCD)', description: 'Prerequisite: SomatoEmotional Release 1 (SER1)' },
  { handle: 'Developing-and-Deepening-CranioSacral-Presence-DDCSP', parent: 'Upledger-CST-Courses', name: 'Developing and Deepening CranioSacral Presence (DDCSP)', description: 'Prerequisite: CranioSacral Therapy 1 (CS1)' },
  { handle: 'CranioSacral-Therapy-for-Cranial-Nerves-1-CSCN1', parent: 'Upledger-CST-Courses', name: 'CranioSacral Therapy for Cranial Nerves 1 (CSCN1)', description: 'Prerequisite: CranioSacral Therapy 2 (CS2), ability to palpate the craniosacral rhythm well, and at least 25 face/mouth protocols from CS2.' },
  { handle: 'CST-Listening-to-the-Second-Brain-The-Enteric-Nervous-System-CLSB', parent: 'Upledger-CST-Courses', name: 'CST: Listening to the Second Brain-The Enteric Nervous System (CLSB)', description: 'Prerequisite: SomatoEmotional Release 1 (SER1)' },
  { handle: 'CranioSacral-Therapy-and-Cyclus-Vitae', parent: 'Upledger-CST-Courses', name: 'CranioSacral Therapy and Cyclus Vitae (Life Cycle): Grief, Loss and Dying (CSCV)', description: 'Prerequisite: SomatoEmotional Release 2 (SER2) or SER1 and completed questionnaire.' },
  { handle: 'CranioSacral-Therapy-Stress-Trauma-Response-CSSTR', parent: 'Upledger-CST-Courses', name: 'CranioSacral Therapy and the Stress Trauma Response (CSSTR)', description: 'Prerequisite: CranioSacral Therapy 2 (CS2)' },
  { handle: 'Structure-and-Energy', parent: 'Upledger-CST-Courses', name: 'Structure and Energy', description: 'Prerequisite: varies, see individual classes' },
  { handle: 'Unwinding-Meridians-Applying-Acupuncture-Principles-to-CST-UMAC', parent: 'Upledger-CST-Courses', name: 'Unwinding Meridians: Applying Acupuncture Principles to CST (UMAC)', description: 'Prerequisite: CranioSacral Therapy (CS2) for UMAC1; UMAC1 for UMAC2, UMAC3, UMAC4.' },
  { handle: 'BioAquatic-Explorations', parent: 'Upledger-CST-Courses', name: 'BioAquatic Explorations/Dolphins', description: 'Prerequisite: Varies from none to CranioSacral Therapy 1 to Advanced CranioSacral Therapy' },
  { handle: 'CranioSacral-Presentation-Tools-CSPT', parent: 'Upledger-CST-Courses', name: 'CranioSacral Presentation Tools (CSPT)', description: 'Prerequisite: Successful completion of SomatoEmotional Release 1 and at least two CS1 teaching-assistant assignments.' },
  { handle: 'Clinical-Applications-of-CranioSacral-Therapy', parent: 'Upledger-CST-Courses', name: 'Clinical Applications', description: 'Prerequisite: Varies from CranioSacral Therapy 2 (CS2) to Advanced CranioSacral Therapy (ADV)' },
  { handle: 'CranioSacral-Therapy-Introductory-Programs', parent: 'Upledger-CST-Courses', name: 'CranioSacral Therapy Introductory Programs', description: 'Prerequisite: None; program intent varies for laypersons, students or healthcare practitioners.' },
  { handle: 'UI-Support-Information', parent: 'Upledger-CST-Courses', name: 'Support Information', description: 'Curriculum flowchart, Complete Seminar Schedule, UI Curriculum and Seminar Descriptions, and Upledger Institute Policies.' },

  // Online Learning Programs and Workshops
  { handle: 'Free-1-3-hour-Online-Programs', parent: 'Online-Learning-Workshops', name: 'FREE 1-3 Hour Online Programs - All Institutes', description: '' },
  { handle: 'Online-Learning-Programs-and-Workshops-all-Institutes', parent: 'Online-Learning-Workshops', name: 'Online Learning - All Institutes - Free and For-Pay', description: '' },
  { handle: 'Barral-Institute-Online-Learning-Programs-and-Workshops', parent: 'Online-Learning-Workshops', name: 'Barral Institute Online Learning - Free and For-Pay', description: '' },
  { handle: 'Upledger-Institute-International-Online-Learning-Programs-and-Workshops', parent: 'Online-Learning-Workshops', name: 'Upledger Institute Intl Online Learning - Free and For-Pay', description: '' },

  { handle: 'Barral-Practitioner-Listing-for-IPPS', parent: 'Barral-Institute', name: 'Barral Practitioner Listing for IPPS', description: 'Barral Institute practitioner resources and International Pelvic Pain Society (IPPS) listings.' },
];

const ALL_CATEGORIES = [...CATEGORIES_DEF, ...DISTRIBUTOR_CATEGORIES_DEF, ...WORKSHOPS_DEF, ...WORKSHOP_SUBS_DEF];

function getProductsForCategoryHandle(handle) {
  const norm = resolveCanonicalCategoryHandle(handle || 'All-Products');
  if (norm === 'featured-products' || norm === 'featured_products') {
    return PRODUCTS.slice(0, 10);
  }
  if (norm === 'all-products' || norm === 'product-list' || norm === 'new-releases') {
    return PRODUCTS.slice(0, 11);
  }
  if (norm === 'viewing-online-videos-only') {
    return [];
  }
  if (norm === 'distributors') {
    return [];
  }
  if (norm === 'patient-info') {
    return PRODUCTS.filter((p) => ['still-point-inducer', 'your-inner-physician-and-you'].includes(p.handle));
  }
  if (norm === 'healthcare-professionals' || norm === 'products-hp') {
    return PRODUCTS.filter((p) =>
      [
        'visceral-connective-tissue-pocket-guide',
        'craniosacral-system-wall-chart',
        'still-point-inducer',
        'visceral-manipulation-motility-testing-pocket-guide',
        'visceral-manipulation-mobility-testing-pocket-guide',
        'tmj-evaluation-and-treatment-plan-pocket-guide',
        'craniosacral-system-trifold-reference-chart',
        'manual-lymphatic-techniques-for-the-orthopedic-manual-therapist',
      ].includes(p.handle)
    );
  }
  if (norm === 'books-hp') {
    return PRODUCTS.filter((p) =>
      [
        'an-answer-to-your-pain',
        'your-inner-physician-and-you',
        'synoviolymphatic-system-of-the-extremities',
        'manual-therapy-approach-to-the-brain-volume-1',
        'manual-therapy-approach-to-the-brain-volume-2',
        'visceral-connective-tissue-pocket-guide',
        'visceral-manipulation-motility-testing-pocket-guide',
        'visceral-manipulation-mobility-testing-pocket-guide',
        'tmj-evaluation-and-treatment-plan-pocket-guide',
      ].includes(p.handle)
    );
  }
  if (norm === 'charts-and-posters-hp') {
    return PRODUCTS.filter((p) =>
      [
        'avenue-of-expression-trifold-reference-chart',
        'craniosacral-system-trifold-reference-chart',
        'craniosacral-system-wall-chart',
        'fascia-the-interwoven-body-wall-chart',
        'the-second-brain-understand-your-gut-and-achieve-better-health',
        'unwinding-the-meridians-in-the-eyes-trifold-reference-chart',
      ].includes(p.handle)
    );
  }
  if (norm === 'homestudy-programs-and-dvds-hp') {
    return [];
  }
  if (norm === 'general-public' || norm === 'products-gp') {
    return PRODUCTS.filter((p) => ['still-point-inducer', 'an-answer-to-your-pain'].includes(p.handle));
  }
  if (norm === 'books-gp') {
    return PRODUCTS.filter((p) => ['an-answer-to-your-pain', 'your-inner-physician-and-you'].includes(p.handle));
  }
  if (norm === 'sale-items') {
    return PRODUCTS.filter((p) => p.on_sale);
  }
  if (norm === 'books' || norm === 'textbooks') {
    return PRODUCTS.filter((p) => ['Textbooks', 'Books', 'Starter-Packages-and-Kits'].includes(p.category.handle));
  }
  if (norm === 'health-and-wellness' || norm === 'learning-tools') {
    return PRODUCTS.filter((p) => ['still-point-inducer', 'your-inner-physician-and-you'].includes(p.handle));
  }
  if (norm === 'starter-packages-and-kits') {
    return PRODUCTS.filter((p) => p.category.handle === 'Starter-Packages-and-Kits');
  }
  if (norm === 'charts-and-posters' || norm === 'trifold-reference-charts') {
    return PRODUCTS.filter((p) =>
      ['Charts-and-Posters', 'Trifold-Reference-Charts', 'Visceral-Manipulation-Products'].includes(p.category.handle)
    );
  }
  if (
    norm === 'visceral-manipulation-products' ||
    norm === 'neural-manipulation-products' ||
    norm === 'new-manual-articular-approach-products' ||
    norm === 'lymph-balancing-products' ||
    norm === 'craniosacral-therapy-products'
  ) {
    return PRODUCTS.filter((p) =>
      ['Visceral-Manipulation-Products', 'Textbooks', 'Starter-Packages-and-Kits', 'Lymph-Balancing-Products', 'Health-and-Wellness'].includes(p.category.handle)
    );
  }
  if (norm === 'workshops') {
    return PRODUCTS.filter((p) => Array.isArray(p.schedule_handles) && p.schedule_handles.includes('workshops'));
  }

  if (norm === 'iahe-seminar-schedule-in-date-order') {
    return SCHEDULE_DATE_ORDER_PRODUCTS;
  }
  if (norm === 'seminar-schedule-in-canada') {
    return SCHEDULE_CANADA_PRODUCTS;
  }
  if (norm === 'intl-seminars-taught-in-english') {
    return SCHEDULE_INTL_PRODUCTS;
  }

  const bySchedule = PRODUCTS.filter(
    (p) =>
      p.category.handle.toLowerCase() === norm ||
      (Array.isArray(p.schedule_handles) && p.schedule_handles.includes(norm))
  );
  if (bySchedule.length > 0) return bySchedule;

  const isWorkshop =
    WORKSHOPS_DEF.some((w) => w.handle.toLowerCase() === norm) ||
    WORKSHOP_SUBS_DEF.some((w) => w.handle.toLowerCase() === norm);
  if (isWorkshop) {
    return PRODUCTS.filter((p) => Array.isArray(p.schedule_handles) && p.schedule_handles.includes('workshops'));
  }

  return PRODUCTS.slice(0, 10);
}

function getWorkshopAncestors(handle) {
  const norm = resolveCanonicalCategoryHandle(handle || '');
  if (norm === 'workshops') return [];
  const sub = WORKSHOP_SUBS_DEF.find((w) => w.handle.toLowerCase() === norm);
  if (sub) {
    const parentObj = ALL_CATEGORIES.find((c) => c.handle.toLowerCase() === sub.parent.toLowerCase());
    const upperAncs = getWorkshopAncestors(sub.parent);
    return [
      ...upperAncs,
      {
        handle: sub.parent,
        name: parentObj ? parentObj.name : sub.parent.replace(/-/g, ' '),
        url: `/Workshops/${sub.parent}`,
      },
    ];
  }
  return [{ handle: 'Workshops', name: 'Workshops', url: '/Workshops' }];
}

function buildCategory(handle, isWorkshop = false, pageNum = 1, requestedPerPage = null) {
  const rawHandle = handle || (isWorkshop ? 'Workshops' : 'Product-List');
  const norm = resolveCanonicalCategoryHandle(rawHandle);
  const found = ALL_CATEGORIES.find((c) => c.handle.toLowerCase() === norm);
  const cleanHandle = found ? found.handle : rawHandle;
  const allProducts = getProductsForCategoryHandle(cleanHandle);

  const isScheduleHandle =
    norm === 'iahe-seminar-schedule-in-date-order' ||
    norm === 'seminar-schedule-in-canada' ||
    norm === 'intl-seminars-taught-in-english';
  const defaultPerPage = isScheduleHandle ? 100 : 12;
  const parsedPer = parseInt(requestedPerPage, 10);
  const perPage = Number.isFinite(parsedPer) && parsedPer > 0 ? Math.min(parsedPer, 1000) : defaultPerPage;
  const totalPages = Math.max(1, Math.ceil(allProducts.length / perPage));
  const currentPage = Math.min(Math.max(1, Number(pageNum) || 1), totalPages);
  const startIdx = (currentPage - 1) * perPage;
  const products = allProducts.slice(startIdx, startIdx + perPage);

  let subcategories = [];
  if (norm === 'product-list') {
    subcategories = CATEGORIES_DEF.map((c) => ({
      handle: c.handle,
      name: c.name,
      description: c.description,
      url: `/Product-List/${c.handle}`,
    }));
  } else if (norm === 'workshops' || norm === 'workshops-list' || norm === 'workshop-list') {
    subcategories = WORKSHOPS_DEF.map((w) => ({
      handle: w.handle,
      name: w.name,
      description: w.description,
      thumbnail: w.thumbnail || '',
      url: `/Workshops/${w.handle}`,
    }));
  } else if (norm === 'distributors') {
    subcategories = [
      { handle: 'Healthcare-Professionals', name: 'Healthcare Professionals', description: 'Products for Healthcare Professionals', url: '/Distributors/Healthcare-Professionals' },
      { handle: 'General-Public', name: 'General Public', description: 'Products for the General Public', url: '/Distributors/General-Public' },
    ];
  } else if (norm === 'patient-info') {
    subcategories = [
      'cancer-therapy-support-31',
      'cancer-therapy-support-32',
      'cancer-therapy-support-35',
      'cancer-therapy-support-35-2',
      'comprehensive-therapy-program-ctp-2026',
      'cancer-therapy-support-ctsp-05-10-27-pb',
      'comprehensive-therapy-program-06-03-07-27-palm-beach',
      'cancer-therapy-support-ctsp-06-14-27-pb',
      'datip-07-05-08-27-freep',
      'datip-07-19-22-27-freep',
    ].map((k) => ({
      handle: k,
      name: STATIC_PAGES[k].title,
      description: STATIC_PAGES[k].title.startsWith('CTSP')
        ? 'The Cancer Therapy Support Program is sponsored by the Dr. John E. Upledger Foundation'
        : STATIC_PAGES[k].title.startsWith('CTP')
          ? 'The Comprehensive Therapy Program (CTP) is a client centered, hands-on holistic process, where the therapy is guided by the healing inner wisdom of the client.'
          : 'This Comprehensive Therapy Program includes dolphins and their incredible ability to assist healing.',
      url: STATIC_PAGES[k].url,
    }));
  } else {
    subcategories = WORKSHOP_SUBS_DEF.filter((w) => w.parent.toLowerCase() === norm).map((w) => ({
      handle: w.handle,
      name: w.name,
      description: w.description,
      url: `/Workshops/${w.handle}`,
    }));
  }

  const detectedWorkshop =
    isWorkshop ||
    norm === 'workshops' ||
    norm === 'workshops-list' ||
    norm === 'workshop-list' ||
    WORKSHOPS_DEF.some((w) => w.handle.toLowerCase() === norm) ||
    WORKSHOP_SUBS_DEF.some((w) => w.handle.toLowerCase() === norm);

  const isDistributorCat = DISTRIBUTOR_CATEGORIES_DEF.some((d) => d.handle.toLowerCase() === norm);
  const ancestor_categories = detectedWorkshop
    ? getWorkshopAncestors(cleanHandle)
    : isDistributorCat && norm !== 'distributors'
      ? [{ handle: 'Distributors', name: 'Distributors', url: '/Distributors' }]
      : norm !== 'product-list' && norm !== 'distributors'
        ? [{ handle: 'Product-List', name: 'Product List', url: '/Product-List' }]
        : [];

  return {
    id: `cat-${cleanHandle}`,
    handle: cleanHandle,
    name: found ? found.name : cleanHandle.replace(/-/g, ' '),
    title: found ? found.name : cleanHandle.replace(/-/g, ' '),
    url: detectedWorkshop
      ? `/Workshops/${cleanHandle}`
      : isDistributorCat
        ? norm === 'distributors'
          ? '/Distributors'
          : `/Distributors/${cleanHandle}`
        : `/Product-List/${cleanHandle}`,
    description: found ? found.description : '',
    ancestor_categories,
    subcategories,
    products,
    filters: [
      {
        label: 'Availability',
        input_type: 'checkbox',
        active_values: [],
        values: [
          { name: 'In Stock', label: 'In Stock', param_name: 'in_stock', value: 'true', active: false },
        ],
      },
    ],
    page_context: {
      current_page: currentPage,
      total_pages: totalPages,
      per_page: perPage,
      total_items: allProducts.length,
    },
  };
}

function buildCollection(handle, pageNum = 1, requestedPerPage = null) {
  const cleanHandle = handle || 'featured-products';
  const norm = resolveCanonicalCategoryHandle(cleanHandle);
  const allProducts = getProductsForCategoryHandle(cleanHandle);
  const isScheduleHandle =
    norm === 'iahe-seminar-schedule-in-date-order' ||
    norm === 'seminar-schedule-in-canada' ||
    norm === 'intl-seminars-taught-in-english';
  const defaultPerPage = isScheduleHandle ? 100 : 12;
  const parsedPer = parseInt(requestedPerPage, 10);
  const perPage = Number.isFinite(parsedPer) && parsedPer > 0 ? Math.min(parsedPer, 1000) : defaultPerPage;
  const totalPages = Math.max(1, Math.ceil(allProducts.length / perPage));
  const currentPage = Math.min(Math.max(1, Number(pageNum) || 1), totalPages);
  const startIdx = (currentPage - 1) * perPage;
  const products = allProducts.slice(startIdx, startIdx + perPage);

  const def = ALL_CATEGORIES.find((d) => d.handle.toLowerCase() === norm);
  const title = norm === 'featured-products' ? 'Featured Products' : def ? def.name : cleanHandle.replace(/-/g, ' ');

  const isWorkshopCol =
    norm === 'workshops' ||
    WORKSHOPS_DEF.some((w) => w.handle.toLowerCase() === norm) ||
    WORKSHOP_SUBS_DEF.some((w) => w.handle.toLowerCase() === norm);

  const isFeaturedUnavailable = norm === 'featured-products' || norm === 'featured_products';

  return {
    id: `col-${cleanHandle}`,
    handle: cleanHandle,
    title,
    name: title,
    url: isWorkshopCol ? `/Workshops/${def ? def.handle : cleanHandle}` : isFeaturedUnavailable ? `/collections/${cleanHandle}` : `/Product-List/${def ? def.handle : cleanHandle}`,
    description: def ? def.description : 'Peer-reviewed items to complement your practice and professional education.',
    subcategories: [],
    products,
    is_live_zoho_unavailable: isFeaturedUnavailable,
    filters: [],
    page_context: {
      current_page: currentPage,
      total_pages: totalPages,
      per_page: perPage,
      total_items: allProducts.length,
    },
  };
}

const STATIC_PAGES = {
  workshops: {
    handle: 'workshops',
    url: '/Workshops',
    title: 'Workshops',
    content:
      '<p>International Alliance of Healthcare Educators (IAHE) curriculum developer workshops, continuing education, and certification sequences.</p>',
    subcategories: [],
  },
  'workshops-list': {
    handle: 'workshops-list',
    url: '/workshops-list',
    title: 'Workshops List',
    content:
      '<p>Complete directory of IAHE continuing-education workshops, seminars, and curriculum programs.</p>',
    subcategories: [],
  },
  'patient-info': {
    handle: 'patient-info',
    url: '/Patient-Info',
    title: 'Patient Info',
    content:
      '<p>The International Alliance of Healthcare Educators (IAHE) offers specialized patient therapy and intensive programs.</p>',
  },
  iahp: {
    handle: 'iahp',
    url: '/IAHP',
    title: 'International Association of Healthcare Practitioners (IAHP)',
    content:
      '<p>Medallion Membership in the International Association of Healthcare Practitioners (IAHP).</p>',
  },
  'iahp-medallion-membership': {
    handle: 'iahp-medallion-membership',
    url: '/IAHP/IAHP-Medallion-Membership',
    title: 'IAHP Medallion Membership',
    content:
      '<p>IAHP Medallion Membership provides practitioners with directory visibility and member benefits.</p><ul><li><a href="/products/iahp-annual-medallion-membership">IAHP Annual Medallion Membership — $140.00</a></li><li><a href="/products/iahp-auto-renew-annual-medallion-membership">IAHP Auto Renew Annual Medallion Membership — $130.00</a></li><li><a href="/products/iahp-four-year-medallion-membership">IAHP Four-Year Medallion Membership — $450.00</a></li></ul>',
  },
  distributors: {
    handle: 'distributors',
    url: '/Distributors',
    title: 'Healthcare Product Distributors',
    content:
      '<p>Join us in enhancing the health and education of your customers!</p>',
  },
  'distributors-healthcare': {
    handle: 'distributors-healthcare',
    url: '/Distributors/Healthcare-Professionals',
    title: 'Distributors — Healthcare Professionals',
    content:
      '<p>Authorized distributor ordering information for qualified healthcare professionals. Contact IAHE at <a href="tel:+18006224334">800-622-4334</a> or <a href="mailto:distributor@iahe.com">distributor@iahe.com</a>.</p>',
  },
  'distributors-public': {
    handle: 'distributors-public',
    url: '/Distributors/General-Public',
    title: 'Distributors — General Public',
    content:
      '<p>Resources and retail distributors serving the general public. Browse our <a href="/Product-List/Consumer-Information-brochures">Consumer Information / Brochures</a> or call <a href="tel:+18003119204">1-800-311-9204</a>.</p>',
  },
  'seminar-locator': {
    handle: 'seminar-locator',
    url: '/Workshops/Seminar-Locator',
    title: 'Seminar Locator',
    content:
      '<p>Browse upcoming IAHE seminars by schedule view or institute curriculum.</p>',
  },
  'core-paks': {
    handle: 'core-paks',
    url: '/core-paks',
    title: 'Core-Paks',
    content:
      '<p>IAHE Core-Pak programs allow participants to enroll in core curriculum sequences (CS1–SER2 or VM1–VM4 / NM1–NM4) with monthly interest-free installments and bundled study resources.</p><ul><li><a href="/Product-List/Starter-Packages-and-Kits">Starter Kits and Package Sets</a></li><li><a href="/Workshops/Upledger-CST-Courses">Upledger CranioSacral Therapy Core Curriculum</a></li><li><a href="/Workshops/Barral-Institute">Barral Institute Core Curriculum</a></li><li><a href="/Product-List/All-Products">All Products</a></li></ul>',
  },
  'core-pak-zero-balancing': {
    handle: 'core-pak-zero-balancing',
    url: '/Welcome/Search/Core-Pak-Zero-Balancing',
    title: 'Core-Pak: Zero Balancing',
    content:
      '<p><strong>Core-Pak: Zero Balancing</strong></p><p>The Core-Pak Program has transitioned to a new program, Zero Balancing Certification Bundle. This program is available for new students interested in a Core-Pak type program as of August 19, 2025.</p><p>To learn more, contact ZBHA directly at <a href="mailto:zbha@zerobalancing.com">zbha@zerobalancing.com</a>, 410-381-8956 or online at <a href="https://www.zerobalancing.com/content.asp?contentid=171" target="_blank" rel="noopener">https://www.zerobalancing.com/content.asp?contentid=171</a>.</p><p>If you have previously purchased the ZB Core-Pak, and wish to schedule a class, please contact ZBHA at <a href="mailto:zbha@zerobalancing.com">zbha@zerobalancing.com</a> or 410-381-8956.</p>',
  },
  'viewing-online-videos': {
    handle: 'viewing-online-videos',
    url: '/page/viewing-online-videos',
    title: 'Viewing Online Videos',
    content: '<p>Thank you for your purchase of an online video program. See new access instructions at <a href="http://iahe.vids.io/" target="_blank" rel="noopener">iahe.vids.io</a>.</p>',
  },
  'cancer-therapy-support-31': {
    handle: 'patient-info-detail',
    url: '/Patient-Info/Cancer-Therapy-Support_31',
    title: 'CTSP January 11, 2027 Palm Beach, Florida',
    content:
      '<p><strong>CTSP: Cancer Therapy Support Program (CTSP)</strong></p><p>The Cancer Therapy Support Program is sponsored by the Dr. John E. Upledger Foundation and supported by volunteer therapists. The setting will be in the Upledger classroom, and will be approximately 2-6 clients being treated by Upledger trained therapy students, and led by a Upledger Certified Therapist.</p><p><strong>Dates:</strong> January 11, 2027 &nbsp;|&nbsp; <strong>Location:</strong> Palm Beach, Florida</p>',
  },
  'cancer-therapy-support-32': {
    handle: 'patient-info-detail',
    url: '/Patient-Info/Cancer-Therapy-Support_32',
    title: 'CTSP February 8, 2027 Palm Beach, Florida',
    content:
      '<p><strong>CTSP: Cancer Therapy Support Program (CTSP)</strong></p><p>The Cancer Therapy Support Program is sponsored by the Dr. John E. Upledger Foundation and supported by volunteer therapists. The setting will be in the Upledger classroom, and will be approximately 2-6 clients being treated by Upledger trained therapy students, and led by a Upledger Certified Therapist.</p><p><strong>Dates:</strong> February 8, 2027 &nbsp;|&nbsp; <strong>Location:</strong> Palm Beach, Florida</p>',
  },
  'cancer-therapy-support-35': {
    handle: 'patient-info-detail',
    url: '/Patient-Info/Cancer-Therapy-Support-35',
    title: 'CTSP March 8, 2027 Palm Beach, Florida',
    content:
      '<p><strong>CTSP: Cancer Therapy Support Program (CTSP)</strong></p><p>The Cancer Therapy Support Program is sponsored by the Dr. John E. Upledger Foundation and supported by volunteer therapists. The setting will be in the Upledger classroom, and will be approximately 2-6 clients being treated by Upledger trained therapy students, and led by a Upledger Certified Therapist.</p><p><strong>Dates:</strong> March 8, 2027 &nbsp;|&nbsp; <strong>Location:</strong> Palm Beach, Florida</p>',
  },
  'cancer-therapy-support-35-2': {
    handle: 'patient-info-detail',
    url: '/Patient-Info/Cancer-Therapy-Support-35_2',
    title: 'CTSP April 12, 2027 Palm Beach, Florida',
    content:
      '<p><strong>CTSP: Cancer Therapy Support Program (CTSP)</strong></p><p>The Cancer Therapy Support Program is sponsored by the Dr. John E. Upledger Foundation and supported by volunteer therapists. The setting will be in the Upledger classroom, and will be approximately 2-6 clients being treated by Upledger trained therapy students, and led by a Upledger Certified Therapist.</p><p><strong>Dates:</strong> April 12, 2027 &nbsp;|&nbsp; <strong>Location:</strong> Palm Beach, Florida</p>',
  },
  'comprehensive-therapy-program-ctp-2026': {
    handle: 'patient-info-detail',
    url: '/Patient-Info/Comprehensive-Therapy-Program-Prices-are-yet-to-be-confirmed-but-in-2026',
    title: 'CTP May 2-6, 2027 Selma, Indiana',
    content:
      '<p><strong>CTP: Comprehensive Therapy Program</strong></p><p><strong>Dates:</strong> May 2-6, 2027 &nbsp;|&nbsp; <strong>Location:</strong> Selma, Indiana &nbsp;|&nbsp; <strong>Tuition / Program Fee:</strong> $4,320.00</p><p>The Comprehensive Therapy Program (CTP) is a client centered, hands-on holistic process, where the therapy is guided by the healing inner wisdom of the client.</p><p>Usually, clients are referred to CTPs by a CranioSacral Therapist who will have discussed its suitability with you prior to attending. However, this is not mandatory. You may simply complete an application, provide your health history and information, sign the required waivers and agree to payment terms. We ask for a deposit upon registration for participation as your deposit must be received to confirm your place in a CTP.</p><p>We begin our therapy days at 9:00 am with a meeting for both clients and therapists. Bathroom or comfort breaks are jointly agreed upon by client and the primary therapist. Clients are assigned a therapy team for the day consisting of a primary therapist; one or more support therapists and various adjunctive therapists may join the team to provide specific treatment. All clients will be treated in a large space in the treatment facility during the therapy day.</p><p>We break for one hour daily for lunch, we then go back to work until we end the therapy day between 3:30 and 4:00 pm. The therapists then have an end of day meeting.</p><p>Caregivers will be included in the daily discussions and activities. Please let us know if caregivers will accompany the client, so that we may plan accordingly, as well as inform us of any special needs. Pre-registration is required for both clients and therapists.</p>',
  },
  'cancer-therapy-support-ctsp-05-10-27-pb': {
    handle: 'patient-info-detail',
    url: '/Patient-Info/Cancer-Therapy-Support-CTSP-05.10.27-PB',
    title: 'CTSP May 10, 2027 Palm Beach, Florida',
    content:
      '<p><strong>CTSP: Cancer Therapy Support Program (CTSP)</strong></p><p>The Cancer Therapy Support Program is sponsored by the Dr. John E. Upledger Foundation and supported by volunteer therapists. The setting will be in the Upledger classroom, and will be approximately 2-6 clients being treated by Upledger trained therapy students, and led by a Upledger Certified Therapist.</p><p><strong>Dates:</strong> May 10, 2027 &nbsp;|&nbsp; <strong>Location:</strong> Palm Beach, Florida</p>',
  },
  'comprehensive-therapy-program-06-03-07-27-palm-beach': {
    handle: 'patient-info-detail',
    url: '/Patient-Info/Comprehensive-Therapy-Program-06.03-07.27-Palm-Beach',
    title: 'CTP June 3-7, 2027 Palm Beach, Florida',
    content:
      '<p><strong>CTP: Comprehensive Therapy Program</strong></p><p><strong>Dates:</strong> June 3-7, 2027 &nbsp;|&nbsp; <strong>Location:</strong> Palm Beach, Florida &nbsp;|&nbsp; <strong>Tuition / Program Fee:</strong> $4,320.00</p><p>The Comprehensive Therapy Program (CTP) is a client centered, hands-on holistic process, where the therapy is guided by the healing inner wisdom of the client.</p><p>Usually, clients are referred to CTPs by a CranioSacral Therapist who will have discussed its suitability with you prior to attending. However, this is not mandatory. You may simply complete an application, provide your health history and information, sign the required waivers and agree to payment terms. We ask for a deposit upon registration for participation as your deposit must be received to confirm your place in a CTP.</p><p>We begin our therapy days at 9:00 am with a meeting for both clients and therapists. Bathroom or comfort breaks are jointly agreed upon by client and the primary therapist. Clients are assigned a therapy team for the day consisting of a primary therapist; one or more support therapists and various adjunctive therapists may join the team to provide specific treatment. All clients will be treated in a large space in the treatment facility during the therapy day.</p><p>We break for one hour daily for lunch, we then go back to work until we end the therapy day between 3:30 and 4:00 pm. The therapists then have an end of day meeting.</p><p>Caregivers will be included in the daily discussions and activities. Please let us know if caregivers will accompany the client, so that we may plan accordingly, as well as inform us of any special needs. Pre-registration is required for both clients and therapists.</p>',
  },
  'cancer-therapy-support-ctsp-06-14-27-pb': {
    handle: 'patient-info-detail',
    url: '/Patient-Info/Cancer-Therapy-Support-CTSP-06.14.27-PB',
    title: 'CTSP June 14, 2027 Palm Beach, Florida',
    content:
      '<p><strong>CTSP: Cancer Therapy Support Program (CTSP)</strong></p><p>The Cancer Therapy Support Program is sponsored by the Dr. John E. Upledger Foundation and supported by volunteer therapists. The setting will be in the Upledger classroom, and will be approximately 2-6 clients being treated by Upledger trained therapy students, and led by a Upledger Certified Therapist.</p><p><strong>Dates:</strong> June 14, 2027 &nbsp;|&nbsp; <strong>Location:</strong> Palm Beach, Florida</p>',
  },
  'datip-07-05-08-27-freep': {
    handle: 'patient-info-detail',
    url: '/Patient-Info/DATIP-07.05-08.27-FREEP',
    title: 'DATIP July 5-8, 2027 Freeport, Bahamas',
    content:
      '<p><strong>DATIP: Dolphin Accompanied Therapy Intensive Program</strong></p><p><strong>Dates:</strong> July 5-8, 2027 &nbsp;|&nbsp; <strong>Location:</strong> Freeport, Bahamas &nbsp;|&nbsp; <strong>Program Fee:</strong> $7,545.00</p><p><strong>Pre-requisite Courses for Therapists:</strong> BAEC, BAES, BAEA or BADA; and SER1</p><p>This Comprehensive Therapy Program includes dolphins and their incredible ability to assist healing.</p>',
  },
  'datip-07-19-22-27-freep': {
    handle: 'patient-info-detail',
    url: '/Patient-Info/DATIP-07.19-22.27-FREEP',
    title: 'DATIP July 19-22, 2027 Freeport, Bahamas',
    content:
      '<p><strong>DATIP: Dolphin Accompanied Therapy Intensive Program</strong></p><p><strong>Dates:</strong> July 19-22, 2027 &nbsp;|&nbsp; <strong>Location:</strong> Freeport, Bahamas &nbsp;|&nbsp; <strong>Program Fee:</strong> $7,545.00</p><p><strong>Pre-requisite Courses for Therapists:</strong> BAEC, BAES, BAEA or BADA; and SER1</p><p>This Comprehensive Therapy Program includes dolphins and their incredible ability to assist healing.</p>',
  },
};

function getBaseStoreContext() {
  const collections = {
    'featured-products': buildCollection('featured-products'),
    featured_products: buildCollection('featured-products'),
    'all-products': buildCollection('all-products'),
    workshops: buildCollection('workshops'),
    'workshops-list': buildCollection('workshops'),
    'workshop-list': buildCollection('workshops'),
    'product-list': buildCollection('all-products'),
  };

  const categories = {
    workshops: buildCategory('Workshops', true, 1),
    'workshops-list': buildCategory('workshops-list', true, 1),
    'workshop-list': buildCategory('workshop-list', true, 1),
    'product-list': buildCategory('Product-List', false, 1),
    'all-products': buildCategory('All-Products', false, 1),
  };
  categories.workshops.url = '/Workshops';
  categories['workshops-list'].url = '/Workshops';
  categories['workshop-list'].url = '/Workshops';
  categories['product-list'].url = '/Product-List';
  categories['all-products'].url = '/Product-List/All-Products';

  for (const cat of ALL_CATEGORIES) {
    const key = cat.handle.toLowerCase();
    const isWs =
      WORKSHOPS_DEF.some((w) => w.handle.toLowerCase() === key) ||
      WORKSHOP_SUBS_DEF.some((w) => w.handle.toLowerCase() === key);
    collections[key] = buildCollection(cat.handle);
    categories[key] = buildCategory(cat.handle, isWs, 1);
  }

  for (const [zohoAlias, targetHandle] of Object.entries(CATEGORY_HANDLE_ALIASES)) {
    const targetLower = targetHandle.toLowerCase();
    if (categories[targetLower]) {
      categories[zohoAlias] = categories[targetLower];
      collections[zohoAlias] = collections[targetLower] || buildCollection(targetHandle);
    }
  }

  const products = {};
  for (const p of PRODUCTS) {
    products[p.handle] = p;
  }

  return {
    store: {
      id: 'iahe-store-001',
      name: 'International Alliance of Healthcare Educators',
      organizationName: 'IAHE',
      tag_line: '',
      phone: '1-800-311-9204',
      email: 'iahe@iahe.com',
      logo: { url: '/assets/iahe-header-logos.png' },
      favicon: {
        url: '/assets/iahe-logos.png',
        resolutions: [
          { format: 'png', width: 320, url: '/assets/iahe-logos.png' },
          { format: 'png', width: 640, url: '/assets/iahe-logos.png' },
        ],
      },
      social_preview: { url: '/assets/iahe-welcome-banner.jpg' },
      social_profiles: [],
      customer_portal: {
        enabled: true,
        signup_enabled: true,
        signin_url: '/signin-embed',
        signup_url: '',
      },
      preferences: {
        is_wishlist_enabled: false,
        is_save_for_later_enabled: true,
        is_product_reviews_enabled: true,
        product_specifications_enabled: true,
        coupon_settings: { show_product_page: true },
      },
    },
    org_meta: {
      channel_preferences: {
        is_quotes_enabled_in_storefront: false,
      },
    },
    currency: {
      code: 'USD',
      symbol: '$',
      precision: 2,
    },
    menu: {
      menu_items: [
        { name: 'Home', url: '/', child_items: [] },
        {
          name: 'Workshops',
          url: '',
          child_items: [
            { name: 'Workshops List', url: '/Workshops', child_items: [] },
            { name: 'Seminar Locator', url: '/Workshops/Seminar-Locator', child_items: [] },
          ],
        },
        {
          name: 'Products',
          url: '',
          child_items: [
            { name: 'All Products', url: '/Product-List/All-Products', child_items: [] },
            { name: 'Distributors', url: '/Distributors', child_items: [] },
          ],
        },
        { name: 'IAHP', url: '/IAHP', child_items: [] },
        { name: 'Patient Info', url: '/Patient-Info', child_items: [] },
        {
          name: 'IAHE Network',
          url: '',
          child_items: [
            { name: 'International Alliance of Healthcare Educators', url: 'https://www.iahe.com/', child_items: [] },
            { name: 'Barral Institute', url: 'https://www.barralinstitute.com/', child_items: [] },
            { name: 'Upledger Institute International', url: 'https://www.upledger.com/', child_items: [] },
            { name: 'Upledger Foundation', url: 'https://www.upledger.org/', child_items: [] },
            { name: 'International Association of Healthcare Practitioners', url: 'https://www.iahp.com/', child_items: [] },
            { name: 'Other IAHE Members', url: 'https://www.iahe.com/therapies/', child_items: [] },
          ],
        },
        {
          name: 'Account',
          url: '',
          child_items: [
            { name: 'Register', url: '/signup', child_items: [] },
            { name: 'Log In', url: '/signin', child_items: [] },
            { name: 'Shopping Cart', url: '/cart', child_items: [] },
            { name: 'Checkout', url: '/checkout', child_items: [] },
            { name: 'My Account', url: '/account/profile', child_items: [] },
          ],
        },
      ],
    },
    routes: {
      predictive_search_url: '/search',
    },
    seo: {
      description: 'IAHE Classic Storefront - International Alliance of Healthcare Educators products, books, anatomical models, and workshops.',
      keywords: 'IAHE, CranioSacral Therapy, Visceral Manipulation, Upledger, Barral Institute, Workshops',
    },
    canonical_url: 'http://localhost:3000/',
    storefrontHomeUrl: '',
    storefrontRootUrl: '',
    page_description: 'International Alliance of Healthcare Educators product fulfillment and seminar registration.',
    collections,
    categories,
    pages: STATIC_PAGES,
    products,
  };
}

module.exports = {
  PRODUCTS,
  CATEGORIES_DEF,
  WORKSHOPS_DEF,
  WORKSHOP_SUBS_DEF,
  ALL_CATEGORIES,
  STATIC_PAGES,
  formatMoney,
  buildCategory,
  buildCollection,
  getBaseStoreContext,
};
