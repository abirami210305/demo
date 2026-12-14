import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class CheckoutQuoteRequest extends HTMLElement {
	    connectedCallback() {
	        this.button = this.querySelector('[data-zc-request-quote-btn] button');
	        this.textarea = this.querySelector('textarea');
	        this.overlay = document.querySelector('[data-zc-theme-page-loader]');

	        this.editShippingBilling = this.querySelector('[data-zc-edit-shipping-billing]');
	        this.editShipping = this.querySelector('[data-zc-edit-shipping]');
	        this.editBilling = this.querySelector('[data-zc-edit-billing]');

	        this.selectedShippingAddressId = this.editShipping?.getAttribute('data-zc-selected-address-id');
	        this.selectedBillingAddressId = this.editBilling?.getAttribute('data-zc-selected-billing-address-id');

	        this.checkoutAddressTemplate = document.querySelector('[data-zc-checkout-address-template]');
	        this.checkoutShippingTemplate = document.querySelector('[data-zc-checkout-shipping-template]');
	        this.requestQuoteTemplate = document.querySelector('[data-zc-request-quote-template]');
	        this.checkoutPaymentTemplate = document.querySelector('[data-zc-checkout-payment-template]');

	        this.addressPage = document.querySelector('[data-zc-address-page]');
	        this.requestQuotePage = document.querySelector('[data-zc-dispatch-page]');

	        this.quoteId = this.querySelector('[data-zc-request-quote-btn]')
	            .getAttribute('data-zc-quote-id');

	        this.button?.addEventListener('click', (e) => this.requestQuote(e));
	        this.bindAddressEditActions();
	    }

	    bindAddressEditActions() {
	        if (this.editShippingBilling) {
	            this.editShippingBilling.addEventListener('click', async () => {
	                const loaded = await this.loadAddressSection();
	                if (!loaded) return;
	                this.activateAddressStep();
	            });
	            return;
	        }

	        this.editShipping?.addEventListener('click', async () => {
	            const loaded = await this.loadAddressSection();
	            if (!loaded) return;

	            if (this.selectedShippingAddressId) {
	                const shippingInput = document.querySelector(
	                    `[data-zc-shipping-address-id="${this.selectedShippingAddressId}"]`
	                );
	                if (shippingInput) shippingInput.checked = true;
	            }

	            if (this.selectedBillingAddressId) {
	                const billingInput = document.querySelector(
	                    `[data-zc-billing-address-id="${this.selectedBillingAddressId}"]`
	                );
	                if (billingInput) billingInput.checked = true;
	            }

	            this.activateAddressStep();
	        });

	        this.editBilling?.addEventListener('click', async () => {
	            const loaded = await this.loadAddressSection();
	            if (!loaded) return;

	            const addressListBillingCheckbox = document.querySelector('[data-zc-address-list-billing-checkbox]');
	            if (addressListBillingCheckbox) {
	                addressListBillingCheckbox.checked = false;
	            }

	            const billingList = document.querySelector('[data-zc-list-of-billing-address]');
	            if (billingList) {
	                billingList.classList.remove('hidden');
	                billingList.scrollIntoView({ block: 'start' });
	                setTimeout(() => {
	                    window.scrollBy({
	                        top: -window.innerHeight / 2,
	                        behavior: 'smooth'
	                    });
	                }, 50);
	            }

	            if (this.selectedShippingAddressId) {
	                const shippingInput = document.querySelector(
	                    `[data-zc-shipping-address-id="${this.selectedShippingAddressId}"]`
	                );
	                if (shippingInput) shippingInput.checked = true;
	            }

	            if (this.selectedBillingAddressId) {
	                const billingInput = document.querySelector(
	                    `[data-zc-billing-address-id="${this.selectedBillingAddressId}"]`
	                );
	                if (billingInput) billingInput.checked = true;
	            }

	            this.activateAddressStep();
	        });
	    }

	    async loadAddressSection() {
	        try {
	            this.setLoading();

	            const response = await zcAdapter.fetch(window.location.pathname + window.location.search, { method: 'GET' });

	            if (!response.ok) {
	                document.querySelector('status-message')?.showError('Failed to reload checkout.');
	                return false;
	            }

	            const htmlContent = await response.text();
	            const parser = new DOMParser();
	            const doc = parser.parseFromString(htmlContent, 'text/html');

	            const checkoutJson = doc.querySelector('[data-zc-checkout-details-json]');
	            if (checkoutJson) {
	                window.checkout_data = JSON.parse(checkoutJson.textContent);
	            }

	            const respAddress = doc.querySelector('[data-zc-checkout-address-template]');
	            if (!respAddress) {
	                document.querySelector('status-message')?.showError('Failed to reload checkout.');
	                return false;
	            }

	            this.checkoutAddressTemplate.innerHTML = respAddress.innerHTML;
	            this.checkoutAddressTemplate.classList.remove('hidden');
	            this.checkoutShippingTemplate?.classList.add('hidden');
	            this.requestQuoteTemplate?.classList.add('hidden');
	            this.checkoutPaymentTemplate?.classList.add('hidden');

	            window.scrollTo({ top: 0, behavior: 'smooth' });
	            return true;
	        } catch (error) {
	            document.querySelector('status-message')?.showError('Failed to reload checkout.');
	            return false;
	        } finally {
	            this.removeLoading();
	        }
	    }

	    activateAddressStep() {
	        if (!this.addressPage || !this.requestQuotePage) return;
	        this.addressPage.classList.add('border-b', 'border-color');
	        this.addressPage.classList.remove('opacity-45');

	        this.requestQuotePage.classList.remove('border-b', 'border-color');
	        this.requestQuotePage.classList.add('opacity-45');
	    }

	    async requestQuote(e) {
	        e.preventDefault();

	        const comments = this.textarea?.value?.trim() || "";

	        try {
	            const response = await zcAdapter.fetch(`/checkout/quote/${this.quoteId}`, {
	                method: "POST",
	                body: JSON.stringify({
	                    comments: comments
	                })
	            });

	            if (!response.ok) {
	                throw new Error('Request failed');
	            }

	            const responseData = await response.json();

	            // redirect on success
	            window.location.href = responseData.redirect_url;

	        } catch (error) {
	            document.querySelector('status-message')?.showError('Failed to submit quote request. Please try again.');
	        }
	    }

	    setLoading() {
	        this.overlay?.classList.remove('hidden');
	    }
	    
	    removeLoading() {
	        this.overlay?.classList.add('hidden');
	    }
	}
	if (!customElements.get('checkout-quote-request')) {
	  customElements.define('checkout-quote-request', CheckoutQuoteRequest);
	}
})();
