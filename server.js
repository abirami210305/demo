'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const cookieParser = require('cookie-parser');
const multer = require('multer');
const { Liquid } = require('liquidjs');

const {
  PRODUCTS,
  STATIC_PAGES,
  formatMoney,
  buildCategory,
  buildCollection,
  getBaseStoreContext,
} = require('./mock-store-data');

const app = express();
const PORT = 3000;
const HOST = '0.0.0.0';
const upload = multer();

app.set('trust proxy', 1);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static assets
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use('/thumbnail_images', express.static(path.join(__dirname, 'thumbnail_images')));

// Load i18n translations and theme settings
const i18nEn = JSON.parse(fs.readFileSync(path.join(__dirname, 'i18n/en.json'), 'utf8'));
const themeSettingsJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'settings/theme.json'), 'utf8'));
const selectedPreset = themeSettingsJson.selected?.preset_name || 'Default';
const themeSettings = themeSettingsJson.presets?.[selectedPreset] || {};

function resolveTranslation(keyPath) {
  if (typeof keyPath !== 'string' || !keyPath) return '';
  const cleanKey = keyPath.startsWith('t:') ? keyPath.slice(2) : keyPath;
  const parts = cleanKey.split('.');
  let cur = i18nEn;
  for (const part of parts) {
    if (cur && typeof cur === 'object' && part in cur) {
      cur = cur[part];
    } else {
      return cleanKey.split('.').pop().replace(/_/g, ' ');
    }
  }
  return typeof cur === 'string' ? cur : cleanKey;
}

function resolveAssetUrl(filename) {
  if (!filename || typeof filename !== 'string') return '';
  const trimmed = filename.trim();
  if (!trimmed || trimmed === '?') return '/assets/no-image-648470868736026.webp';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
    return trimmed;
  }
  return `/assets/${trimmed}`;
}

function resolveImageUrl(val) {
  if (!val || val === '?' || val === '') {
    return '/assets/no-image-648470868736026.webp';
  }
  if (typeof val === 'object') {
    const u = val.url || val.src;
    if (!u || u === '?' || u === '') return '/assets/no-image-648470868736026.webp';
    return resolveAssetUrl(u);
  }
  return resolveAssetUrl(String(val));
}

// Configure LiquidJS engine
const engine = new Liquid({
  root: [
    path.join(__dirname, 'layouts'),
    path.join(__dirname, 'sections'),
    path.join(__dirname, 'snippets'),
    path.join(__dirname, 'blocks'),
  ],
  partials: [
    path.join(__dirname, 'snippets'),
    path.join(__dirname, 'blocks'),
    path.join(__dirname, 'sections'),
  ],
  layouts: [path.join(__dirname, 'layouts')],
  extname: '.liquid',
  dynamicPartials: true,
  strictVariables: false,
  strictFilters: false,
});

// Register Zoho Commerce / Shopify filters
engine.registerFilter('asset_url', resolveAssetUrl);
engine.registerFilter('asset_path', resolveAssetUrl);
engine.registerFilter('image_url', resolveImageUrl);
engine.registerFilter('t', resolveTranslation);
engine.registerFilter('at_least', (val, min) => Math.max(Number(val) || 0, Number(min) || 0));

// Register {% schema %} ... {% endschema %}
engine.registerTag('schema', {
  parse(tagToken, remainTokens) {
    while (remainTokens.length) {
      const token = remainTokens.shift();
      if (token.name === 'endschema') break;
    }
  },
  render() {
    return '';
  },
});

// Register {% style %} ... {% endstyle %}
engine.registerTag('style', {
  parse(tagToken, remainTokens) {
    this.tpls = [];
    const stream = this.liquid.parser.parseStream(remainTokens);
    stream
      .on('token', (token) => {
        if (token.name === 'endstyle') stream.stop();
      })
      .on('template', (tpl) => this.tpls.push(tpl))
      .on('end', () => {});
    stream.start();
  },
  *render(context, emitter) {
    emitter.write('<style>');
    yield this.liquid.renderer.renderTemplates(this.tpls, context, emitter);
    emitter.write('</style>');
  },
});

// Helper to normalize section settings/blocks
function buildSectionObject(id, def) {
  const blocksObj = def.blocks || {};
  const blockOrder = def.block_order || Object.keys(blocksObj);
  const blocks = blockOrder
    .filter((bid) => blocksObj[bid])
    .map((bid) => ({
      id: bid,
      type: blocksObj[bid].type,
      settings: blocksObj[bid].settings || {},
      zcommerce_attributes: `data-zc-block-id="${bid}"`,
    }));

  return {
    id,
    type: def.type,
    settings: def.settings || {},
    blocks,
    zcommerce_attributes: `data-zc-section-id="${id}"`,
  };
}

async function renderSectionByType(sectionId, sectionDef, scope) {
  const sectionFile = path.join(__dirname, 'sections', `${sectionDef.type}.liquid`);
  if (!fs.existsSync(sectionFile)) return '';
  const tplContent = fs.readFileSync(sectionFile, 'utf8');
  const sectionObj = buildSectionObject(sectionId, sectionDef);
  const hydratedSettings = Object.assign({}, sectionObj.settings);
  for (const [key, val] of Object.entries(hydratedSettings)) {
    if (val && typeof val === 'object' && typeof val.handle === 'string') {
      const handle = val.handle.trim().toLowerCase();
      if (!handle) continue;
      if (key === 'featured_collection' && scope.local_preview_mode) {
        const col = scope.collections?.[handle] || scope.collections?.['featured-products'];
        hydratedSettings[key] = Object.assign({}, col || {}, val, {
          products: col && col.products && col.products.size > 0 ? col.products : (col?.products || require('./mock-store-data').PRODUCTS.slice(0, 10)),
          is_live_zoho_unavailable: false,
        });
        continue;
      }
      if (key.includes('category')) {
        const cat = scope.categories?.[handle] || scope.collections?.[handle];
        if (cat) hydratedSettings[key] = Object.assign({}, cat, val, { products: cat.products, id: cat.id, url: cat.url });
      } else if (key.includes('collection')) {
        const col = scope.collections?.[handle] || scope.categories?.[handle];
        if (col) hydratedSettings[key] = Object.assign({}, col, val, { products: col.products, id: col.id, url: col.url });
      }
    }
  }
  sectionObj.settings = hydratedSettings;
  const childScope = Object.assign({}, scope, {
    section: sectionObj,
    section_settings: sectionObj.settings,
  });
  return engine.parseAndRender(tplContent, childScope);
}

// Register {% sections 'header-group' %}
engine.registerTag('sections', {
  parse(tagToken) {
    this.groupName = tagToken.args.trim().replace(/^['"]|['"]$/g, '');
  },
  async render(context, emitter) {
    const groupPath = path.join(__dirname, 'sections', `${this.groupName}.json`);
    if (!fs.existsSync(groupPath)) return;
    const groupData = JSON.parse(fs.readFileSync(groupPath, 'utf8'));
    const order = groupData.order || Object.keys(groupData.sections || {});
    const scope = context.getAll();
    for (const secId of order) {
      const secDef = groupData.sections?.[secId];
      if (!secDef) continue;
      const html = await renderSectionByType(secId, secDef, scope);
      emitter.write(html);
    }
  },
});

// Register {% render_blocks %} and {% render_blocks type: "zc_theme__button" %}
engine.registerTag('render_blocks', {
  parse(tagToken) {
    const match = tagToken.args.match(/type\s*:\s*['"]([^'"]+)['"]/);
    this.filterType = match ? match[1] : null;
  },
  async render(context, emitter) {
    const scope = context.getAll();
    const section = scope.section;
    if (!section || !Array.isArray(section.blocks)) return;
    for (const block of section.blocks) {
      const normalizedBlockType = String(block.type || '').replace(/^zc_theme__/, '');
      if (this.filterType) {
        const normalizedFilter = this.filterType.replace(/^zc_theme__/, '');
        if (normalizedBlockType !== normalizedFilter && block.type !== this.filterType) {
          continue;
        }
      }
      const blockPath = path.join(__dirname, 'blocks', `${normalizedBlockType}.liquid`);
      if (!fs.existsSync(blockPath)) continue;
      const tpl = fs.readFileSync(blockPath, 'utf8');
      const blockScope = Object.assign({}, scope, { block });
      const html = await engine.parseAndRender(tpl, blockScope);
      emitter.write(html);
    }
  },
});

// In-memory session carts
const sessionCarts = new Map();

function isHttpsRequest(req) {
  const proto = String(req.get('x-forwarded-proto') || req.protocol || '').toLowerCase();
  return Boolean(req.secure || proto.includes('https'));
}

function getSessionId(req, res) {
  let sid = req.cookies?.zc_sid;
  if (!sid) {
    sid = crypto.randomUUID();
    const isHttps = isHttpsRequest(req);
    const cookieOpts = {
      httpOnly: true,
      path: '/',
      sameSite: isHttps ? 'none' : 'lax',
      secure: isHttps,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    };
    res.cookie('zc_sid', sid, cookieOpts);
    if (isHttps) {
      const existingSetCookie = res.getHeader('Set-Cookie');
      if (Array.isArray(existingSetCookie)) {
        res.setHeader(
          'Set-Cookie',
          existingSetCookie.map((c) => (c.startsWith('zc_sid=') && !/;\s*Partitioned\b/i.test(c) ? `${c}; Partitioned` : c))
        );
      } else if (typeof existingSetCookie === 'string' && existingSetCookie.startsWith('zc_sid=') && !/;\s*Partitioned\b/i.test(existingSetCookie)) {
        res.setHeader('Set-Cookie', `${existingSetCookie}; Partitioned`);
      }
    }
  }
  return sid;
}

function getCartItems(sid) {
  if (!sessionCarts.has(sid)) {
    sessionCarts.set(sid, []);
  }
  return sessionCarts.get(sid);
}

function buildCartObject(items) {
  let itemCount = 0;
  let totalPrice = 0;
  let totalDiscount = 0;

  const formattedItems = items.map((entry) => {
    const qty = Number(entry.quantity) || 1;
    const rate = Number(entry.variant.price) || 0;
    const labelRate = Number(entry.variant.label_price || rate);
    const lineTotal = rate * qty;
    itemCount += qty;
    totalPrice += lineTotal;
    if (labelRate > rate) {
      totalDiscount += (labelRate - rate) * qty;
    }
    return {
      id: entry.lineId,
      quantity: qty,
      rate,
      rate_formatted: formatMoney(rate),
      label_rate: labelRate,
      label_rate_formatted: formatMoney(labelRate),
      item_total: lineTotal,
      item_total_formatted: formatMoney(lineTotal),
      product: entry.product,
      selected_variant: entry.variant,
      custom_fields: entry.custom_fields || [],
    };
  });

  return {
    item_count: itemCount,
    items: formattedItems,
    total_price: totalPrice,
    total_price_formatted: formatMoney(totalPrice),
    total_discount: totalDiscount,
    total_discount_formatted: formatMoney(totalDiscount),
  };
}

function findProductAndVariantByVariantId(variantId) {
  for (const product of PRODUCTS) {
    const variant = product.variants.find((v) => String(v.id) === String(variantId));
    if (variant) return { product, variant };
  }
  return null;
}

const LEGACY_PRODUCT_ALIASES = {
  'synoviolymphatic-system-of-the-extremities-manual-therapy-perspective': 'synoviolymphatic-system-of-the-extremities',
  'manual-approach-to-the-brain-volume-1': 'manual-therapy-approach-to-the-brain-volume-1',
  'manual-approach-to-the-brain-volume-2': 'manual-therapy-approach-to-the-brain-volume-2',
  'visceral-manipulation-mobility-testing-pocket-guide_2': 'visceral-manipulation-mobility-testing-pocket-guide',
  'temporomandibular-joint-evaluation-and-treatment-plan-pocket-guide': 'tmj-evaluation-and-treatment-plan-pocket-guide',
  'an-answer-to-your-pain-craniosacral-therapy': 'an-answer-to-your-pain',
};

function findProductByHandleOrId(handleOrId, allowFallback = true) {
  const norm = String(handleOrId || '').trim().toLowerCase();
  const mapped = LEGACY_PRODUCT_ALIASES[norm] || norm;
  const dottedToHyphen = mapped.replace(/\./g, '-').replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
  const found = PRODUCTS.find(
    (p) =>
      p.handle.toLowerCase() === mapped ||
      p.handle.toLowerCase() === dottedToHyphen ||
      String(p.url || '').toLowerCase() === mapped ||
      String(p.id).toLowerCase() === mapped ||
      String(p.initial_variant?.sku || '').toLowerCase() === mapped ||
      String(p.initial_variant?.sku || '').toLowerCase().replace(/\./g, '-') === dottedToHyphen
  );
  if (found) return found;
  return allowFallback ? PRODUCTS[0] : null;
}

async function renderPage(req, res, pageName, extraContext = {}) {
  const sid = getSessionId(req, res);
  const cart = buildCartObject(getCartItems(sid));
  const pageJsonPath = path.join(__dirname, 'pages', `${pageName}.json`);
  const pageConfig = fs.existsSync(pageJsonPath)
    ? JSON.parse(fs.readFileSync(pageJsonPath, 'utf8'))
    : { layout: 'theme', sections: {}, order: [] };

  const layoutName = pageConfig.layout || 'theme';
  const layoutPath = path.join(__dirname, 'layouts', `${layoutName}.liquid`);
  const layoutTpl = fs.readFileSync(layoutPath, 'utf8');

  const baseCtx = getBaseStoreContext();
  const scope = Object.assign({}, baseCtx, {
    settings: themeSettings,
    cart,
    local_preview_mode: true,
    page_info: {
      origin: `${req.protocol}://${req.get('host')}`,
      url: req.originalUrl,
    },
    canonical_url: `${req.protocol}://${req.get('host')}${req.originalUrl}`,
    save_for_later: [],
  }, extraContext);

  const order = pageConfig.order || Object.keys(pageConfig.sections || {});
  let contentForLayout = '';
  for (const secId of order) {
    const secDef = pageConfig.sections?.[secId];
    if (!secDef) continue;
    contentForLayout += await renderSectionByType(secId, secDef, scope);
  }

  const finalHtml = await engine.parseAndRender(
    layoutTpl,
    Object.assign({}, scope, {
      content_for_layout: contentForLayout,
      content_for_header: '',
      content_for_body: '',
      content_for_footer: '',
      scripts: '',
    })
  );

  res.status(extraContext.statusCode || 200).type('html').send(finalHtml);
}

// Home
app.get(['/', '/home', '/Welcome'], async (req, res, next) => {
  try {
    await renderPage(req, res, 'index', {
      page_title: 'Welcome',
    });
  } catch (err) {
    next(err);
  }
});

// Product Lists & Categories
app.get([
  '/Product-List',
  '/Product-List/:handle',
  '/categories/:handle',
  '/categories/:handle/:id',
  '/category/:handle',
  '/category/:handle/:id',
  '/Schedule-Date-Order',
  '/schedule-date-order',
  '/Schedule-Canada',
  '/schedule-canada',
  '/Schedule-International',
  '/schedule-international',
], async (req, res, next) => {
  try {
    let handle = req.params.handle || 'Product-List';
    const pathLower = req.path.toLowerCase();
    if (pathLower.includes('date-order')) {
      handle = 'seminar-schedule-date-order';
    } else if (pathLower.includes('canada')) {
      handle = 'seminar-schedule-in-canada';
    } else if (pathLower.includes('international') || pathLower.includes('intl')) {
      handle = 'intl-seminars';
    }
    const norm = handle.toLowerCase();
    const isWorkshop =
      !norm.endsWith('-products') &&
      (norm.includes('workshop') ||
        norm.includes('barral') ||
        norm.includes('upledger') ||
        norm.includes('seminar') ||
        norm.includes('abdomen') ||
        norm.includes('thorax') ||
        norm.includes('craniosacral-therapy-') ||
        norm.includes('somatoemotional-release') ||
        norm.includes('manual-approach-to-the-brain') ||
        norm.includes('intl-seminars') ||
        norm.includes('healing-from-the-core') ||
        norm.includes('body-alchemy') ||
        norm.includes('fascial-integration') ||
        norm.includes('feldenkrais') ||
        norm.includes('neuromuscular-therapy') ||
        norm.includes('stecco-fascial') ||
        norm.includes('zero-balancing') ||
        norm.includes('patient-demonstration') ||
        norm === 'visceral-manipulation' ||
        norm === 'neural-manipulation' ||
        norm === 'new-manual-articular-approach');
    const pageNum = parseInt(req.query.page, 10) || 1;
    const category = buildCategory(handle, isWorkshop, pageNum, req.query.per_page);
    await renderPage(req, res, 'category', {
      category,
      page_title: category.name,
    });
  } catch (err) {
    next(err);
  }
});

// Collections
app.get(['/collections/:handle', '/collections/:handle/:id'], async (req, res, next) => {
  try {
    const handle = req.params.handle;
    const norm = handle.toLowerCase();
    const isWorkshop = norm === 'workshops' || norm === 'workshops-list' || norm === 'workshop-list' || norm.includes('seminar') || norm.includes('workshop');
    const pageNum = parseInt(req.query.page, 10) || 1;
    const collection = buildCollection(handle, pageNum, req.query.per_page);
    await renderPage(req, res, 'collection', {
      collection,
      category: isWorkshop ? buildCategory(handle, true, pageNum, req.query.per_page) : undefined,
      page_title: collection.title,
    });
  } catch (err) {
    next(err);
  }
});

// Workshops & Nested Workshop Seminar Details
app.get(
  [
    '/Workshops',
    '/workshops',
    '/workshops-list',
    '/workshop-list',
    '/categories/workshops',
    '/collections/workshops',
    '/Workshops/:handle',
    '/workshops/:handle',
  ],
  async (req, res, next) => {
    try {
      let handle = req.params.handle;
      if (!handle) {
        const pathLower = req.path.toLowerCase();
        if (pathLower.includes('workshops-list') || pathLower.includes('workshop-list')) {
          handle = 'workshops-list';
        } else {
          handle = 'Workshops';
        }
      }
      if (handle.toLowerCase() === 'seminar-locator') {
        return renderPage(req, res, 'page', {
          page: STATIC_PAGES['seminar-locator'],
          page_title: STATIC_PAGES['seminar-locator'].title,
        });
      }
      const pageNum = parseInt(req.query.page, 10) || 1;
      const category = buildCategory(handle, true, pageNum, req.query.per_page);
      await renderPage(req, res, 'category', {
        category,
        page_title: category.name,
      });
    } catch (err) {
      next(err);
    }
  }
);

app.get(['/Workshops/:sub/:item', '/Workshops/:sub/:sub2/:item'], async (req, res, next) => {
  try {
    const product = findProductByHandleOrId(req.path, false) || findProductByHandleOrId(req.params.item, false);
    if (product) {
      return renderPage(req, res, 'product', {
        product,
        page_title: product.title,
      });
    }
    const pageNum = parseInt(req.query.page, 10) || 1;
    const category = buildCategory(req.params.item, true, pageNum, req.query.per_page);
    await renderPage(req, res, 'category', {
      category,
      page_title: category.name,
    });
  } catch (err) {
    next(err);
  }
});

// NetSuite /s.nl/it.A/id.:id/.f workshop detail routes
app.get(['/s.nl/it.A/id.:id/.f', '/s.nl/it.A/id.:id'], async (req, res, next) => {
  try {
    const product = findProductByHandleOrId(`id-${req.params.id}`, false) || findProductByHandleOrId(req.path, false);
    if (!product) {
      return renderPage(req, res, '404', { page_title: 'Seminar Not Found', statusCode: 404 });
    }
    await renderPage(req, res, 'product', {
      product,
      page_title: product.title,
    });
  } catch (err) {
    next(err);
  }
});

// Product quickview & recommendations & coupons & reviews
app.get('/products/:id/quickview', async (req, res, next) => {
  try {
    const product = findProductByHandleOrId(req.params.id);
    const sid = getSessionId(req, res);
    const cart = buildCartObject(getCartItems(sid));
    const scope = Object.assign({}, getBaseStoreContext(), {
      settings: themeSettings,
      cart,
      product,
    });
    const html = await renderSectionByType('quick-view', { type: 'product-quick-view', settings: {} }, scope);
    res.json({ sections: { 'product-quick-view': html } });
  } catch (err) {
    next(err);
  }
});

app.get('/products/:id/recommendations', async (req, res, next) => {
  try {
    const product = findProductByHandleOrId(req.params.id);
    const recommendations = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 6);
    const sid = getSessionId(req, res);
    const cart = buildCartObject(getCartItems(sid));
    const scope = Object.assign({}, getBaseStoreContext(), {
      settings: themeSettings,
      cart,
      product,
      recommendations,
    });
    const html = await renderSectionByType('recommended_products', { type: 'recommended-products', settings: {} }, scope);
    res.json({ sections: { 'recommended-products': html } });
  } catch (err) {
    next(err);
  }
});

app.get('/products/:id/coupons', (req, res) => {
  res.json({ coupons: [] });
});

app.get('/products/:id/reviews', (req, res) => {
  res.json({ reviews: [], total_count: 0, code: 0 });
});

// Product detail page
app.get('/products/:handle', async (req, res, next) => {
  try {
    const product = findProductByHandleOrId(req.params.handle, false);
    if (String(req.query.format || '').toLowerCase() === 'json') {
      if (!product) {
        return res.status(404).json({ code: 1, message: 'Product Not Found' });
      }
      return res.json({ product });
    }
    if (!product) {
      return renderPage(req, res, '404', { page_title: 'Product Not Found', statusCode: 404 });
    }
    await renderPage(req, res, 'product', {
      product,
      page_title: product.title,
    });
  } catch (err) {
    next(err);
  }
});

// Search
function searchProducts(query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  return PRODUCTS.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      p.short_description.toLowerCase().includes(q) ||
      p.category.name.toLowerCase().includes(q) ||
      p.initial_variant.sku.toLowerCase().includes(q)
  );
}

app.get('/search', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    const products = q ? searchProducts(q) : PRODUCTS.slice(0, 8);
    await renderPage(req, res, 'search', {
      search: {
        q,
        query: q,
        products,
        page_context: { current_page: 1, total_pages: 1, per_page: 24, total_items: products.length },
      },
      page_title: q ? `Search: ${q}` : 'Search',
    });
  } catch (err) {
    next(err);
  }
});

app.get('/home/search', async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim();
    const products = searchProducts(q);
    const scope = Object.assign({}, getBaseStoreContext(), {
      settings: themeSettings,
      search: { q, query: q, products },
    });
    const html = await renderSectionByType('search-result', { type: 'search-result', settings: {} }, scope);
    res.json({ sections: { 'search-result': html } });
  } catch (err) {
    next(err);
  }
});

// Cart page & Cart APIs
app.get('/cart', async (req, res, next) => {
  try {
    if (String(req.query.format || '').toLowerCase() === 'json') {
      const sid = getSessionId(req, res);
      const cart = buildCartObject(getCartItems(sid));
      return res.json(Object.assign({}, cart, { cart }));
    }
    await renderPage(req, res, 'cart', {
      page_title: 'Shopping Cart',
    });
  } catch (err) {
    next(err);
  }
});

app.post('/addtocart', upload.none(), async (req, res, next) => {
  try {
    const sid = getSessionId(req, res);
    const items = getCartItems(sid);
    const variantId = req.body.variant_id;
    const productId = req.body.product_id;
    const quantity = Math.max(1, parseInt(req.body.quantity, 10) || 1);
    let found = variantId ? findProductAndVariantByVariantId(variantId) : null;
    if (!found && productId) {
      const product = PRODUCTS.find((p) => String(p.id) === String(productId) || String(p.handle) === String(productId));
      const fallbackVariant = product?.initial_variant || product?.variants?.[0];
      if (product && fallbackVariant) {
        found = { product, variant: fallbackVariant };
      }
    }

    if (!found) {
      return res.status(404).json({ code: 1, message: 'Product variant not found.' });
    }
    if (found.variant.available === false) {
      return res.status(400).json({ code: 1, message: `${found.product.title} is currently out of stock.` });
    }

    const resolvedVariantId = found.variant.id;
    const existing = items.find((item) => String(item.variant.id) === String(resolvedVariantId));
    const currentQty = existing ? existing.quantity : 0;
    const nextQty = currentQty + quantity;
    if (found.variant.is_stock_managed && typeof found.variant.available_stock === 'number' && nextQty > found.variant.available_stock) {
      return res.status(400).json({ code: 1, message: `Only ${found.variant.available_stock} unit(s) available.` });
    }

    let parsedCustomFields = [];
    if (req.body.custom_fields) {
      try {
        const cf = typeof req.body.custom_fields === 'string' ? JSON.parse(req.body.custom_fields) : req.body.custom_fields;
        if (Array.isArray(cf)) parsedCustomFields = cf;
      } catch (_) {}
    }

    if (existing) {
      existing.quantity = nextQty;
      if (parsedCustomFields.length) existing.custom_fields = parsedCustomFields;
    } else {
      items.push({
        lineId: `line-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        product: found.product,
        variant: found.variant,
        quantity,
        custom_fields: parsedCustomFields,
      });
    }

    const cart = buildCartObject(items);
    const scope = Object.assign({}, getBaseStoreContext(), {
      settings: themeSettings,
      cart,
      save_for_later: [],
    });
    const requestedSections = String(req.body.sections || 'cart-popup')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const sections = {};
    for (const secName of requestedSections) {
      if (secName === 'cart-popup' || secName === 'cart-page') {
        sections[secName] = await renderSectionByType(secName, { type: secName, settings: {} }, scope);
      }
    }
    res.json({
      code: 0,
      message: `${found.product.title} added to cart.`,
      cart,
      sections,
    });
  } catch (err) {
    next(err);
  }
});

app.put('/cart/change', upload.none(), async (req, res, next) => {
  try {
    const sid = getSessionId(req, res);
    let items = getCartItems(sid);
    const variantId = req.body.variant_id;
    const delta = parseInt(req.body.quantity, 10);

    if (Number.isNaN(delta)) {
      return res.status(400).json({ code: 1, message: 'Invalid quantity value.' });
    }

    const target = items.find((item) => String(item.variant.id) === String(variantId));
    if (!target) {
      return res.status(404).json({ code: 1, message: 'Cart item not found.' });
    }
    const nextQty = (Number(target.quantity) || 0) + delta;
    if (nextQty <= 0) {
      items = items.filter((item) => String(item.variant.id) !== String(variantId));
      sessionCarts.set(sid, items);
    } else if (
      target.variant.is_stock_managed &&
      typeof target.variant.available_stock === 'number' &&
      nextQty > target.variant.available_stock
    ) {
      return res.status(400).json({
        code: 1,
        message: `Only ${target.variant.available_stock} unit(s) available.`,
      });
    } else {
      target.quantity = nextQty;
    }

    const cart = buildCartObject(items);
    const scope = Object.assign({}, getBaseStoreContext(), {
      settings: themeSettings,
      cart,
      save_for_later: [],
    });
    const html = await renderSectionByType('cart-page', { type: 'cart-page', settings: {} }, scope);
    res.json({
      code: 0,
      message: 'Cart updated.',
      cart,
      sections: { 'cart-page': html },
    });
  } catch (err) {
    next(err);
  }
});

app.delete('/cart/change', async (req, res, next) => {
  try {
    const sid = getSessionId(req, res);
    const variantId = req.query.variant_id || req.body?.variant_id;
    const items = getCartItems(sid).filter((item) => String(item.variant.id) !== String(variantId));
    sessionCarts.set(sid, items);

    const cart = buildCartObject(items);
    const scope = Object.assign({}, getBaseStoreContext(), {
      settings: themeSettings,
      cart,
      save_for_later: [],
    });
    const html = await renderSectionByType('cart-page', { type: 'cart-page', settings: {} }, scope);
    res.json({
      code: 0,
      message: 'Item removed from cart.',
      cart,
      sections: { 'cart-page': html },
    });
  } catch (err) {
    next(err);
  }
});

// Storefront APIs expected by theme JS modules
app.get('/storefront/api/v1/cart', (req, res) => {
  const sid = getSessionId(req, res);
  const cart = buildCartObject(getCartItems(sid));
  res.json(cart);
});

app.get('/storefront/api/v1/quote', (req, res) => {
  res.json({ item_count: 0, items: [] });
});

app.get('/storefront/api/v1/currencies', (req, res) => {
  res.json({
    currencies: [
      { code: 'USD', symbol: '$', name: 'US Dollar', is_default: true },
    ],
  });
});

app.put('/updatecurrency', (req, res) => {
  res.json({ code: 0, message: 'Currency updated', currency_code: req.query.currency_code || 'USD' });
});

app.get('/storefront/api/v1/getCustomData/customerPrice', (req, res) => {
  res.json({ items: [] });
});

app.get(['/portal/user', '/portal/user/profile'], (req, res) => {
  res.json({ logged_in: false, user: null });
});

// Checkout
app.get('/checkout', async (req, res, next) => {
  try {
    const sid = getSessionId(req, res);
    const cart = buildCartObject(getCartItems(sid));
    const checkoutSummaryHtml = cart.items.length === 0
      ? ''
      : `
        <div class="max-w-3xl mx-auto px-4 py-12">
          <h1 class="text-2xl font-semibold text-[#17365D] mb-4">Checkout</h1>
          <div class="border border-[#d5dbe2] rounded p-6 bg-white space-y-4">
            <h2 class="text-lg font-semibold text-[#17365D]">Order Summary (${cart.item_count} item${cart.item_count === 1 ? '' : 's'})</h2>
            <ul class="divide-y divide-gray-200">
              ${cart.items.map((item) => `<li class="py-2 flex justify-between text-sm"><span>${item.product.title} × ${item.quantity}</span><strong>${item.item_total_formatted}</strong></li>`).join('')}
            </ul>
            <div class="flex justify-between pt-3 border-t border-gray-200 text-base font-bold text-[#17365D]">
              <span>Total</span><span>${cart.total_price_formatted}</span>
            </div>
            <p class="text-xs text-gray-600">Preview storefront checkout simulation. <a href="/cart" class="text-[#1a568c] underline">Return to Cart</a> or <a href="/Product-List" class="text-[#1a568c] underline">Continue Shopping</a>.</p>
          </div>
        </div>
      `;

    await renderPage(req, res, 'checkout', {
      page_title: 'Checkout',
      content_for_checkout: cart.items.length > 0 ? checkoutSummaryHtml : '',
      checkout: {
        checkout_id: 'chk-preview-1',
        line_items: cart.items,
        payment_methods: [{ id: 'pm-card', name: 'Credit / Debit Card' }],
        offline_payment_methods: [],
        is_quote: false,
        address_completed: false,
        customer: {},
      },
    });
  } catch (err) {
    next(err);
  }
});

// Legacy NetSuite product detail URLs (e.g. /Product-List/Textbooks/:handle and /Product-List/:cat/:sub/:handle)
app.get(['/Product-List/:category/:handle', '/Product-List/:category/:sub/:handle'], async (req, res, next) => {
  try {
    const handle = req.params.handle || req.params.sub;
    const product = findProductByHandleOrId(handle, false);
    if (!product) {
      return renderPage(req, res, '404', { page_title: 'Product Not Found', statusCode: 404 });
    }
    await renderPage(req, res, 'product', {
      product,
      page_title: product.title,
    });
  } catch (err) {
    next(err);
  }
});

const PATIENT_INFO_SLUG_ALIASES = {
  'cancer-therapy-support_31': 'cancer-therapy-support-31',
  'cancer-therapy-support_32': 'cancer-therapy-support-32',
  'cancer-therapy-support-35': 'cancer-therapy-support-35',
  'cancer-therapy-support-35_2': 'cancer-therapy-support-35-2',
  'comprehensive-therapy-program-prices-are-yet-to-be-confirmed-but-in-2026': 'comprehensive-therapy-program-ctp-2026',
  'cancer-therapy-support-ctsp-05.10.27-pb': 'cancer-therapy-support-ctsp-05-10-27-pb',
  'comprehensive-therapy-program-06.03-07.27-palm-beach': 'comprehensive-therapy-program-06-03-07-27-palm-beach',
  'cancer-therapy-support-ctsp-06.14.27-pb': 'cancer-therapy-support-ctsp-06-14-27-pb',
  'datip-07.05-08.27-freep': 'datip-07-05-08-27-freep',
  'datip-07.19-22.27-freep': 'datip-07-19-22-27-freep',
};

// Static IAHE info pages (supports both Zoho lowercase CMS page slugs and legacy IAHE URLs)
app.get(['/patient-info', '/Patient-Info'], (req, res, next) =>
  renderPage(req, res, 'page', { page: STATIC_PAGES['patient-info'], page_title: STATIC_PAGES['patient-info'].title }).catch(next)
);
app.get('/Patient-Info/:slug', (req, res, next) => {
  const rawSlug = String(req.params.slug || '').trim();
  const product = findProductByHandleOrId(rawSlug, false);
  if (product) {
    return renderPage(req, res, 'product', { product, page_title: product.title }).catch(next);
  }
  const slugLower = rawSlug.toLowerCase();
  const mappedKey = PATIENT_INFO_SLUG_ALIASES[slugLower] || slugLower.replace(/[._]+/g, '-');
  if (STATIC_PAGES[mappedKey]) {
    const p = STATIC_PAGES[mappedKey];
    return renderPage(req, res, 'page', { page: p, page_title: p.title }).catch(next);
  }
  const cleanTitle = rawSlug.replace(/-/g, ' ').replace(/_/g, ' ');
  let programSummary = 'Extended and intensive treatment program available through IAHE and the Dr. John E. Upledger Foundation.';
  if (cleanTitle.toLowerCase().includes('ctsp') || cleanTitle.toLowerCase().includes('cancer')) {
    programSummary = 'The Cancer Therapy Support Program is sponsored by the Dr. John E. Upledger Foundation.';
  } else if (cleanTitle.toLowerCase().includes('ctp') || cleanTitle.toLowerCase().includes('comprehensive')) {
    programSummary = 'The Comprehensive Therapy Program (CTP) is a client centered, hands-on holistic process, where the therapy is guided by the healing inner wisdom of the client.';
  } else if (cleanTitle.toLowerCase().includes('datip')) {
    programSummary = 'This Comprehensive Therapy Program includes dolphins and their incredible ability to assist healing.';
  }
  return renderPage(req, res, 'page', {
    page_title: cleanTitle,
    page: {
      handle: 'patient-info-detail',
      title: cleanTitle,
      content: `<p><strong>${cleanTitle}</strong></p><p>${programSummary}</p><p>For patient scheduling, eligibility, and foundation scholarship details, please contact IAHE Patient Services at <a href="tel:+18003119204">1-800-311-9204</a> or <a href="mailto:iahe@iahe.com">iahe@iahe.com</a>.</p><p><a class="iahe-details-btn" href="/Patient-Info">&larr; Back to Patient Info</a></p>`,
    },
  }).catch(next);
});
app.get(['/iahp', '/IAHP'], (req, res, next) =>
  renderPage(req, res, 'page', { page: STATIC_PAGES['iahp'], page_title: STATIC_PAGES['iahp'].title }).catch(next)
);
app.get(['/iahp-medallion-membership', '/IAHP/IAHP-Medallion-Membership'], async (req, res, next) => {
  try {
    const product = findProductByHandleOrId('iahp-annual-medallion-membership');
    await renderPage(req, res, 'product', { product, page_title: product.title });
  } catch (err) {
    next(err);
  }
});
app.get('/IAHP/IAHP-Auto-Renew-Annual-Medallion-Membership', async (req, res, next) => {
  try {
    const product = findProductByHandleOrId('iahp-auto-renew-annual-medallion-membership');
    await renderPage(req, res, 'product', { product, page_title: product.title });
  } catch (err) {
    next(err);
  }
});
app.get('/IAHP/IAHP-Four-Year-Medallion-Membership', async (req, res, next) => {
  try {
    const product = findProductByHandleOrId('iahp-four-year-medallion-membership');
    await renderPage(req, res, 'product', { product, page_title: product.title });
  } catch (err) {
    next(err);
  }
});
app.get(['/distributors', '/Distributors'], (req, res, next) =>
  renderPage(req, res, 'page', { page: STATIC_PAGES['distributors'], page_title: STATIC_PAGES['distributors'].title }).catch(next)
);
app.get('/Distributors/Healthcare-Professionals', (req, res, next) =>
  renderPage(req, res, 'page', { page: STATIC_PAGES['distributors-healthcare'], page_title: STATIC_PAGES['distributors-healthcare'].title }).catch(next)
);
app.get('/Distributors/General-Public', (req, res, next) =>
  renderPage(req, res, 'page', { page: STATIC_PAGES['distributors-public'], page_title: STATIC_PAGES['distributors-public'].title }).catch(next)
);
app.get(
  [
    '/Distributors/products-hp',
    '/Distributors/books-hp',
    '/Distributors/charts-and-posters-hp',
    '/Distributors/homestudy-programs-and-dvds-hp',
    '/Distributors/products-gp',
    '/Distributors/books-gp',
  ],
  async (req, res, next) => {
    try {
      const handle = req.path.split('/').pop();
      const pageNum = parseInt(req.query.page, 10) || 1;
      const category = buildCategory(handle, false, pageNum);
      await renderPage(req, res, 'category', {
        category,
        page_title: category.name,
      });
    } catch (err) {
      next(err);
    }
  }
);
app.get('/Distributors/:sub/:handle', async (req, res, next) => {
  try {
    const product = findProductByHandleOrId(req.params.handle, false);
    if (!product) {
      return renderPage(req, res, '404', { page_title: 'Product Not Found', statusCode: 404 });
    }
    await renderPage(req, res, 'product', {
      product,
      page_title: product.title,
    });
  } catch (err) {
    next(err);
  }
});
app.get(['/seminar-locator', '/Seminar-Locator', '/Workshops/Seminar-Locator'], (req, res, next) =>
  renderPage(req, res, 'page', { page: STATIC_PAGES['seminar-locator'], page_title: STATIC_PAGES['seminar-locator'].title }).catch(next)
);
app.get(['/core-paks', '/Core-Paks', '/Core-Pak', '/Core-Pak-Visceral-Manipulation', '/Core-Pak-Neural-Manipulation'], (req, res, next) =>
  renderPage(req, res, 'page', { page: STATIC_PAGES['core-paks'], page_title: STATIC_PAGES['core-paks'].title }).catch(next)
);
app.get('/Welcome/Search/Core-Pak-Zero-Balancing', (req, res, next) =>
  renderPage(req, res, 'page', { page: STATIC_PAGES['core-pak-zero-balancing'], page_title: STATIC_PAGES['core-pak-zero-balancing'].title }).catch(next)
);

// Generic Zoho Commerce CMS Page support (/pages/:handle and /page/:handle)
app.get(['/pages/:handle', '/page/:handle'], async (req, res, next) => {
  try {
    const handle = (req.params.handle || '').toLowerCase();
    const staticPage = STATIC_PAGES[handle] || {
      handle,
      title: handle.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      content: '',
      subcategories: [],
    };
    await renderPage(req, res, 'page', {
      page: staticPage,
      page_title: staticPage.title,
    });
  } catch (err) {
    next(err);
  }
});

// Account & Auth pages
app.get('/signin-embed', (req, res) => {
  res.type('html').send(`<!DOCTYPE html>
<html><head><meta charset="utf-8"><link rel="stylesheet" href="/assets/signin-941134571018562.css"></head>
<body style="font-family:Arial,sans-serif;padding:24px;color:#17365d;background:#fff;">
  <h2 style="margin-top:0;">IAHE Customer Sign In</h2>
  <form onsubmit="event.preventDefault();window.top.location.href='/account';">
    <div style="margin-bottom:12px;"><label style="display:block;font-size:13px;margin-bottom:4px;">Email</label><input type="email" required style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:4px;"></div>
    <div style="margin-bottom:16px;"><label style="display:block;font-size:13px;margin-bottom:4px;">Password</label><input type="password" required style="width:100%;padding:8px;border:1px solid #cbd5e1;border-radius:4px;"></div>
    <button type="submit" style="background:#17365d;color:#fff;padding:10px 18px;border:0;border-radius:4px;cursor:pointer;">Sign In</button>
  </form>
</body></html>`);
});

app.get(['/signin', '/login'], (req, res, next) =>
  renderPage(req, res, 'signin', { page_title: 'Sign In' }).catch(next)
);
app.get(['/signup', '/register'], (req, res, next) =>
  renderPage(req, res, 'signup', { page_title: 'Register' }).catch(next)
);
app.get('/forgotpassword', (req, res, next) =>
  renderPage(req, res, 'forgotpassword', { page_title: 'Forgot Password' }).catch(next)
);
app.get(['/account', '/account/profile'], (req, res, next) =>
  renderPage(req, res, 'page', {
    page_title: 'My Account',
    page: {
      title: 'My IAHE Account',
      content: '<p>Welcome to your IAHE storefront account portal.</p><ul><li><a href="/cart">View Shopping Cart</a></li><li><a href="/Product-List">Browse All Products</a></li><li><a href="/Workshops">Browse Workshops &amp; Seminars</a></li></ul>',
    },
  }).catch(next)
);
app.get('/account/orders', (req, res, next) =>
  renderPage(req, res, 'page', { page_title: 'My Orders', page: { title: 'My Orders', content: '<p>No past orders in this preview session.</p>' } }).catch(next)
);
app.get('/account/addresses', (req, res, next) =>
  renderPage(req, res, 'page', { page_title: 'My Addresses', page: { title: 'My Addresses', content: '<p>No saved shipping addresses yet.</p>' } }).catch(next)
);
app.get('/wishlists', (req, res, next) =>
  renderPage(req, res, 'page', { page_title: 'My Wishlist', page: { title: 'My Wishlist', content: '<p>Your wishlist is currently empty.</p>' } }).catch(next)
);

function buildThemeZip(zipPath) {
  const AdmZip = require('adm-zip');
  const zip = new AdmZip();
  ['assets', 'blocks', 'i18n', 'layouts', 'pages', 'sections', 'settings', 'snippets', 'thumbnail_images'].forEach((d) => {
    const fullPath = path.join(__dirname, d);
    if (fs.existsSync(fullPath)) zip.addLocalFolder(fullPath, d);
  });
  if (fs.existsSync(path.join(__dirname, 'theme-meta.json'))) {
    zip.addLocalFile(path.join(__dirname, 'theme-meta.json'));
  }
  zip.writeZip(zipPath);
}

app.get(['/download-theme', '/iahe_classic_theme_zoho.zip'], (req, res) => {
  const zipPath = path.join(__dirname, 'iahe_classic_theme_zoho.zip');
  if (!fs.existsSync(zipPath) || req.query.rebuild === '1') {
    buildThemeZip(zipPath);
  }
  const stat = fs.statSync(zipPath);
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', 'attachment; filename="iahe_classic_theme_zoho.zip"');
  res.setHeader('Content-Length', stat.size);
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.sendFile(zipPath);
});

app.get('/export', (req, res) => {
  const zipPath = path.join(__dirname, 'iahe_classic_theme_zoho.zip');
  if (!fs.existsSync(zipPath)) {
    buildThemeZip(zipPath);
  }
  const sizeMb = (fs.statSync(zipPath).size / (1024 * 1024)).toFixed(2);
  res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Export IAHE Zoho Commerce Theme</title>
  <style>
    body{font-family:Arial,Helvetica,sans-serif;background:#f4f5f8;color:#222449;margin:0;padding:32px 16px}
    .card{max-width:540px;margin:40px auto;background:#fff;border:1px solid #d4d6e2;border-radius:8px;padding:28px;box-shadow:0 4px 16px rgba(34,36,73,.08)}
    h1{margin:0 0 10px;font-size:20px}
    p{margin:0 0 18px;font-size:14px;line-height:1.5;color:#4a4d68}
    .actions{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
    .btn{background:#222449;color:#fff;border:0;border-radius:5px;padding:11px 18px;font-size:14px;font-weight:600;cursor:pointer;text-decoration:none;display:inline-block}
    .btn:hover{background:#32356b}
    .btn-sec{background:#e3e4ed;color:#222449}
    .btn-sec:hover{background:#d4d6e2}
    #status{margin-top:14px;font-size:13px;color:#1b5e20}
  </style>
</head>
<body>
  <div class="card">
    <h1>IAHE Classic Zoho Commerce Theme</h1>
    <p>Ready for Zoho Commerce upload: <strong>iahe_classic_theme_zoho.zip</strong> (${sizeMb} MB, under 20 MB limit).</p>
    <div class="actions">
      <button type="button" class="btn" id="blobBtn">Download Theme ZIP (${sizeMb} MB)</button>
      <a class="btn btn-sec" href="/iahe_classic_theme_zoho.zip" download="iahe_classic_theme_zoho.zip" target="_blank" rel="noopener">Direct Link</a>
      <a class="btn btn-sec" href="/">Back to Storefront</a>
    </div>
    <div id="status"></div>
  </div>
  <script>
    document.getElementById('blobBtn').addEventListener('click', async function () {
      var st = document.getElementById('status');
      st.textContent = 'Preparing ZIP download...';
      try {
        var r = await fetch('/iahe_classic_theme_zoho.zip?t=' + Date.now());
        if (!r.ok) throw new Error('HTTP ' + r.status);
        var blob = await r.blob();
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'iahe_classic_theme_zoho.zip';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function(){ URL.revokeObjectURL(url); }, 5000);
        st.textContent = 'Download started (' + (blob.size / 1024 / 1024).toFixed(2) + ' MB).';
      } catch (e) {
        st.textContent = 'Use the Direct Link button (open in new tab) to download.';
      }
    });
  </script>
</body>
</html>`);
});

// 404 fallback
app.use(async (req, res, next) => {
  try {
    await renderPage(req, res, '404', { page_title: 'Page Not Found', statusCode: 404 });
  } catch (err) {
    next(err);
  }
});

// Error handler
app.use((err, req, res, next) => {
  console.error('[IAHE Server Error]', err);
  res.status(500).type('text/plain').send('Internal Server Error: ' + (err.message || String(err)));
});

app.listen(PORT, HOST, () => {
  console.log(`IAHE Classic Theme server running at http://${HOST}:${PORT}`);
});
