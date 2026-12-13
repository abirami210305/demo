import { zcAdapter } from './network-adapter-517015353411905.js';

(() => {
  const TYPE = Object.freeze({
    PRODUCT: 0,
    CATEGORY: 1,
    COLLECTION: 2,
    PRODUCT_LIST: 3
  });

  const PRODUCT_ID_ATTRS = ['data-zc-product-id', 'data-zs-product-id'];
  const CATEGORY_ID_ATTRS = ['data-zc-category-id', 'data-zs-category-id'];
  const COLLECTION_ID_ATTRS = ['data-zc-collection-id', 'data-zs-collection-id'];
  const CHUNK_SIZE = 20;
  const PRICEBOOK_SESSION_KEY = 'zc_customer_pricebook_active';
  const GLOBAL_PENDING_ATTR = 'data-zc-pricebook-pending';
  const HOST_PENDING_ATTR = 'data-zc-price-pending';

  let registeredCustomer = null;
  let pricebookActive = null;
  let priceBookData = {
    is_customer_pricebook_active: false,
    can_transact_in_other_currencies: true,
    restrict_other_currency_txn: false,
    pricebook_currency: null
  };
  let initPromise = null;
  let activePendingRoot = null;

  function wasPricebookActive() {
    try {
      return sessionStorage.getItem(PRICEBOOK_SESSION_KEY) === '1';
    } catch (_err) {
      return false;
    }
  }

  function rememberPricebook(active) {
    try {
      if (active) sessionStorage.setItem(PRICEBOOK_SESSION_KEY, '1');
      else sessionStorage.removeItem(PRICEBOOK_SESSION_KEY);
    } catch (_err) {
      /* private mode / blocked storage */
    }
  }

  function collectPriceHosts(root) {
    const scope = root || document;
    const hosts = [];
    if (scope instanceof Element && isPriceHost(scope)) {
      hosts.push(scope);
    }
    qsAll(
      scope,
      '[data-zc-theme-product-card], [data-zc-product-detail-page], [data-zc-theme-quick-view]'
    ).forEach((el) => hosts.push(el));
    return hosts;
  }

  /* fixed: skeleton/loader while customer price list replaces catalog Liquid prices */
  function setPricePending(root, pending) {
    const hosts = collectPriceHosts(root);
    hosts.forEach((host) => {
      if (pending) {
        host.setAttribute(HOST_PENDING_ATTR, '');
        host.setAttribute('aria-busy', 'true');
      } else {
        host.removeAttribute(HOST_PENDING_ATTR);
        host.removeAttribute('aria-busy');
      }
    });

    if (root === document || !(root instanceof Element)) {
      if (pending) {
        document.documentElement.setAttribute(GLOBAL_PENDING_ATTR, '');
      } else {
        document.documentElement.removeAttribute(GLOBAL_PENDING_ATTR);
      }
    }
  }

  function qsAll(root, selector) {
    return Array.from((root || document).querySelectorAll(selector));
  }

  function firstAttr(el, names) {
    if (!el) return null;
    for (let i = 0; i < names.length; i++) {
      const val = el.getAttribute(names[i]);
      if (val != null && String(val).trim() !== '') return String(val).trim();
    }
    return null;
  }

  function findByAttrs(root, attrNames) {
    const selector = attrNames.map((a) => `[${a}]`).join(',');
    return qsAll(root, selector);
  }

  function getResourceId(el, attrNames) {
    return firstAttr(el, attrNames);
  }

  function isLoggedInUser(payload) {
    const user = payload && payload.current_user;
    if (!user || typeof user !== 'object') return false;
    if (Object.keys(user).length === 0) return false;
    if (user.user == null || String(user.user) === 'null') return false;
    return true;
  }

  function readPricebookFlag(profile) {
    if (!profile || typeof profile !== 'object') {
      return { active: false, meta: {} };
    }
    const contact =
      profile.contact_info ||
      profile.profile?.contact_info ||
      profile.payload?.contacts_zos_response?.contact ||
      null;

    if (!contact) {
      return { active: false, meta: {} };
    }

    return {
      active: Boolean(contact.is_pricebook_active),
      meta: {
        can_transact_in_other_currencies:
          contact.can_transact_in_other_currencies == null
            ? true
            : Boolean(contact.can_transact_in_other_currencies),
        restrict_other_currency_txn: Boolean(contact.restrict_other_currency_txn),
        pricebook_currency: contact.currency_code || null
      }
    };
  }

  async function ensureCustomerPricebook() {
    if (pricebookActive === true) return true;
    if (pricebookActive === false) return false;

    if (registeredCustomer === false) {
      pricebookActive = false;
      return false;
    }

    try {
      if (registeredCustomer == null) {
        const userRes = await zcAdapter.getPortalUser();
        if (!userRes.ok) {
          registeredCustomer = false;
          pricebookActive = false;
          return false;
        }
        const userJson = await userRes.json();
        registeredCustomer = isLoggedInUser(userJson);
        if (!registeredCustomer) {
          pricebookActive = false;
          return false;
        }
      }

      /* Logged-in: skeleton before profile/price fetch so catalog prices don't flash */
      if (activePendingRoot) setPricePending(activePendingRoot, true);

      const profileRes = await zcAdapter.getPortalUserProfile();
      if (!profileRes.ok) {
        pricebookActive = false;
        return false;
      }
      const profileJson = await profileRes.json();
      const { active, meta } = readPricebookFlag(profileJson);
      pricebookActive = active;
      priceBookData = {
        is_customer_pricebook_active: active,
        can_transact_in_other_currencies: meta.can_transact_in_other_currencies !== false,
        restrict_other_currency_txn: Boolean(meta.restrict_other_currency_txn),
        pricebook_currency: meta.pricebook_currency || null
      };
      return active;
    } catch (_err) {
      registeredCustomer = false;
      pricebookActive = false;
      return false;
    }
  }

  function variantIdOf(variant) {
    if (!variant) return null;
    return variant.variant_id != null ? variant.variant_id : variant.id;
  }

  function productIdOf(product) {
    if (!product) return null;
    return product.product_id != null ? product.product_id : product.id;
  }

  function sellingPriceOf(variant) {
    if (!variant) return null;
    if (variant.selling_price != null) return variant.selling_price;
    if (variant.price != null) return variant.price;
    return null;
  }

  function sellingPriceFormattedOf(variant) {
    if (!variant) return '';
    return (
      variant.selling_price_formatted ||
      variant.price_formatted ||
      ''
    );
  }

  function labelPriceOf(variant) {
    if (!variant) return null;
    return variant.label_price != null ? variant.label_price : null;
  }

  function labelPriceFormattedOf(variant) {
    if (!variant) return '';
    return variant.label_price_formatted || '';
  }

  function setTextAndAttr(el, text, attrName, attrValue, currencyCode) {
    if (!el) return;
    el.textContent = text == null ? '' : String(text);
    if (attrName != null && attrValue != null) {
      el.setAttribute(attrName, String(attrValue));
    }
    if (currencyCode) {
      el.setAttribute('data-zs-currency-code', currencyCode);
      el.setAttribute('data-zc-currency-code', currencyCode);
    }
  }

  function updateDiscountBadge(pricingRoot, selling, label) {
    if (!pricingRoot) return;
    const discountEl =
      pricingRoot.querySelector('[data-zc-theme-discount-element]') ||
      pricingRoot.querySelector('[data-zc-product-card-discount]');
    if (!discountEl) return;

    const sell = Number(selling);
    const lab = Number(label);
    let pct = 0;
    if (Number.isFinite(lab) && Number.isFinite(sell) && lab > sell && lab > 0) {
      pct = Math.round(((lab - sell) / lab) * 100);
    }

    if (pct > 0) {
      const suffix =
        (pricingRoot.closest('[data-zc-theme-pdp-discount-suffix]')?.dataset
          ?.zcThemePdpDiscountSuffix ||
          discountEl.dataset.zcDiscountSuffix ||
          '').trim();
      const current = discountEl.textContent || '';
      const offMatch = current.match(/%\s*(.*)$/);
      const offLabel = suffix || (offMatch ? offMatch[1] : 'off');
      discountEl.textContent = `${pct}% ${offLabel}`.trim();
      discountEl.classList.remove('hidden');
      discountEl.setAttribute('aria-hidden', 'false');
    } else {
      discountEl.classList.add('hidden');
      discountEl.setAttribute('aria-hidden', 'true');
    }
  }

  function applyVariantPriceToContainer(container, variant, currencyCode) {
    if (!container || !variant) return;

    const selling = sellingPriceOf(variant);
    const sellingFormatted = sellingPriceFormattedOf(variant);
    const label = labelPriceOf(variant);
    const labelFormatted = labelPriceFormattedOf(variant);

    const sellingEls = qsAll(
      container,
      '[data-zs-selling-price], [data-zs-original-price], [data-zc-theme-current-price]'
    );
    sellingEls.forEach((el) => {
      if (el.hasAttribute('data-zs-selling-price')) {
        setTextAndAttr(el, sellingFormatted, 'data-zs-selling-price', selling, currencyCode);
      } else if (el.hasAttribute('data-zs-original-price')) {
        setTextAndAttr(el, sellingFormatted, 'data-zs-original-price', selling, currencyCode);
      } else {
        setTextAndAttr(el, sellingFormatted, null, null, currencyCode);
      }
    });

    const labelEls = qsAll(
      container,
      '[data-zs-label-price], [data-zc-theme-actual-price]'
    );
    const showLabel =
      label != null &&
      selling != null &&
      Number(selling) < Number(label) &&
      Number(label) > 0;

    labelEls.forEach((el) => {
      if (el.hasAttribute('data-zs-label-price')) {
        setTextAndAttr(
          el,
          showLabel ? labelFormatted : '',
          'data-zs-label-price',
          showLabel ? label : '',
          currencyCode
        );
        if (showLabel) el.classList.remove('hidden');
        else el.classList.add('hidden');
      } else {
        setTextAndAttr(el, showLabel ? labelFormatted : '', null, null, currencyCode);
      }
    });

    const labelWrap = container.querySelector('[data-zc-theme-label-price]');
    if (labelWrap) {
      if (showLabel) {
        labelWrap.classList.remove('hidden');
        labelWrap.setAttribute('aria-hidden', 'false');
      } else {
        labelWrap.classList.add('hidden');
        labelWrap.setAttribute('aria-hidden', 'true');
      }
    }

    updateDiscountBadge(container, selling, label);
  }

  function isProductListCard(container) {
    if (!(container instanceof Element)) return false;
    /* Only product cards — never treat the PDP section as a list card. */
    return Boolean(
      container.matches?.('[data-zc-theme-product-card]') ||
        container.closest?.('[data-zc-theme-product-card]')
    );
  }

  function isPdpContainer(container) {
    if (!(container instanceof Element)) return false;
    return Boolean(
      container.matches?.('[data-zc-product-detail-page], [data-zc-theme-quick-view]') ||
        container.closest?.('[data-zc-product-detail-page], [data-zc-theme-quick-view]')
    );
  }

  function getPdpProductId() {
    const fromData =
      window.product_data &&
      (window.product_data.id || window.product_data.product_id);
    if (fromData != null && String(fromData).trim() !== '') return String(fromData);
    const pdp = document.querySelector('[data-zc-product-detail-page]');
    return getResourceId(pdp, PRODUCT_ID_ATTRS);
  }

  function hasDedicatedRangePriceSlots(container) {
    const pricingRoot =
      container.querySelector('[data-zs-pricings][data-zs-variant-id="-1"]') ||
      container.querySelector('[data-zc-theme-pdp-price-row]') ||
      container;
    const sellingEls = qsAll(
      pricingRoot,
      '[data-zs-selling-price], [data-zs-original-price], [data-zc-theme-current-price]'
    );
    return sellingEls.length >= 2;
  }

  function applyRangePrice(container, product) {
    const startFormatted =
      product.starts_with_price_formatted || product.price_min_formatted || '';
    const endFormatted =
      product.ends_with_price_formatted || product.price_max_formatted || '';
    const startVal =
      product.starts_with != null ? product.starts_with : product.price_min;
    const endVal = product.ends_with != null ? product.ends_with : product.price_max;
    const currencyCode = product.currency_code;

    const pricingRoot =
      container.querySelector('[data-zs-pricings][data-zs-variant-id="-1"]') ||
      container.querySelector('[data-zc-theme-pdp-price-row]') ||
      container;

    const sellingEls = qsAll(
      pricingRoot,
      '[data-zs-selling-price], [data-zs-original-price], [data-zc-theme-current-price]'
    );

    /* Only write min/max into dedicated paired slots — never concatenate a range into a single card price. */
    if (sellingEls.length >= 2 && endFormatted) {
      setTextAndAttr(
        sellingEls[0],
        startFormatted,
        sellingEls[0].hasAttribute('data-zs-selling-price')
          ? 'data-zs-selling-price'
          : sellingEls[0].hasAttribute('data-zs-original-price')
            ? 'data-zs-original-price'
            : null,
        startVal,
        currencyCode
      );
      setTextAndAttr(
        sellingEls[1],
        endFormatted,
        sellingEls[1].hasAttribute('data-zs-selling-price')
          ? 'data-zs-selling-price'
          : sellingEls[1].hasAttribute('data-zs-original-price')
            ? 'data-zs-original-price'
            : null,
        endVal,
        currencyCode
      );
    }
  }

  function resolveListingVariant(product, container) {
    const variants = Array.isArray(product.variants) ? product.variants : [];
    if (variants.length === 0) return null;

    const cardVariantId =
      firstAttr(container, ['data-zc-variant-id', 'data-zs-variant-id']) ||
      firstAttr(
        container.querySelector('[data-zc-variant-id], [data-zs-variant-id], input[name="variant_id"]'),
        ['data-zc-variant-id', 'data-zs-variant-id', 'value']
      );

    if (cardVariantId && cardVariantId !== '-1') {
      const matched = variants.find((v) => String(variantIdOf(v)) === String(cardVariantId));
      if (matched) return matched;
    }

    const initial = product.initial_variant;
    if (initial) {
      const initialId = variantIdOf(initial);
      const matchedInitial = variants.find((v) => String(variantIdOf(v)) === String(initialId));
      if (matchedInitial) return matchedInitial;
      if (sellingPriceOf(initial) != null) return initial;
    }

    return variants[0];
  }

  function applySpecificVariantPrice(container, product, currencyCode) {
    const variant = resolveListingVariant(product, container);
    if (!variant) return;

    const variantPricing =
      container.querySelector(
        `[data-zs-pricings][data-zs-variant-id="${variantIdOf(variant)}"]`
      ) ||
      container.querySelector('[data-zs-pricings][data-zs-variant-id="-1"]') ||
      container.querySelector('[data-zc-theme-pdp-price-row]') ||
      container;

    applyVariantPriceToContainer(variantPricing, variant, currencyCode);

    const placeholder =
      container.querySelector('[data-zs-pricings][data-zs-variant-id="-1"]') ||
      container.querySelector('[data-zc-theme-pdp-price-row]');
    if (placeholder && placeholder !== variantPricing) {
      applyVariantPriceToContainer(placeholder, variant, currencyCode);
    }
  }

  function applyPriceFieldsToVariant(target, incoming) {
    if (!target || !incoming) return;
    const price = sellingPriceOf(incoming);
    const priceFormatted = sellingPriceFormattedOf(incoming);
    const label = labelPriceOf(incoming);
    const labelFormatted = labelPriceFormattedOf(incoming);

    if (price != null) {
      target.price = price;
      target.selling_price = price;
    }
    if (priceFormatted) {
      target.price_formatted = priceFormatted;
      target.selling_price_formatted = priceFormatted;
    }
    if (label != null) target.label_price = label;
    if (labelFormatted) target.label_price_formatted = labelFormatted;
    if (incoming.discount_percentage != null) {
      target.discount_percentage = incoming.discount_percentage;
    }
  }

  function mergeIncomingVariantsIntoList(existingVariants, incomingVariants) {
    if (!Array.isArray(existingVariants) || !Array.isArray(incomingVariants)) return;
    incomingVariants.forEach((incoming) => {
      const vid = variantIdOf(incoming);
      if (vid == null) return;
      const existing = existingVariants.find((v) => String(variantIdOf(v)) === String(vid));
      if (existing) applyPriceFieldsToVariant(existing, incoming);
    });
  }

  function mergeProductIntoWindowData(product) {
    if (!window.product_data || !product) return;
    const currentId = productIdOf(window.product_data);
    const incomingId = productIdOf(product);
    if (currentId == null || String(currentId) !== String(incomingId)) return;

    const variants = Array.isArray(product.variants) ? product.variants : [];
    if (!Array.isArray(window.product_data.variants)) {
      window.product_data.variants = [];
    }
    mergeIncomingVariantsIntoList(window.product_data.variants, variants);

    const initial = window.product_data.initial_variant;
    if (initial) {
      const match = variants.find(
        (v) => String(variantIdOf(v)) === String(variantIdOf(initial))
      );
      if (match) applyPriceFieldsToVariant(initial, match);
    }
  }

  function syncEmbeddedProductJson(product, root) {
    if (!product) return;
    const scope =
      root instanceof Element
        ? root
        : document.querySelector('[data-zc-product-detail-page], [data-zc-theme-quick-view]') ||
          document;
    const incomingId = productIdOf(product);
    const incomingVariants = Array.isArray(product.variants) ? product.variants : [];

    qsAll(scope, '[data-zc-theme-product-variants-json]').forEach((scriptEl) => {
      try {
        const variants = JSON.parse(scriptEl.textContent || '[]');
        if (!Array.isArray(variants)) return;
        mergeIncomingVariantsIntoList(variants, incomingVariants);
        scriptEl.textContent = JSON.stringify(variants);
      } catch (_err) {
        /* ignore malformed json */
      }
    });

    qsAll(scope, 'script[type="application/json"]').forEach((scriptEl) => {
      if (scriptEl.hasAttribute('data-zc-theme-product-variants-json')) return;
      if (scriptEl.hasAttribute('data-zc-theme-currency-json')) return;
      if (scriptEl.hasAttribute('data-zc-theme-filter-data')) return;
      try {
        const data = JSON.parse(scriptEl.textContent || 'null');
        if (!data || typeof data !== 'object') return;
        const dataId = productIdOf(data);
        if (dataId == null || String(dataId) !== String(incomingId)) return;
        if (Array.isArray(data.variants)) {
          mergeIncomingVariantsIntoList(data.variants, incomingVariants);
        }
        if (data.initial_variant) {
          const match = incomingVariants.find(
            (v) => String(variantIdOf(v)) === String(variantIdOf(data.initial_variant))
          );
          if (match) applyPriceFieldsToVariant(data.initial_variant, match);
        }
        scriptEl.textContent = JSON.stringify(data);
      } catch (_err) {
        /* ignore */
      }
    });

    qsAll(scope, 'zcs-add-to-cart, add-to-cart').forEach((el) => {
      if (el.productData && productIdOf(el.productData) != null) {
        if (String(productIdOf(el.productData)) !== String(incomingId)) return;
        if (Array.isArray(el.productData.variants)) {
          mergeIncomingVariantsIntoList(el.productData.variants, incomingVariants);
        }
        if (el.productData.initial_variant) {
          const match = incomingVariants.find(
            (v) =>
              String(variantIdOf(v)) === String(variantIdOf(el.productData.initial_variant))
          );
          if (match) applyPriceFieldsToVariant(el.productData.initial_variant, match);
        }
      }
    });
  }

  function refreshPdpVariantPriceUi(root) {
    const scope =
      root instanceof Element
        ? root
        : document.querySelector('[data-zc-product-detail-page], [data-zc-theme-quick-view]');
    if (!scope) return;

    qsAll(scope, 'variant-radios').forEach((el) => {
      try {
        if (typeof el.getCurrentVariant === 'function' && typeof el.updatePriceInUi === 'function') {
          el.updatePriceInUi(el.getCurrentVariant());
        }
      } catch (_err) {
        /* ignore */
      }
    });
  }

  function setCustomerPriceForProduct(product, targetRoot, productContainer) {
    if (!product) return;

    const productId = productIdOf(product);
    let container = productContainer;

    if (!container) {
      container =
        targetRoot.querySelector(`[data-zc-product-id="${productId}"]`) ||
        targetRoot.querySelector(`[data-zs-product-id="${productId}"]`);
      if (
        !container &&
        targetRoot instanceof Element &&
        (firstAttr(targetRoot, PRODUCT_ID_ATTRS) === String(productId) ||
          targetRoot.matches?.('[data-zc-product-detail-page], [data-zc-theme-quick-view]'))
      ) {
        container = targetRoot;
      }
    }
    if (!container) return;

    const currencyCode = product.currency_code;
    const variants = Array.isArray(product.variants) ? product.variants : [];
    const listCard = isProductListCard(container);
    const pdp = isPdpContainer(container);

    /*
     * Product list + PDP show a specific variant selling/retail price.
     * Only use min/max range markup when dedicated paired slots exist (not Luxebella PDP).
     */
    if (listCard || pdp) {
      applySpecificVariantPrice(container, product, currencyCode);
    } else if (product.has_variant_price && hasDedicatedRangePriceSlots(container)) {
      applyRangePrice(container, product);
    } else if (variants[0] || product.initial_variant) {
      applySpecificVariantPrice(container, product, currencyCode);
    }

    if (!listCard && (product.has_variants || variants.length > 1)) {
      variants.forEach((variant) => {
        const vid = variantIdOf(variant);
        const variantPricing = container.querySelector(
          `[data-zs-pricings][data-zs-variant-id="${vid}"]`
        );
        if (variantPricing) {
          applyVariantPriceToContainer(variantPricing, variant, currencyCode);
        }
      });
    }

    mergeProductIntoWindowData(product);
    if (pdp) {
      syncEmbeddedProductJson(product, container);
      refreshPdpVariantPriceUi(container);
    }
  }

  function setCustomerPriceRanges(product, targetRoot, genContent) {
    const nodes = qsAll(targetRoot, '[data-zs-pricelist], [data-zc-pricelist]');
    nodes.forEach((node) => {
      if (product.is_product_price_brackets_available === false) {
        node.innerHTML = '';
        return;
      }
      const rendered = genContent != null ? String(genContent).trim() : '';
      if (rendered !== '') {
        node.innerHTML = genContent;
      }
    });
  }

  async function requestCustomerPrice({ id, ids, type }) {
    const res = await zcAdapter.getCustomerPrice({ id, ids, type });
    if (!res.ok) throw new Error(`customerPrice HTTP ${res.status}`);
    return res.json();
  }

  function handleCustomerPricePayload(payload, type, container) {
    if (!payload) return;

    if (type === TYPE.PRODUCT) {
      const product =
        payload.product ||
        (payload.variants || payload.initial_variant ? payload : null);
      if (!product) return;
      const pdp =
        container ||
        document.querySelector('[data-zc-product-detail-page]') ||
        document.querySelector('[data-zc-theme-quick-view]');
      setCustomerPriceRanges(
        product,
        pdp || document,
        payload.product_price_range_content
      );
      setCustomerPriceForProduct(product, document, pdp);
      return;
    }

    if (type === TYPE.CATEGORY) {
      const category = payload.category;
      const products = category?.products || [];
      const categoryId = category?.category_id != null ? category.category_id : category?.id;
      let groupContainers = [];
      if (categoryId != null) {
        groupContainers = findByAttrs(document, CATEGORY_ID_ATTRS).filter(
          (el) => getResourceId(el, CATEGORY_ID_ATTRS) === String(categoryId)
        );
      }
      if (groupContainers.length === 0) groupContainers = [document];
      groupContainers.forEach((group) => {
        products.forEach((product) => setCustomerPriceForProduct(product, group));
      });
      return;
    }

    if (type === TYPE.COLLECTION) {
      const collection = payload.collection;
      const products = collection?.products || [];
      const collectionId =
        collection?.collection_id != null ? collection.collection_id : collection?.id;
      let groupContainers = [];
      if (collectionId != null) {
        groupContainers = findByAttrs(document, COLLECTION_ID_ATTRS).filter(
          (el) => getResourceId(el, COLLECTION_ID_ATTRS) === String(collectionId)
        );
      }
      if (groupContainers.length === 0) groupContainers = [document];
      groupContainers.forEach((group) => {
        products.forEach((product) => setCustomerPriceForProduct(product, group));
      });
      return;
    }

    if (type === TYPE.PRODUCT_LIST) {
      const products = payload.products || [];
      products.forEach((product) => {
        const pid = productIdOf(product);
        const elements = qsAll(
          document,
          `[data-zc-product-id="${pid}"], [data-zs-product-id="${pid}"]`
        );
        if (elements.length === 0) {
          setCustomerPriceForProduct(product, document);
          return;
        }
        const appliedHosts = new Set();
        elements.forEach((el) => {
          const host = resolvePriceHost(el);
          if (!host || appliedHosts.has(host)) return;
          appliedHosts.add(host);
          setCustomerPriceForProduct(product, document, host);
        });
      });
    }
  }

  async function fetchAndApply({ id, ids, type, container } = {}) {
    const json = await requestCustomerPrice({ id, ids, type });
    const statusCode = json?.status_code ?? json?.code ?? json?.status;
    const statusOk =
      statusCode == null ||
      Number(statusCode) === 0 ||
      statusCode === 'success' ||
      statusCode === 'SUCCESS';
    if (!statusOk) return;
    const payload =
      json.payload != null
        ? json.payload
        : json.data != null
          ? json.data
          : json;
    handleCustomerPricePayload(payload, Number(type), container);
  }

  function detectListPageContext() {
    const listHost = document.querySelector(
      '[data-zc-list-page-type][data-zc-category-id], [data-zc-list-page-type][data-zc-collection-id], [data-zc-list-page-type][data-zs-category-id], [data-zc-list-page-type][data-zs-collection-id]'
    );
    if (listHost) {
      const pageType = listHost.getAttribute('data-zc-list-page-type');
      if (pageType === 'collection') {
        const collectionId = getResourceId(listHost, COLLECTION_ID_ATTRS);
        if (collectionId) return { type: TYPE.COLLECTION, id: collectionId };
      }
      if (pageType === 'category') {
        const categoryId = getResourceId(listHost, CATEGORY_ID_ATTRS);
        if (categoryId) return { type: TYPE.CATEGORY, id: categoryId };
      }
    }

    if (!document.querySelector('[data-zc-theme-product-list]')) return null;

    const data = window.list_page_data;
    if (data && typeof data === 'object') {
      const id = data.id != null ? data.id : data.category_id || data.collection_id;
      if (id != null) {
        const path = window.location.pathname || '';
        if (path.includes('/collections/') || data.collection_id != null) {
          return { type: TYPE.COLLECTION, id };
        }
        if (path.includes('/categories/') || path.includes('/category/') || data.category_id != null) {
          return { type: TYPE.CATEGORY, id };
        }
        return path.includes('/collection')
          ? { type: TYPE.COLLECTION, id }
          : { type: TYPE.CATEGORY, id };
      }
    }
    return null;
  }

  function isPriceHost(el) {
    if (!(el instanceof Element)) return false;
    return Boolean(
      el.matches?.(
        '[data-zc-theme-product-card], [data-zc-product-detail-page], [data-zc-theme-quick-view]'
      )
    );
  }

  function resolvePriceHost(el) {
    if (!(el instanceof Element)) return null;
    if (isPriceHost(el)) return el;
    return (
      el.closest?.(
        '[data-zc-theme-product-card], [data-zc-product-detail-page], [data-zc-theme-quick-view]'
      ) || null
    );
  }

  /* Only collect ids from real price hosts (cards / PDP / quick view) — never from
   * wrappers like <recommended-products data-zc-theme-source-product-id>. */
  function collectProductIds(root) {
    const ids = [];
    const seen = Object.create(null);
    const scope = root || document;
    const hosts = [];

    if (scope instanceof Element && isPriceHost(scope)) {
      hosts.push(scope);
    }
    qsAll(
      scope,
      '[data-zc-theme-product-card], [data-zc-product-detail-page], [data-zc-theme-quick-view]'
    ).forEach((el) => hosts.push(el));

    hosts.forEach((el) => {
      const id = getResourceId(el, PRODUCT_ID_ATTRS);
      if (!id || seen[id]) return;
      seen[id] = true;
      ids.push(id);
    });
    return ids;
  }

  async function applyProductListIds(ids) {
    if (!ids || ids.length === 0) return;
    for (let i = 0; i < ids.length; i += CHUNK_SIZE) {
      const chunk = ids.slice(i, i + CHUNK_SIZE);
      await fetchAndApply({
        ids: chunk.join(','),
        type: TYPE.PRODUCT_LIST
      });
    }
  }

  async function refreshCustomerPrices(options = {}) {
    const root = options.root || document;
    const productId = options.productId;
    const forceProductList = Boolean(options.productListOnly);
    const pendingRoot =
      options.container instanceof Element ? options.container : root;

    activePendingRoot = pendingRoot;

    /* Returning pricebook CX: keep/show skeleton while we confirm + fetch */
    if (pricebookActive === true || wasPricebookActive()) {
      setPricePending(pendingRoot, true);
    }

    const active = await ensureCustomerPricebook();
    rememberPricebook(active);
    if (!active) {
      setPricePending(pendingRoot, false);
      document.documentElement.removeAttribute(GLOBAL_PENDING_ATTR);
      activePendingRoot = null;
      return false;
    }

    setPricePending(pendingRoot, true);

    try {
      if (productId) {
        await fetchAndApply({
          id: productId,
          type: TYPE.PRODUCT,
          container: options.container || null
        });
        return true;
      }

      let listingOrPdpCovered = false;

      if (!forceProductList) {
        const pdp =
          root.querySelector?.('[data-zc-product-detail-page]') ||
          (root.matches?.('[data-zc-product-detail-page]') ? root : null);
        const productDataId = getPdpProductId();
        if (pdp && productDataId && root === document) {
          await fetchAndApply({
            id: productDataId,
            type: TYPE.PRODUCT,
            container: pdp
          });
          listingOrPdpCovered = true;
        }

        const listCtx = detectListPageContext();
        if (listCtx && root === document) {
          await fetchAndApply({ id: listCtx.id, type: listCtx.type });
          listingOrPdpCovered = true;
        }

        /* Homepage / section widgets: collection or category scoped price fetches */
        if (root === document && !listCtx) {
          const collectionNodes = findByAttrs(root, COLLECTION_ID_ATTRS);
          for (const node of collectionNodes) {
            const id = getResourceId(node, COLLECTION_ID_ATTRS);
            if (id) await fetchAndApply({ id, type: TYPE.COLLECTION });
          }
          const categoryNodes = findByAttrs(root, CATEGORY_ID_ATTRS);
          for (const node of categoryNodes) {
            const id = getResourceId(node, CATEGORY_ID_ATTRS);
            if (id) await fetchAndApply({ id, type: TYPE.CATEGORY });
          }
        } else if (root !== document) {
          const collectionNodes = findByAttrs(root, COLLECTION_ID_ATTRS);
          for (const node of collectionNodes) {
            const id = getResourceId(node, COLLECTION_ID_ATTRS);
            if (id) await fetchAndApply({ id, type: TYPE.COLLECTION });
          }
          const categoryNodes = findByAttrs(root, CATEGORY_ID_ATTRS);
          for (const node of categoryNodes) {
            const id = getResourceId(node, CATEGORY_ID_ATTRS);
            if (id) await fetchAndApply({ id, type: TYPE.CATEGORY });
          }
        }
      }

      const ids = collectProductIds(root);
      if (ids.length === 0) {
        /* no card-level ids */
      } else if (forceProductList || root !== document) {
        await applyProductListIds(ids);
      } else if (!listingOrPdpCovered) {
        await applyProductListIds(ids);
      } else if (document.querySelector('[data-zc-product-detail-page]')) {
        /* SSR recommended cards on PDP — fetch-injected cards refresh from recommended-products-426185701488067.js */
        const recoSection = document.querySelector(
          '[data-zc-theme-recommended-products-section]'
        );
        const recoRoot =
          recoSection?.querySelector?.(
            '[data-zc-theme-recommended-products-carousel]'
          ) || recoSection;
        const recoIds = recoRoot ? collectProductIds(recoRoot) : [];
        if (recoIds.length) await applyProductListIds(recoIds);
      }

      if (typeof window.zcDispatchStorefrontEvent === 'function') {
        window.zcDispatchStorefrontEvent('zc-customer-price-after-load', {
          productCount: ids.length
        });
      } else {
        document.dispatchEvent(
          new CustomEvent('zc-customer-price-after-load', {
            bubbles: true,
            detail: { productCount: ids.length }
          })
        );
      }
      return true;
    } catch (err) {
      console.error('Customer price list refresh failed:', err);
      return false;
    } finally {
      setPricePending(pendingRoot, false);
      if (activePendingRoot === pendingRoot) activePendingRoot = null;
    }
  }

  function initCustomerPriceList() {
    if (initPromise) return initPromise;
    initPromise = refreshCustomerPrices().finally(() => {
      /* keep initPromise so ensureCustomerPricebook cache is reused */
    });
    return initPromise;
  }

  window.zcCustomerPriceList = {
    init: initCustomerPriceList,
    refresh: refreshCustomerPrices,
    getPriceBookData: () => ({ ...priceBookData }),
    TYPE
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initCustomerPriceList();
    });
  } else {
    initCustomerPriceList();
  }
})();
