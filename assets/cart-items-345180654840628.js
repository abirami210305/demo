import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class CartItems extends HTMLElement {
	    constructor() {
	        super();
	        this.overlay = this.querySelector('[data-zc-theme-page-loader]') || document.querySelector('[data-zc-theme-page-loader]');
	        this.removeCartBtn = this.querySelectorAll('[data-zc-cart-remove-items]');
	        this.cartDeleteIcons = this.querySelectorAll('[data-zc-cart-icon-delete]');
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
	                this.removeCartItem(event.currentTarget);
	            });
	        });

	        this.cartDeleteIcons.forEach(icon => {
	            icon.addEventListener('click', event => {
	                const target = event.currentTarget;
	                this.removeCartItem(target);
	            });
	        });

	        this.querySelectorAll('[data-zc-cart-update-btn]').forEach(btn => {
	            btn.addEventListener('click', () => {
	                if (this._isUpdating) return;
	                const row = btn.closest('[data-zc-cart-item]');
	                const counter = row?.querySelector('quantity-counter');
	                const input = counter?.querySelector('[data-zc-product-quantity]');
	                const variantId = counter?.dataset?.zcQuantityVariantId;
	                if (!counter || !input || !variantId) return;
	                const prev = Number.isFinite(Number(counter.previousValue))
	                    ? Number(counter.previousValue)
	                    : (parseInt(counter.getAttribute('data-zc-previous-quantity') || input.value, 10) || 1);
	                let next = parseInt(input.value, 10);
	                if (isNaN(next) || next < 1) {
	                    next = 1;
	                    input.value = 1;
	                }
	                const delta = next - prev;
	                if (delta !== 0) {
	                    counter.previousValue = next;
	                    counter.setAttribute('data-zc-previous-quantity', String(next));
	                    this.updateQuantity(delta, variantId);
	                }
	            });
	        });

	        const updateAllBtn = this.querySelector('[data-zc-cart-update-all]');
	        if (updateAllBtn) {
	            updateAllBtn.addEventListener('click', async () => {
	                if (this._isUpdating) return;
	                const counters = Array.from(this.querySelectorAll('quantity-counter'));
	                let updatedAny = false;
	                for (const counter of counters) {
	                    const input = counter.querySelector('[data-zc-product-quantity]');
	                    const variantId = counter.dataset?.zcQuantityVariantId;
	                    if (!input || !variantId) continue;
	                    const prev = Number.isFinite(Number(counter.previousValue))
	                        ? Number(counter.previousValue)
	                        : (parseInt(counter.getAttribute('data-zc-previous-quantity') || input.value, 10) || 1);
	                    let next = parseInt(input.value, 10);
	                    if (isNaN(next) || next < 1) {
	                        next = 1;
	                        input.value = 1;
	                    }
	                    const delta = next - prev;
	                    if (delta !== 0) {
	                        updatedAny = true;
	                        counter.previousValue = next;
	                        counter.setAttribute('data-zc-previous-quantity', String(next));
	                        await this.updateQuantity(delta, variantId);
	                    }
	                }
	                if (!updatedAny) {
	                    await window.refreshCartCount?.();
	                    this.displayMessage(0, 'Cart is up to date.');
	                }
	            });
	        }
	    }

	    async updateQuantity(quantity, variantID) {
	        this._isUpdating = true;
	        this.setLoading();
	        try {
	            let formData = new FormData();
	            formData.append('variant_id', variantID);
	            formData.append('quantity', quantity);
	            formData.append('sections', 'cart-page');
	            const response = await zcAdapter.fetch('/cart/change', {
	                method: 'PUT',
	                body: formData
	            });
	            const json = await response.json().catch(() => ({}));
	            if (json?.sections?.['cart-page']) {
	                const parser = new DOMParser();
	                const cartPage = parser.parseFromString(json.sections['cart-page'], "text/html");
	                const cartPageContent = cartPage.querySelector('[data-zc-cart-page]');
	                const cartPageEl = document.querySelector('[data-zc-cart-page]');
	                if (cartPageEl && cartPageContent) {
	                    cartPageEl.innerHTML = cartPageContent.innerHTML;
	                } else if (cartPageEl) {
	                    cartPageEl.innerHTML = json.sections['cart-page'];
	                }
	            } else if (response.ok && json.code === 0) {
	                window.location.reload();
	                return;
	            }
	            await window.refreshCartCount?.();
	            if (!response.ok || json.code !== 0) {
	                this.displayMessage(json.code ?? -1, json.message || response.statusText);
	                if (typeof window.zcDispatchStorefrontEvent === 'function') {
	                    window.zcDispatchStorefrontEvent('zc-cart-update-error', {
	                        changeType: 'quantity-update',
	                        code: json.code ?? null,
	                        variantId: variantID,
	                        quantity: quantity,
	                        source: 'cart-items',
	                    });
	                }
	                return;
	            }
	            this.displayMessage(json.code, json.message);
	            if (typeof window.zcDispatchStorefrontEvent === 'function') {
	                window.zcDispatchStorefrontEvent('zc-cart-update-success', {
	                    changeType: 'quantity-update',
	                    code: json.code,
	                    variantId: variantID,
	                    quantity: quantity,
	                    source: 'cart-items',
	                });
	            }
	        } catch (err) {
	            console.error('cart-items update-quantity:', err);
	            if (typeof window.zcDispatchStorefrontEvent === 'function') {
	                window.zcDispatchStorefrontEvent('zc-cart-update-error', {
	                    changeType: 'quantity-update',
	                    variantId: variantID,
	                    quantity: quantity,
	                    source: 'cart-items',
	                });
	            }
	        } finally {
	            this._isUpdating = false;
	            this.removeLoading();
	        }
	    }

	    displayMessage(statusCode, message) {
	        window.scrollTo({ top: 0, behavior: 'smooth' });

	        const messageElement = document.querySelector('status-message');
	        if (!messageElement) return;
	        messageElement.classList.add('z-index-5');

	        if (statusCode === 0) {
	            messageElement.showSuccess(message);
	        } else {
	            messageElement.showError(message);
	        }
	    }

	    async removeCartItem(target) {
	        const variantID = target?.dataset?.zcRemoveVariantId;
	        if (!variantID) {
	            return;
	        }
	        try {
	            if (typeof window.pushRemoveFromCartToAnalytics === 'function') {
	                const rowProductId = target?.dataset?.zcRemoveProductId || target?.closest('[data-zc-cart-item]')?.dataset?.zcProductId;
	                if (rowProductId) {
	                    window.pushRemoveFromCartToAnalytics(variantID, undefined, rowProductId);
	                }
	            }
	        } catch(error) {
	            console.warn('Cart remove analytics skipped:', error);
	        }
	        
	        this.setLoading();
	        try {
	            let url = '/cart/change' + '?' + new URLSearchParams({
	                variant_id: variantID,
	                sections: 'cart-page'
	            });
	            const response = await zcAdapter.fetch(url, { method: 'DELETE' });
	            const json = await response.json().catch(() => ({}));
	            if (json?.sections?.['cart-page']) {
	                const parser = new DOMParser();
	                const cartPage = parser.parseFromString(json.sections['cart-page'], "text/html");
	                const cartPageContent = cartPage.querySelector('[data-zc-cart-page]');
	                const cartPageEl = document.querySelector('[data-zc-cart-page]');
	                if (cartPageEl && cartPageContent) {
	                    cartPageEl.innerHTML = cartPageContent.innerHTML;
	                } else if (cartPageEl) {
	                    cartPageEl.innerHTML = json.sections['cart-page'];
	                }
	            } else if (response.ok && json.code === 0) {
	                window.location.reload();
	                return;
	            }
	            await window.refreshCartCount?.();
	            if (!response.ok || json.code !== 0) {
	                this.displayMessage(json.code ?? -1, json.message || response.statusText);
	                if (typeof window.zcDispatchStorefrontEvent === 'function') {
	                    window.zcDispatchStorefrontEvent('zc-cart-remove-error', {
	                        changeType: 'remove-line',
	                        code: json.code ?? null,
	                        variantId: variantID,
	                        source: 'cart-items',
	                    });
	                }
	                return;
	            }
	            this.displayMessage(json.code, json.message);
	            if (typeof window.zcDispatchStorefrontEvent === 'function') {
	                window.zcDispatchStorefrontEvent('zc-cart-remove-success', {
	                    changeType: 'remove-line',
	                    code: json.code,
	                    variantId: variantID,
	                    source: 'cart-items',
	                });
	            }
	        } catch (err) {
	            console.error('cart-items remove:', err);
	            if (typeof window.zcDispatchStorefrontEvent === 'function') {
	                window.zcDispatchStorefrontEvent('zc-cart-remove-error', {
	                    changeType: 'remove-line',
	                    variantId: variantID,
	                    source: 'cart-items',
	                });
	            }
	        } finally {
	            this.removeLoading();
	        }
	    }

	    setLoading() {
	        this.overlay?.classList.remove('hidden');
	    }

	    removeLoading() {
	        this.overlay?.classList.add('hidden');
	    }
	}
	if (!customElements.get('cart-items')) {
	  customElements.define('cart-items', CartItems);
	}
})();
