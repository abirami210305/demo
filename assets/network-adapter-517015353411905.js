'use strict';

const STOREFRONT_ORIGIN_KEY = '_zcStorefrontDomain';

function getStorefrontBaseOrigin() {
  const w = globalThis;
  const fromEditor = w[STOREFRONT_ORIGIN_KEY];
  if (typeof fromEditor === 'string' && fromEditor.length > 0) {
    return new URL(fromEditor).origin;
  }
  return '';
}

function resolveUrl(resource) {
  if (resource == null || typeof resource !== 'string') {
    return resource;
  }
  const trimmed = resource.trim();
  if (/^(https?:)?\/\//i.test(trimmed) || trimmed.startsWith('blob:') || trimmed.startsWith('data:')) {
    return trimmed;
  }
  const baseOrigin = getStorefrontBaseOrigin();
  if (trimmed.charAt(0) === '/') {
    return baseOrigin + trimmed;
  }
  return resource;
}

function buildStorefrontSecurityHeaders() {
  const row = document.cookie.split('; ').find((r) => r.startsWith('zoscscook='));
  const val = row ? row.split('=').slice(1).join('=') : null;
  return val ? { 'x-zcsrf-token': 'zoscsparam=' + val } : {};
}

function fetch(resource, init) {
  init = init ? Object.assign({}, init) : {};
  const method = String(init.method || 'GET').toUpperCase();
  init.method = method;
  if (!init.credentials) {
    init.credentials = getStorefrontBaseOrigin() ? 'include' : 'same-origin';
  }
  if (method !== 'GET') {
    init.headers = Object.assign({}, buildStorefrontSecurityHeaders(), init.headers || {});
  }
  return globalThis.fetch(resolveUrl(resource), init);
}

export const zcAdapter = {
  fetch,

  getPortalUser() {
    return fetch('/portal/user');
  },
  getPortalUserProfile() {
    return fetch('/portal/user/profile');
  },
  getCustomerPrice({ id, ids, type } = {}) {
    const params = new URLSearchParams();
    if (id != null && id !== '') {
      params.set('id', String(id));
    }
    if (ids != null && ids !== '') {
      params.set('ids', String(ids));
    }
    if (type != null && type !== '') {
      params.set('type', String(type));
    }
    const query = params.toString();
    return fetch('/storefront/api/v1/getCustomData/customerPrice' + (query ? '?' + query : ''));
  },
  getStorefrontCart() {
    return fetch('/storefront/api/v1/cart');
  },
  getStorefrontQuote() {
    return fetch('/storefront/api/v1/quote');
  },
  getCurrencies() {
    return fetch('/storefront/api/v1/currencies');
  },
  updateCurrency(currencyCode) {
    return fetch('/updatecurrency?currency_code=' + encodeURIComponent(currencyCode), {
      method: 'PUT'
    });
  },

  getWishlistsMarkup() {
    return fetch('/wishlists');
  },
  getWishlistEnabledForVariants(variantIdsString) {
    return fetch('/wishlists/wishlist-enabled?variant_ids=' + encodeURIComponent(variantIdsString));
  },
  postWishlistVariants(formData) {
    return fetch('/wishlists/variants', { method: 'POST', body: formData });
  },
  deleteWishlistVariantsByQuery(variantId) {
    return fetch('/wishlists/variants?variant_ids=' + encodeURIComponent(variantId), {
      method: 'DELETE'
    });
  },

  postAddToQuote(formData) {
    return fetch('/addtoquote', { method: 'POST', body: formData });
  },
  updateQuoteChange(formData) {
    return fetch('/quote/change', { method: 'PUT', body: formData });
  },
  deleteQuoteChange(variantId, sections = 'quote-page') {
    const params = new URLSearchParams({ variant_id: String(variantId) });
    if (sections) params.set('sections', sections);
    return fetch('/quote/change?' + params.toString(), { method: 'DELETE' });
  },

  postSaveForLater(lineItemId, sections = 'cart-page') {
    const formData = new FormData();
    formData.append('line_item_id', String(lineItemId));
    if (sections) formData.append('sections', sections);
    return fetch('/saveforlater', { method: 'POST', body: formData });
  },
  deleteSaveForLater(lineItemId, sections = 'cart-page') {
    const params = new URLSearchParams({ line_item_id: String(lineItemId) });
    if (sections) params.set('sections', sections);
    return fetch('/saveforlater?' + params.toString(), { method: 'DELETE' });
  },
  postMoveToCart(lineItemId, sections = 'cart-page') {
    const formData = new FormData();
    formData.append('line_item_id', String(lineItemId));
    if (sections) formData.append('sections', sections);
    return fetch('/movetocart', { method: 'POST', body: formData });
  }
};

if (typeof window !== 'undefined') {
  window.zcAdapter = zcAdapter;
}

