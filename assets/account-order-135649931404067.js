import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class AccountOrder extends HTMLElement {
	  connectedCallback() {
	    this.overlay = this.querySelector('[data-zc-theme-page-loader]');
	    this.onGoingOrders = this.querySelector('[data-zc-theme-on-going-orders]');
	    this.pastOrders = this.querySelector('[data-zc-theme-past-orders]');
	    this.sectionOngoing = this.querySelector('[data-zc-theme-section-ongoing-order]');
	    this.sectionPast = this.querySelector('[data-zc-theme-section-past-order]');

	    this.onGoingOrders.addEventListener('click', this.methodOnGoingOrder);
	    this.pastOrders.addEventListener('click', this.methodPastOrder);
	    this.orderDateFilter = this.querySelector('[data-zc-theme-order-date-filter]');
	    this.orderDateFilter.addEventListener('change', (e) => this.orderDateFilterHandler(e.target));
	    this.addEventListener('click', this.handleClick);
	  }

	  handleClick = (event) => {
	    const buyAgainBtn = event.target.closest('[data-zc-theme-buy-again]');
	    if (!buyAgainBtn) return;
	    this.handleBuyAgain(buyAgainBtn);
	  };

	  methodOnGoingOrder = () => {
	    this.sectionOngoing.classList.remove('hidden');
	    this.sectionPast.classList.add('hidden');

	    if (!this.onGoingOrders.classList.contains('border-color')) {
	      this.onGoingOrders.classList.add('border-b-2', 'border-color', 'font-semibold');
	      this.pastOrders.classList.remove('border-b-2', 'border-color', 'font-semibold');
	    }
	  };

	  methodPastOrder = () => {
	    this.sectionOngoing.classList.add('hidden');
	    this.sectionPast.classList.remove('hidden');

	    if (!this.pastOrders.classList.contains('border-color')) { 
	      this.pastOrders.classList.add('border-b-2', 'border-color', 'font-semibold');
	      this.onGoingOrders.classList.remove('border-b-2', 'border-color', 'font-semibold');
	    }
	  };

	  orderDateFilterHandler = async (event) => {
	    const activeTab = this.sectionPast?.classList.contains('hidden') ? 'ongoing' : 'past';
	    const selectedValue = event.value;
	    this.setLoading();
	    try {
	      const response = await zcAdapter.fetch(`/account/orders?filter_date=${event.value}`, { method: 'GET' });
	      if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
	      const htmlContent = await response.text();
	      const parser = new DOMParser();
	      const doc = parser.parseFromString(htmlContent, 'text/html');

	      const updatedOrder = doc.querySelector('account-order');
	      if (updatedOrder) {
	        const currentOrder = this;
	        if (currentOrder) {
	          currentOrder.innerHTML = updatedOrder.innerHTML;
	          currentOrder.reinitialize();
	          if (this.orderDateFilter) {
	            this.orderDateFilter.value = selectedValue;
	          }
	          if (activeTab === 'past') {
	            this.methodPastOrder();
	          } else {
	            this.methodOnGoingOrder();
	          }
	        }
	      } 
	    } catch(error) {
	      document.querySelector('status-message')?.showError('Failed to load orders.');
	    } finally {
	      this.removeLoading();
	    }
	  }

	  handleBuyAgain = async (button) => {
	    const rawLineItems = button.getAttribute('data-zc-order-line-items');
	    if (!rawLineItems) return;

	    let lineItems = [];
	    try {
	      lineItems = JSON.parse(rawLineItems);
	    } catch (error) {
	      document.querySelector('status-message')?.showError('Failed to load order items.');
	      return;
	    }

	    const variants = lineItems.map((item) => ({
	        variant_id: String(item.item_id || '').trim(),
	        quantity: Math.max(1, parseInt(item.quantity, 10) || 1)
	      })).filter((item) => item.variant_id !== '');

	    if (variants.length === 0) return;

	    this.setLoading();
	    try {
	      const response = await zcAdapter.fetch('/bulkaddtocart', {
	        method: 'POST',
	        body: JSON.stringify({ variants })
	      });

	      if (!response.ok) {
	        throw new Error(`Failed to add items to cart: ${response.status}`);
	      }

	      window.location.href = '/cart';
	    } catch (error) {
	      document.querySelector('status-message')?.showError('Failed to add items to cart. Please try again.');
	      this.removeLoading();
	    }
	  }

	  setLoading() {
	    this.overlay.classList.remove('hidden');
	  }

	  removeLoading() {
	    this.overlay.classList.add('hidden');
	  }

	  reinitialize() {
	    this.overlay = this.querySelector('[data-zc-theme-page-loader]');
	    this.onGoingOrders = this.querySelector('[data-zc-theme-on-going-orders]');
	    this.pastOrders = this.querySelector('[data-zc-theme-past-orders]');
	    this.sectionOngoing = this.querySelector('[data-zc-theme-section-ongoing-order]');
	    this.sectionPast = this.querySelector('[data-zc-theme-section-past-order]');
	    this.orderDateFilter = this.querySelector('[data-zc-theme-order-date-filter]');

	    this.onGoingOrders.addEventListener('click', this.methodOnGoingOrder);
	    this.pastOrders.addEventListener('click', this.methodPastOrder);
	    this.orderDateFilter.addEventListener('change', (e) => this.orderDateFilterHandler(e.target));
	  }
	}
	if (!customElements.get('account-order')) {
	  customElements.define('account-order', AccountOrder);
	}
})();
