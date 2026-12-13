import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class RequestQuote extends HTMLElement {
	  connectedCallback() {
	    this.form = this.querySelector('[data-zc-theme-product-quote-form]');
	    this.statusMessage = document.querySelector('status-message');
	    this.quotePopup = this.querySelector('[data-zc-quote-popup]');
	    this.quickViewPage = this.form.getAttribute('data-zc-theme-product-quick-view');
	    this.requestquoteBtn = this.querySelector('[data-zc-request-quote], [data-zc-theme-quick-view-quote]');
	    if (this.quickViewPage) {
	      this.quantityCounterComponent = document.querySelector('[data-zc-theme-quick-view-counter]');
	    } else {
	      this.quantityCounterComponent = document.querySelector('[data-zc-product-detail-counter]');
	    }

	    this.form?.addEventListener('submit', this.requestQuotehandler);
	  }



	  requestQuotehandler = async (event) => {
	    event.preventDefault();

	    const btnTextEl = this.requestquoteBtn?.querySelector('[data-zc-theme-quote-btn-text]');
	    const spinnerEl = this.form?.querySelector('[data-zc-theme-quote-spinner]');
	    const quantityScope = this.closest('[data-zc-theme-product-card], [data-zc-theme-quick-view], [data-zc-product-detail-page]');
	    const quantityInput = quantityScope
	      ? quantityScope.querySelector('input[name="quantity"]')
	      : document.querySelector('input[name="quantity"]');

	    btnTextEl?.classList.add('hidden');
	    spinnerEl?.classList.remove('hidden');

	    const formData = new FormData(this.form);
	    formData.append('sections', 'quote-popup');
	    
	    if (quantityInput) {
	      formData.append('quantity', quantityInput.value);
	    }

	    const variantId = formData.get('variant_id');

	    try {
	      const response = await zcAdapter.fetch('/addtoquote', {
	        method: 'POST',
	        body: formData
	      });

	      const json = await response.json();

	      if (!this.form.getAttribute('data-zc-theme-product-quick-view')){
	        window.scrollTo({ top: 0, behavior: 'smooth' });
	      }else{
	        const modalContent = this.closest('[data-zc-theme-quick-view]');
	        if (modalContent) {
	          modalContent.scrollTo({
	            top: 0,
	            behavior: 'smooth'
	          });
	        }
	      }

	      if (!response.ok || json.code !== 0) {
	        this.statusMessage?.classList.add('z-index-0');
	        this.statusMessage?.showError(json.message || 'Error');
	        if (typeof window.zcDispatchStorefrontEvent === 'function') {
	          window.zcDispatchStorefrontEvent('zc-quote-add-error', {
	            variantId: variantId != null ? String(variantId) : null,
	            code: json != null ? json.code : null,
	            message: json != null ? json.message : null,
	            source: 'request-quote',
	          });
	        }
	        return;
	      }

	      const quotePopupSection = json.sections['quote-popup'];
	      this.quotePopup.innerHTML = new DOMParser().parseFromString(quotePopupSection, 'text/html').body.innerHTML;

	      const quoteMessage = this.quotePopup.querySelector('[data-zc-theme-quote-message]');
	      if(quoteMessage) {
	        quoteMessage.innerHTML = json.message;
	      }

	      if(quantityInput) quantityInput.value = 1;

	      await window.refreshQuoteCount?.();

	      this.quotePopup.setAttribute('open', '');
	      this.quotePopup.classList.remove('slide-down');
	      setTimeout(() => {
	        this.quotePopup.classList.remove('hidden');
	      }, 200);
	      this.quotePopup.classList.add('slide-up');

	      setTimeout(() => {
	        this.quotePopup.classList.remove('slide-up');
	        this.quotePopup.classList.add('slide-down');
	        setTimeout(() => {
	          this.quotePopup.classList.add('hidden');
	          this.quotePopup.removeAttribute('open');
	        }, 200);
	      }, 3000); 

	      const closePopup = this.quotePopup.querySelector('[data-zc-theme-popup-close]');
	      closePopup?.addEventListener('click', () => {
	        this.quotePopup.removeAttribute('open');
	        this.quotePopup.classList.remove('slide-up');
	        setTimeout(() => {
	          this.quotePopup.classList.add('slide-down');
	          this.quotePopup.classList.add('hidden');
	        }, 200);
	      });

	      if (typeof window.zcDispatchStorefrontEvent === 'function') {
	        window.zcDispatchStorefrontEvent('zc-quote-add-success', {
	          variantId: variantId != null ? String(variantId) : null,
	          code: json.code,
	          source: 'request-quote',
	        });
	      }

	    } catch (error) {
	      if (typeof window.zcDispatchStorefrontEvent === 'function') {
	        window.zcDispatchStorefrontEvent('zc-quote-add-error', {
	          variantId: variantId != null ? String(variantId) : null,
	          source: 'request-quote',
	          error: String(error && error.message ? error.message : error),
	        });
	      }
	      this.statusMessage?.showError('Failed to request quote. Please try again.');
	    } finally {
	      btnTextEl?.classList.remove('hidden');
	      spinnerEl?.classList.add('hidden');
	    }
	  };
	}
	if (!customElements.get('request-quote')) {
	  customElements.define('request-quote', RequestQuote);
	}
})();
