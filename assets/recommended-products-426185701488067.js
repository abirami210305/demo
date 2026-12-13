import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class RecommendedProducts extends HTMLElement {
	  connectedCallback() {
	    if (this.dataset.zcFetched === 'true') {
	      return;
	    }
	    if (this.closest('recommended-products[data-zc-fetched="true"]') && this.closest('recommended-products[data-zc-fetched="true"]') !== this) {
	      return;
	    }

	    this.dataset.zcFetched = 'true';

	    this.productId = this.resolveProductId();
	    if (!this.productId) {
	      return;
	    }
	    this.refreshCustomerPrices();
	    this.fetchRecommendedProducts();
	  }

	  resolveProductId() {
	    const fromAttr =
	      this.dataset.zcThemeSourceProductId || this.dataset.zcProductId;
	    if (fromAttr) {
	      return fromAttr;
	    }

	    if (window.product_data && window.product_data.id) {
	      return window.product_data.id;
	    }

	    const match = window.location.pathname.match(/\/products\/([^/?#]+)/);
	    return match ? match[1] : null;
	  }

	  getPriceRefreshRoot() {
	    return (
	      this.querySelector('[data-zc-theme-recommended-products-carousel]') ||
	      this.closest('[data-zc-theme-recommended-products-section]') ||
	      this
	    );
	  }

	  hasProductCards() {
	    return Boolean(
	      this.querySelector('[data-zc-theme-product-card], .product-card, article')
	    );
	  }

	  async waitForCustomerPriceList(maxAttempts = 40, intervalMs = 50) {
	    if (window.zcCustomerPriceList?.refresh) return true;
	    for (let i = 0; i < maxAttempts; i++) {
	      await new Promise((resolve) => setTimeout(resolve, intervalMs));
	      if (window.zcCustomerPriceList?.refresh) return true;
	    }
	    return false;
	  }

	  async refreshCustomerPrices() {
	    if (!this.hasProductCards()) return false;
	    const ready = await this.waitForCustomerPriceList();
	    if (!ready) return false;
	    return window.zcCustomerPriceList.refresh({
	      root: this.getPriceRefreshRoot(),
	      productListOnly: true,
	    });
	  }

	  async fetchRecommendedProducts() {
	    try {
	      const res = await zcAdapter.fetch(`/products/${this.productId}/recommendations?sections=recommended-products`);
	      if (!res.ok) {
	        throw new Error(`Recommendations API error! Status: ${res.status}`);
	      }

	      const data = await res.json();
	      const hasRecommendations = data.recommendations && data.recommendations.length > 0;
	      let html = data.sections && data.sections['recommended-products'];

	      if (!html || !hasRecommendations) {
	        if (this.hasProductCards()) {
	          await this.refreshCustomerPrices();
	        }
	        if (typeof window.zcDispatchStorefrontEvent === 'function') {
	          window.zcDispatchStorefrontEvent('zc-recommended-products-success', {
	            productId: this.productId,
	            productCount: this.querySelectorAll(
	              '[data-zc-theme-product-card], .product-card, article'
	            ).length,
	            empty: !this.hasProductCards(),
	          });
	        }
	        return;
	      }

	      // If the response HTML still contains a <recommended-products> wrapper, unwrap it
	      // to avoid creating a nested instance that re-triggers connectedCallback.
	      const temp = document.createElement('div');
	      temp.innerHTML = html;
	      const innerWrapper = temp.querySelector('recommended-products');
	      if (innerWrapper) {
	        html = innerWrapper.innerHTML;
	      }

	      this.innerHTML = html;
	      this.classList.remove('hidden');
	      await this.refreshCustomerPrices();
	      if (typeof window.zcDispatchStorefrontEvent === 'function') {
	        window.zcDispatchStorefrontEvent('zc-recommended-products-success', {
	          productId: this.productId,
	          productCount: this.querySelectorAll('[data-zc-theme-product-card]').length,
	          empty: false,
	        });
	      }
	    } catch (error) {
	      if (this.hasProductCards()) {
	        await this.refreshCustomerPrices();
	      }
	      if (typeof window.zcDispatchStorefrontEvent === 'function') {
	        window.zcDispatchStorefrontEvent('zc-recommended-products-error', {
	          productId: this.productId,
	        });
	      }
	      document.querySelector('status-message')?.showError('Failed to load recommended products');
	    }
	  }
	}
	if (!customElements.get('recommended-products')) {
	  customElements.define('recommended-products', RecommendedProducts);
	}
})();
