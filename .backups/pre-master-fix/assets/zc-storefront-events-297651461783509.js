/**
 * ZCommerce storefront integration events (document-level CustomEvent, bubbles).
 * Only the allowlisted `zc-*` names below may be dispatched.
 * Listen: document.addEventListener('zc-cart-add-success', (e) => { ... e.detail })
 */
(function () {
  var ZC_STOREFRONT_EVENT_NAMES = [
    'zc-product-listing-load-success',
    'zc-product-listing-load-error',
    'zc-product-attribute-select',
    'zc-cart-add-error',
    'zc-cart-add-success',
    'zc-cart-remove-error',
    'zc-cart-remove-success',
    'zc-cart-update-error',
    'zc-cart-update-success',
    'zc-quote-add-error',
    'zc-quote-add-success',
    'zc-quote-remove-error',
    'zc-quote-remove-success',
    'zc-quote-update-error',
    'zc-quote-update-success',
    'zc-recommended-products-error',
    'zc-recommended-products-success',
    'zc-search-predictive-results-error',
    'zc-search-predictive-results-success',
    'zc-wishlist-product-add-success',
    'zc-wishlist-product-add-error',
    'zc-wishlist-product-remove-success',
    'zc-wishlist-product-remove-error',
    'zc-product-reviews-load-error',
    'zc-product-reviews-load-success',
    'zc-product-review-add-success',
    'zc-product-review-add-error',
    'zc-product-review-edit-success',
    'zc-product-review-edit-error',
    'zc-save-for-later-error',
    'zc-save-for-later-success',
    'zc-customer-price-after-load'
  ];

  var allowed = {};
  for (var i = 0; i < ZC_STOREFRONT_EVENT_NAMES.length; i++) {
    allowed[ZC_STOREFRONT_EVENT_NAMES[i]] = true;
  }

  window.zcDispatchStorefrontEvent = function zcDispatchStorefrontEvent(eventName, detail) {
    if (!eventName || typeof eventName !== 'string' || eventName.indexOf('zc-') !== 0) {
      return;
    }
    if (!allowed[eventName]) {
      return;
    }
    try {
      document.dispatchEvent(
        new CustomEvent(eventName, {
          bubbles: true,
          detail: detail != null && typeof detail === 'object' ? detail : {}
        })
      );
    } catch (_e) {
      /* ignore */
    }
  };

  window.zcStorefrontEventNames = ZC_STOREFRONT_EVENT_NAMES.slice();

  window.zcDispatchProductListingLoad = function zcDispatchProductListingLoad(success, detail) {
    window.zcDispatchStorefrontEvent(
      success ? 'zc-product-listing-load-success' : 'zc-product-listing-load-error',
      detail != null && typeof detail === 'object' ? detail : {}
    );
  };

  window.zcCountProductListingCards = function zcCountProductListingCards(container) {
    if (!container) {
      return 0;
    }
    return container.querySelectorAll('[data-zc-theme-product-card]').length;
  };

  document.addEventListener('DOMContentLoaded', function () {
    var grid = document.querySelector('[data-zc-theme-product-list]');
    if (!grid || typeof window.zcDispatchProductListingLoad !== 'function') {
      return;
    }

    var path = window.location.pathname || '';
    var isListingPage =
      document.querySelector('product-filter') ||
      document.querySelector('search-list') ||
      /\/collections\//.test(path) ||
      /\/categories\//.test(path) ||
      /\/search/.test(path);

    if (!isListingPage) {
      return;
    }

    window.zcDispatchProductListingLoad(true, {
      url: window.location.href,
      gridId: 'productList',
      productCount: window.zcCountProductListingCards(grid),
      source: 'page-load'
    });
  });
})();
