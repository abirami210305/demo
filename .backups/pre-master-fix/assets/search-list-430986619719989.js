(() => {
	class SearchList extends HTMLElement {
	    constructor() {
	        super();
	    }

	    connectedCallback() {
	        const params = new URLSearchParams(window.location.search);
	        const query = params.get("q");

	        if (query) {
	            const searchTextElement = this.querySelector("[data-zc-theme-search-text]");
	            if (searchTextElement) {
	                searchTextElement.textContent = `Search results for "${query}"`;
	            }
	        }

	        this.refreshCustomerPrices();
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
	        const root =
	            this.querySelector("[data-zc-theme-product-list]") || this;
	        if (!root.querySelector("[data-zc-theme-product-card]")) return false;
	        const ready = await this.waitForCustomerPriceList();
	        if (!ready) return false;
	        return window.zcCustomerPriceList.refresh({
	            root,
	            productListOnly: true
	        });
	    }
	}
	if (!customElements.get('search-list')) {
	  customElements.define('search-list', SearchList);
	}
})();
