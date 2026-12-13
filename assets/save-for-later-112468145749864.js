import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class SaveForLater extends HTMLElement {

	    constructor() {
	        super();
	        this.overlay = document.querySelector('[data-zc-theme-page-loader]');
	        this.cartPageSelector = '[data-zc-cart-page]';
	        this.handleClick = this.handleClick.bind(this);
	    }

	    connectedCallback() {
	        document.addEventListener("click", this.handleClick);
	    }

	    disconnectedCallback() {
	        document.removeEventListener("click", this.handleClick);
	    }

	    handleClick(event) {
	        const saveBtn = event.target.closest("[data-zc-cart-save-later]");
	        if (saveBtn) {
	            event.preventDefault();
	            this.saveItem(saveBtn.dataset.zcLineItemId);
	            return;
	        }

	        const removeBtn = event.target.closest("[data-zc-cart-btn-remove]");
	        if (removeBtn) {
	            event.preventDefault();
	            this.removeItem(removeBtn.dataset.zcLineItemId);
	            return;
	        }

	        const moveBtn = event.target.closest("[data-zc-cart-move-to-cart]");
	        if (moveBtn) {
	            event.preventDefault();
	            this.moveToCart(moveBtn.dataset.zcVariantId, moveBtn.dataset.zcLineItemId);
	            return;
	        }
	    }

	    async updateCartPage(json) {
	        const parser = new DOMParser();
	        const cartPage = parser.parseFromString(
	            json.sectionJson['cart-page'],
	            "text/html"
	        );
	        const cartPageContent = cartPage.querySelector('[data-zc-cart-page]');
	        const currentCartPage = document.querySelector('[data-zc-cart-page]');

	        if (cartPageContent && currentCartPage) {
	            currentCartPage.innerHTML = cartPageContent.innerHTML;
	        }

	        await window.refreshCartCount?.();
	    }

	    async saveItem(lineItemId) {
	        this.setLoading();

	        try {
	            const response = await zcAdapter.fetch(`/cart/saveforlater?line_item_id=${lineItemId}&sections=cart-page`, {
	                method: "POST"
	            });

	            const json = await response.json();

	            if (!response.ok || json.code !== 0) {
	                this.displayMessage(json.code, json.message);
	                if (typeof window.zcDispatchStorefrontEvent === 'function') {
	                    window.zcDispatchStorefrontEvent('zc-save-for-later-error', {
	                        lineItemId: lineItemId,
	                        code: json != null ? json.code : null,
	                        source: 'save-for-later',
	                        action: 'save',
	                    });
	                }
	                return;
	            }

	            await this.updateCartPage(json);
	            this.displayMessage(json.code, json.message);
	            if (typeof window.zcDispatchStorefrontEvent === 'function') {
	                window.zcDispatchStorefrontEvent('zc-save-for-later-success', {
	                    lineItemId: lineItemId,
	                    code: json.code,
	                    source: 'save-for-later',
	                    action: 'save',
	                });
	            }

	        } catch (err) {
	            if (typeof window.zcDispatchStorefrontEvent === 'function') {
	                window.zcDispatchStorefrontEvent('zc-save-for-later-error', {
	                    lineItemId: lineItemId,
	                    source: 'save-for-later',
	                    action: 'save',
	                });
	            }
	            document.querySelector('status-message')?.showError('Failed to save item for later. Please try again.');
	        } finally {
	            this.removeLoading();
	        }
	    }

	    async removeItem(lineItemId) {
	        this.setLoading();
	        this.isLoading = true;

	        try {
	            const response = await zcAdapter.fetch(`/cart/saveforlater?line_item_id=${lineItemId}&sections=cart-page`, { 
	                method: "DELETE"
	            });

	            const json = await response.json();

	            if (!response.ok || json.code !== 0) {
	                this.displayMessage(json.code, json.message);
	                if (typeof window.zcDispatchStorefrontEvent === 'function') {
	                    window.zcDispatchStorefrontEvent('zc-save-for-later-error', {
	                        lineItemId: lineItemId,
	                        code: json != null ? json.code : null,
	                        source: 'save-for-later',
	                        action: 'remove',
	                    });
	                }
	                return;
	            }

	            await this.updateCartPage(json);
	            this.displayMessage(json.code, json.message);
	            if (typeof window.zcDispatchStorefrontEvent === 'function') {
	                window.zcDispatchStorefrontEvent('zc-save-for-later-success', {
	                    lineItemId: lineItemId,
	                    code: json.code,
	                    source: 'save-for-later',
	                    action: 'remove',
	                });
	            }

	        } catch (err) {
	            if (typeof window.zcDispatchStorefrontEvent === 'function') {
	                window.zcDispatchStorefrontEvent('zc-save-for-later-error', {
	                    lineItemId: lineItemId,
	                    source: 'save-for-later',
	                    action: 'remove',
	                });
	            }
	            document.querySelector('status-message')?.showError('Failed to remove item. Please try again.');
	        } finally {
	            this.removeLoading();
	        }
	    }

	    async moveToCart(productVariantId, lineItemId) {
	        this.setLoading();
	        this.isLoading = true;

	        try {
	            const response = await zcAdapter.fetch(`/movetocart?line_item_id=${lineItemId}&variant_id=${productVariantId}&sections=cart-page`, { 
	                method: "POST"
	            });

	            const json = await response.json();

	            if (!response.ok || json.code !== 0) {
	                this.displayMessage(json.code, json.message);
	                return;
	            }

	            await this.updateCartPage(json);
	            this.displayMessage(json.code, json.message)

	        } catch (err) {
	            document.querySelector('status-message')?.showError('Failed to move item to cart. Please try again.');
	        } finally {
	            this.removeLoading();
	        }
	    }

	    displayMessage(statusCode, message) {
	        window.scrollTo({ top: 0, behavior: 'smooth' });

	        const messageElement = document.querySelector('status-message');
	        messageElement.classList.add('z-index-5');

	        if (statusCode === 0) {
	            messageElement.showSuccess(message);
	        } else {
	            messageElement.showError(message);
	        }
	    }

	    setLoading() {
	        this.overlay.classList.remove('hidden');
	    }

	    removeLoading() {
	        this.overlay.classList.add('hidden');
	    }
	}
	if (!customElements.get('save-for-later')) {
	  customElements.define('save-for-later', SaveForLater);
	}
})();
