import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class ProductWishlist extends HTMLElement {
	  constructor() {
	    super();
	    this.isProcessing = false;
	  }

	  async isPortalUserSignedIn() {
	    const response = await zcAdapter.getPortalUser();
	    if (!response.ok) return false;
	    const data = await response.json();
	    const currentUser = data?.current_user;
	    return !!(currentUser && Object.keys(currentUser).length > 0);
	  }

	  async connectedCallback() {
	    const variantElements = this.querySelectorAll("[data-zc-variant-id]");
	    const variantIds = Array.from(variantElements)
	      .map(el => el.getAttribute("data-zc-variant-id").trim())
	      .filter(Boolean);

	    const variantIdsString = variantIds.join(",");

	    if (variantIdsString.length > 0 && await this.isPortalUserSignedIn()) {
	      zcAdapter.getWishlistEnabledForVariants(variantIdsString)
	        .then(res => {
	          if (!res.ok) throw new Error("Error");
	          return res.json();
	        })
	        .then(data => {
	          if (!data?.variants) return;

	          const wishlistMap = data.variants;

	          variantElements.forEach(el => {
	            const variantId = el.getAttribute("data-zc-variant-id").trim();
	            const wishlistBtn = el.querySelector("button");

	            if (!wishlistBtn) return;

	            const isWishlisted = wishlistMap[variantId] === true;

	            wishlistBtn.classList.toggle("wishlist-added", isWishlisted);
	            wishlistBtn.classList.toggle("wishlist-removed", !isWishlisted);
	            wishlistBtn.setAttribute(
	              "aria-pressed",
	              isWishlisted ? "true" : "false"
	            );
	          });
	        })
	        .catch(() => {});
	    }

	    variantElements.forEach(el => {
	      if (el.querySelector("[data-zc-variant-id]")) return;

	      const wishlistBtn = el.querySelector("button");
	      const variantId = el.getAttribute("data-zc-variant-id");

	      if (!wishlistBtn || !variantId) return;

	      wishlistBtn.addEventListener("click", evt =>
	        this.toggleWishlist(evt.currentTarget, variantId)
	      );
	    });
	  }

	  async toggleWishlist(clickedBtn, variantId) {
	    if (this.isProcessing) return;
	    this.isProcessing = true;

	    if (!(await this.isPortalUserSignedIn())) {
	      this.isProcessing = false;
	      return;
	    }

	    const alreadyAdded = clickedBtn.classList.contains("wishlist-added");

	    if (alreadyAdded) {
	      await this.removeFromWishlist(clickedBtn, variantId);
	    } else {
	      await this.addToWishlist(clickedBtn, variantId);
	    }

	    this.isProcessing = false;
	  }

	  async addToWishlist(clickedBtn, variantId) {
	    const formData = new FormData();
	    formData.append("variant_ids", variantId);

	    try {
	      const response = await zcAdapter.postWishlistVariants(formData);

	      if (!response.ok) {
	        if (typeof window.zcDispatchStorefrontEvent === 'function') {
	          window.zcDispatchStorefrontEvent('zc-wishlist-product-add-error', {
	            intent: 'add',
	            variantId: variantId,
	          });
	        }
	        document.querySelector('status-message')?.showError('Failed to add to wishlist.');
	        return;
	      }

	      const json = await response.json();

	      this.displayMessage(json.code, json.message);

	      clickedBtn.classList.add("wishlist-added");
	      clickedBtn.classList.remove("wishlist-removed");
	      clickedBtn.setAttribute("aria-pressed", "true");
	      if (typeof window.zcDispatchStorefrontEvent === 'function') {
	        if (json && json.code === 0) {
	          window.zcDispatchStorefrontEvent('zc-wishlist-product-add-success', {
	            variantId: variantId,
	            code: json.code,
	          });
	        } else {
	          window.zcDispatchStorefrontEvent('zc-wishlist-product-add-error', {
	            intent: 'add',
	            variantId: variantId,
	            code: json != null ? json.code : null,
	          });
	        }
	      }
	    } catch (error) {
	      if (typeof window.zcDispatchStorefrontEvent === 'function') {
	        window.zcDispatchStorefrontEvent('zc-wishlist-product-add-error', {
	          intent: 'add',
	          variantId: variantId,
	        });
	      }
	      document.querySelector('status-message')?.showError('Failed to add to wishlist. Please try again.');
	    }
	  }

	  async removeFromWishlist(clickedBtn, variantId) {
	    try {
	      const response = await zcAdapter.deleteWishlistVariantsByQuery(variantId);

	      if (!response.ok) {
	        if (typeof window.zcDispatchStorefrontEvent === 'function') {
	          window.zcDispatchStorefrontEvent('zc-wishlist-product-remove-error', {
	            intent: 'remove',
	            variantId: variantId,
	          });
	        }
	        document.querySelector('status-message')?.showError('Failed to remove from wishlist.');
	        return;
	      }

	      const json = await response.json();

	      this.displayMessage(json.code, json.message);

	      clickedBtn.classList.remove("wishlist-added");
	      clickedBtn.classList.add("wishlist-removed");
	      clickedBtn.setAttribute("aria-pressed", "false");
	      if (typeof window.zcDispatchStorefrontEvent === 'function') {
	        if (json && json.code === 0) {
	          window.zcDispatchStorefrontEvent('zc-wishlist-product-remove-success', {
	            variantId: variantId,
	            code: json.code,
	          });
	        } else {
	          window.zcDispatchStorefrontEvent('zc-wishlist-product-remove-error', {
	            intent: 'remove',
	            variantId: variantId,
	            code: json != null ? json.code : null,
	          });
	        }
	      }
	    } catch (error) {
	      if (typeof window.zcDispatchStorefrontEvent === 'function') {
	        window.zcDispatchStorefrontEvent('zc-wishlist-product-remove-error', {
	          intent: 'remove',
	          variantId: variantId,
	        });
	      }
	      document.querySelector('status-message')?.showError('Failed to remove from wishlist. Please try again.');
	    }
	  }

	  displayMessage(statusCode, message) {
	    const msg = document.querySelector("status-message");
	    msg.classList.add("z-index-5");

	    statusCode === 0 ? msg.showSuccess(message) : msg.showError(message);
	  }
	}
	if (!customElements.get('product-wishlist')) {
	  customElements.define('product-wishlist', ProductWishlist);
	}
})();
