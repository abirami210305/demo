import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class QuoteItems extends HTMLElement {
	    constructor() {
	        super();
	        this.overlay = this.querySelector('[data-zc-theme-page-loader]');
	        this.removeCartBtn = this.querySelectorAll('[data-zc-quote-remove-items]');
	        this.cartDeleteIcons = this.querySelectorAll('[data-zc-quote-icon-delete]');
	    }

	    connectedCallback() {
	        const quantityCounters = this.querySelectorAll('quantity-counter');
	        quantityCounters.forEach(counter => {
	            counter.addEventListener('click', event => {
	                event.stopPropagation();
	            });
	            counter.addEventListener('quantity-data', event => {
	                const { data, variantId } = event.detail;
	                this.updateQuantity(data, variantId); 
	            });
	        });

	        this.removeCartBtn.forEach(btn => {
	            btn.addEventListener('click', event => {
	                this.removeCartItem(event.target);
	            });
	        });

	        this.cartDeleteIcons.forEach(icon => {
	            icon.addEventListener('click', event => {
	                const target = event.currentTarget;
	                this.removeCartItem(target);
	            });
	        });
	        
	        this.setCheckoutLinkWithQid();

	    }

	    setCheckoutLinkWithQid() {
	        const zqid = this.getCookie("zqid");
	        if (!zqid) return;

	        const btn = document.querySelector('[data-zc-request-quote-btn]');
	        if (!btn) return;

	        // Append ?checkout_id=qid
	        const url = new URL(btn.href, window.location.origin);
	        url.searchParams.set("checkout_id", zqid);
	        btn.href = url.toString();
	    }

	    getCookie(name) {
	        const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
	        return match ? match[2] : null;
	    }

	    async updateQuantity(quantity, variantID) {
	        this.setLoading();
	        try {
	            let formData = new FormData();
	            formData.append('variant_id', variantID);
	            formData.append('quantity', quantity);
	            formData.append('sections', 'quote-page');
	            const response = await zcAdapter.fetch('/quote/change', {
	                method: 'PUT',
	                body: formData
	            });
	            if (response.ok) {
	                const json = await response.json();
	                const parser = new DOMParser();
	                const cartPage = parser.parseFromString(json.sections['quote-page'], "text/html");
	                const cartPageContent = cartPage.querySelector('[data-zc-quote-page]');
	                document.querySelector('[data-zc-quote-page]').innerHTML = cartPageContent.innerHTML;
	                await window.refreshQuoteCount?.();
	                this.displayMessage(json.code, json.message);
	                if (typeof window.zcDispatchStorefrontEvent === 'function') {
	                    window.zcDispatchStorefrontEvent(
	                        json.code === 0 ? 'zc-quote-update-success' : 'zc-quote-update-error',
	                        {
	                            changeType: 'quantity-update',
	                            code: json.code,
	                            variantId: variantID,
	                            quantity: quantity,
	                            source: 'quote-items',
	                        }
	                    );
	                }
	            } else {
	                throw new Error(response.statusText);
	            }

	        } catch (err) {
	            if (typeof window.zcDispatchStorefrontEvent === 'function') {
	                window.zcDispatchStorefrontEvent('zc-quote-update-error', {
	                    changeType: 'quantity-update',
	                    variantId: variantID,
	                    quantity: quantity,
	                    source: 'quote-items',
	                });
	            }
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

	    async removeCartItem(event) {
	        const variantID = event.dataset.zcRemoveVariantId;
	        try {
	            window.pushRemoveFromCartToAnalytics(variantID);
	        } catch(error) {
	            document.querySelector('status-message')?.showError('Cart analytics failed.');
	        }
	        
	        this.setLoading();
	        try {
	            let url = '/quote/change' + '?' + new URLSearchParams({
	                variant_id: variantID,
	                sections: 'quote-page'
	            });
	            const response = await zcAdapter.fetch(url, { method: 'DELETE' });
	            if (response.ok) {
	                const json = await response.json();
	                document.querySelector('[data-zc-quote-page]').innerHTML = json.sections['quote-page'];
	                await window.refreshQuoteCount?.();
	                this.displayMessage(json.code, json.message);
	                if (typeof window.zcDispatchStorefrontEvent === 'function') {
	                    window.zcDispatchStorefrontEvent(
	                        json.code === 0 ? 'zc-quote-remove-success' : 'zc-quote-remove-error',
	                        {
	                            changeType: 'remove-line',
	                            code: json.code,
	                            variantId: variantID,
	                            source: 'quote-items',
	                        }
	                    );
	                }
	            } else {
	                throw new Error(response.statusText);
	            }
	        } catch (err) {
	            if (typeof window.zcDispatchStorefrontEvent === 'function') {
	                window.zcDispatchStorefrontEvent('zc-quote-remove-error', {
	                    changeType: 'remove-line',
	                    variantId: variantID,
	                    source: 'quote-items',
	                });
	            }
	        } finally {
	            this.removeLoading();
	        }
	    }

	    setLoading() {
	        this.overlay.classList.remove('hidden');
	    }

	    removeLoading() {
	        this.overlay.classList.add('hidden');
	    }
	}
	if (!customElements.get('quote-items')) {
	  customElements.define('quote-items', QuoteItems);
	}
})();
