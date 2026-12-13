import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class CheckoutDispatch extends HTMLElement {
	    constructor() {
	        super();

	        this.addressListBillingCheckbox = document.querySelector('[data-zc-address-list-billing-checkbox]');
	        this.editShippingBilling = this.querySelector('[data-zc-edit-shipping-billing]');
	        this.editShipping = this.querySelector('[data-zc-edit-shipping]');
	        this.addressId = this.querySelector('[data-zc-selected-address-id]')?.getAttribute('data-zc-selected-address-id');
	        this.editBilling = this.querySelector('[data-zc-edit-billing]');
	        this.selectedBillingaddressId = this.querySelector('[data-zc-selected-billing-address-id]')?.getAttribute('data-zc-selected-billing-address-id');
	        this.isEmptyShippingMethods = this.querySelector('[data-zc-is-empty-shipping-methods]');
	        this.shippingMethodSubmit = this.querySelector('[data-zc-shipping-method-submit]');
	        this.shippingRadio = this.querySelectorAll('[data-zc-shipping-radio] span');

	        this.checkoutAddressTemplate = document.querySelector('[data-zc-checkout-address-template]');
	        this.checkoutShippingTemplate = document.querySelector('[data-zc-checkout-shipping-template]');
	        this.checkoutPaymentTemplate = document.querySelector('[data-zc-checkout-payment-template]');
	        this.checkoutCoupon = document.querySelector('checkout-coupon');

	        this.addressPage = document.querySelector('[data-zc-address-page]');
	        this.dispatchPage = document.querySelector('[data-zc-dispatch-page]');
	        this.reviewOrderPage = document.querySelector('[data-zc-review-order-page]');
	    }

	    connectedCallback() {
	        this.overlay = this.querySelector('[data-zc-theme-page-loader]') || document.querySelector('[data-zc-theme-page-loader]');
	        this.shippingform = this.querySelector('[data-zc-shipping-methods-form]');
	        this.shippingform.addEventListener('submit', this.handleShippingForm);
	        
	        this.shippingRadio.forEach(radios => {
	            radios.addEventListener('click', () => {
	                this.shippingRadio.forEach(otherRadio => {
	                    if (otherRadio !== radios) {
	                        otherRadio.classList.remove('before:scale-100');
	                        otherRadio.classList.add('before:scale-0');
	                        this.querySelector(`[data-zc-shipping-input="${otherRadio.getAttribute('value')}"]`).removeAttribute('checked');
	                    } else {
	                        this.querySelector(`[data-zc-shipping-input="${otherRadio.getAttribute('value')}"]`).setAttribute('checked', 'checked');
	                        if (!this.isEmptyShippingMethods.classList.contains('hidden')) {
	                            this.isEmptyShippingMethods.classList.add('hidden');         
	                        }
	                    }
	                });
	                radios.classList.add('before:scale-100');
	            });
	        })

	        this.loadAddressSection = async () => {
	            try {
	                this.setLoading();

	                const response = await zcAdapter.fetch('checkout', { method: 'GET' });

	                if (!response.ok) {
	                    document.querySelector('status-message')?.showError('Failed to reload checkout.');
	                    return false;
	                }

	                const htmlContent = await response.text();
	                const parser = new DOMParser();
	                const doc = parser.parseFromString(htmlContent, 'text/html');

	                window.checkout_data = JSON.parse(
	                    doc.querySelector('[data-zc-checkout-details-json]').textContent
	                );

	                const respAddress = doc.querySelector('[data-zc-checkout-address-template]');
	                const respCoupon = doc.querySelector('checkout-coupon');

	                if (!respAddress) {
	                    document.querySelector('status-message')?.showError('Failed to reload checkout.');
	                    return false;
	                }

	                this.checkoutAddressTemplate.innerHTML = respAddress.innerHTML;
	                this.checkoutCoupon.innerHTML = respCoupon?.innerHTML ?? "";

	                this.checkoutAddressTemplate.classList.remove('hidden');
	                this.checkoutShippingTemplate.classList.add('hidden');
	                this.checkoutPaymentTemplate.classList.add('hidden');

	                window.scrollTo({ top: 0, behavior: 'smooth' });

	                return true;

	            } catch (err) {
	                document.querySelector('status-message')?.showError('Failed to reload checkout.');
	                return false;
	            } finally {
	                this.removeLoading();
	            }
	        }


	        if (this.editShippingBilling) {
	            this.editShippingBilling.addEventListener('click', async () => {
	                const loaded = await this.loadAddressSection();
	                if (!loaded) return;
	                this.previousPage();
	            });
	        } else {
	            this.editShipping.addEventListener('click', async () => {
	                const loaded = await this.loadAddressSection();
	                if (!loaded) return;

	                const shippingInput = document.querySelector(`[data-zc-shipping-address-id="${this.addressId}"]`);
	                if (shippingInput) {
	                   shippingInput.checked = true; 
	                }
	                const billingInput = document.querySelector(`[data-zc-billing-address-id="${this.selectedBillingaddressId}"]`);
	                if (billingInput) {
	                    billingInput.checked = true;
	                }
	                this.previousPage();
	            });
	    
	            this.editBilling.addEventListener('click', async () => {
	                const loaded = await this.loadAddressSection();
	                if (!loaded) return;

	                document.querySelector('[data-zc-address-list-billing-checkbox]').checked = false;
	                const billingList = document.querySelector('[data-zc-list-of-billing-address]');
	                billingList.classList.remove('hidden');
	                billingList.scrollIntoView({ block: 'start' });
	                setTimeout(() => {
	                    window.scrollBy({
	                        top: -window.innerHeight / 2,
	                        behavior: 'smooth'
	                    });
	                }, 50);
	                const shippingInput = document.querySelector(`[data-zc-shipping-address-id="${this.addressId}"]`);
	                if (shippingInput) {
	                   shippingInput.checked = true; 
	                }
	                const billingInput = document.querySelector(`[data-zc-billing-address-id="${this.selectedBillingaddressId}"]`);
	                if (billingInput) {
	                    billingInput.checked = true;
	                }
	                this.previousPage();
	            });
	        }
	    }

	    previousPage() {
	        this.addressPage.classList.add('border-b', 'border-color');
	        this.addressPage.classList.remove('opacity-45');

	        this.dispatchPage.classList.remove('border-b', 'border-color');
	        this.dispatchPage.classList.add('opacity-45');
	    }

	    handleShippingForm = async (event) => {
	        event.stopPropagation();
	        event.preventDefault();

	        const formData = new FormData(this.shippingform);
	        const formDataObject = Object.fromEntries(formData.entries());
	        
	        if (Object.keys(formDataObject).length === 0) {
	            this.isEmptyShippingMethods.classList.remove('hidden');
	            return;
	        }
	        this.setLoading();

	        try {
	            const response = await zcAdapter.fetch('checkout/shippingmethods', {
	                method: 'PUT',
	                body: JSON.stringify(formDataObject)
	            });

	            if (!response.ok) {
	                throw new Error(response.statusText);
	            }

	            const outOfStock = document.querySelector('[data-zc-out-of-stock]');
	            const contentType = response.headers.get('Content-Type') || '';
	            const htmlContent = await response.text();

	            if (contentType.includes('text/html')) {
	                if (outOfStock && !outOfStock.classList.contains('hidden')) {
	                    outOfStock.classList.add('hidden');
	                }

	                const parser = new DOMParser();
	                const doc = parser.parseFromString(htmlContent, 'text/html');
	                const detailsEl = doc.querySelector('[data-zc-checkout-details-json]');
	                if (detailsEl?.textContent) {
	                    window.checkout_data = JSON.parse(detailsEl.textContent);
	                }
	                const respCheckoutPayment = doc.querySelector('[data-zc-checkout-payment-template]');
	                const respCheckoutCoupon = doc.querySelector('checkout-coupon');

	                if (respCheckoutPayment) {
	                    this.checkoutAddressTemplate?.classList.add('hidden');
	                    this.checkoutShippingTemplate?.classList.add('hidden');
	                    this.checkoutPaymentTemplate?.classList.remove('hidden');
	                    if (this.checkoutCoupon && respCheckoutCoupon) {
	                        this.checkoutCoupon.innerHTML = respCheckoutCoupon.innerHTML;
	                    }
	                    if (this.checkoutPaymentTemplate) {
	                        this.checkoutPaymentTemplate.innerHTML = respCheckoutPayment.innerHTML;
	                    }
	                    window.scrollTo({ top: 0, behavior: 'smooth' });
	                    this.continueToPaymentPage();
	                }
	            } else if (contentType.includes('json')) {
	                const jsonContent = JSON.parse(htmlContent);
	                if (outOfStock) {
	                    outOfStock.textContent = jsonContent.message || 'Error';
	                    outOfStock.classList.remove('hidden');
	                }
	            }
	        } finally {
	            this.removeLoading();
	        }
	    }

	    continueToPaymentPage() {
	        this.dispatchPage.classList.remove('border-b', 'border-color');
	        this.dispatchPage.classList.add('opacity-45');
	        this.reviewOrderPage.classList.add('border-b', 'border-color');
	        this.reviewOrderPage.classList.remove('opacity-45');
	    }

	    setLoading() {
	        this.overlay.classList.remove('hidden');
	    }
	    
	    removeLoading() {
	        this.overlay.classList.add('hidden');
	    }
	}
	if (!customElements.get('checkout-dispatch')) {
	  customElements.define('checkout-dispatch', CheckoutDispatch);
	}
})();
