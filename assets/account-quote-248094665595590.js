import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class AccountQuote extends HTMLElement {
	  connectedCallback() {
	    this.overlay = this.querySelector('[data-zc-theme-page-loader]');
	    this.filterSelect = this.querySelector('[data-zc-theme-quote-status-filter]');
	    this.filterSelect?.addEventListener('change', (e) => this.quoteStatusFilterHandler(e.target));
	  }

	  quoteStatusFilterHandler = async (select) => {
	    const selectedValue = select.value;
	    this.setLoading();

	    try {
	      let url = '/account/quotes';
	      if (selectedValue && selectedValue !== 'All') {
	        url += `?filter_by=QuoteStatus.${selectedValue}`;
	      }

	      const response = await zcAdapter.fetch(url, { method: 'GET' });
	      if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

	      const htmlContent = await response.text();
	      const parser = new DOMParser();
	      const doc = parser.parseFromString(htmlContent, 'text/html');
	      const updatedQuote = doc.querySelector('account-quote');

	      if (updatedQuote) {
	        this.innerHTML = updatedQuote.innerHTML;
	        this.reinitialize();
	        if (this.filterSelect) {
	          this.filterSelect.value = selectedValue;
	        }
	      }
	    } catch (error) {
	      document.querySelector('status-message')?.showError('Failed to load quotes.');
	    } finally {
	      this.removeLoading();
	    }
	  };

	  setLoading() {
	    this.overlay?.classList.remove('hidden');
	  }

	  removeLoading() {
	    this.overlay?.classList.add('hidden');
	  }

	  reinitialize() {
	    this.overlay = this.querySelector('[data-zc-theme-page-loader]');
	    this.filterSelect = this.querySelector('[data-zc-theme-quote-status-filter]');
	    this.filterSelect?.addEventListener('change', (e) => this.quoteStatusFilterHandler(e.target));
	  }
	}

	if (!customElements.get('account-quote')) {
	  customElements.define('account-quote', AccountQuote);
	}
})();
