import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class ProductQuickView extends HTMLElement {
	  constructor() {
	    super();

	    this.quickViewButton = this.querySelectorAll("[data-zc-theme-quick-view-button]");
	  }

	  connectedCallback() {
	    this.quickViewButton.forEach((button) => {
	      button.removeEventListener("click",this.callQuickViewAPI);
	      button.addEventListener("click", this.callQuickViewAPI);
	    });
	  }

	  callQuickViewAPI = async (event) => {
	    try {
	      const clickedButton = event.currentTarget;
	      const productId = clickedButton.dataset.zcProductId;

	      if (!productId) throw new Error("Product ID not found");

	      const url = `/products/${productId}/quickview?${new URLSearchParams({ sections: "product-quick-view" })}`;
	      const response = await zcAdapter.fetch(url);

	      if (!response.ok) throw new Error(`API error: ${response.status}`);

	      const json = await response.json();

	      const dataProduct = clickedButton.closest("[data-zc-product]");
	      const modal = dataProduct.querySelector("[data-zc-theme-modal]");

	      const modalContent = dataProduct.querySelector("[data-zc-theme-quick-view]");
	      modalContent.innerHTML = json.sections["product-quick-view"]; 

	      this.addToCartComponent = modalContent.querySelector('add-to-cart');
	      this.formElement = this.addToCartComponent?.querySelector('[data-zc-theme-product-form]');
	      this.quickViewPage = this.formElement?.getAttribute('data-zc-theme-product-quick-view');
	      this.quotesEnabled = this.formElement?.getAttribute('data-zc-quotes-enabled') === "true";
	      if(this.quickViewPage){
	        this.addToCartBtn = this.formElement?.querySelector('[data-zc-theme-quick-view-cart]');
	        this.outOfStockBtn = this.formElement?.querySelector('[data-zc-theme-quick-view-out-of-stock]');
	        this.quantityCounterComponent = modalContent.querySelector('[data-zc-theme-quick-view-counter]');
	      }
	      else{
	        this.addToCartBtn = this.formElement?.querySelector('[data-zc-add-to-cart]');
	        this.outOfStockBtn = this.formElement?.querySelector('[data-zc-out-of-stock]');
	        this.quantityCounterComponent = modalContent.querySelector('[data-zc-product-detail-counter]');
	      }

	      if (this.addToCartBtn && this.outOfStockBtn) {
	        const available =
	          this.addToCartBtn.getAttribute("data-zc-available") === "true";
	        const quoteVisible = Boolean(modalContent.querySelector('request-quote'));

	        if (available) {
	          this.addToCartBtn.classList.remove("hidden");
	          this.outOfStockBtn.classList.add("hidden");

	          if (this.quantityCounterComponent) {
	            this.quantityCounterComponent.classList.remove('hidden');
	          }
	        } else {
	          this.addToCartBtn.classList.add("hidden");
	          this.outOfStockBtn.classList.remove("hidden");

	          if (this.quantityCounterComponent && !quoteVisible) {
	            this.quantityCounterComponent.classList.add('hidden');
	          }
	        }
	      }

	      const closeModalButton = modalContent.querySelector("[data-zc-theme-quick-view-close]");

	      modal.classList.remove("hidden", "slide-down");
	      modal.classList.add("slide-up");
	      document.body.style.overflow = "hidden";

	      if (productId && window.zcCustomerPriceList?.refresh) {
	        modalContent.setAttribute('data-zc-product-id', productId);
	        modalContent.setAttribute('data-zs-product-id', productId);
	        window.zcCustomerPriceList.refresh({
	          productId,
	          container: modalContent
	        });
	      }

	      closeModalButton.removeEventListener("click", this.handleModalClose);
	      closeModalButton.addEventListener("click", this.handleModalClose);

	      this.openModal = modal;
	      this.lastTrigger = clickedButton;

	      requestAnimationFrame(() => {
	        const firstFocusable = this.getFirstFocusable(modalContent) || closeModalButton;
	        firstFocusable?.focus();
	      });

	      document.addEventListener("focusin", this.handleFocusOutside);
	      document.addEventListener("keydown", this.handleEscapeKey);
	    } catch (error) {
	      document.querySelector('status-message')?.showError('Failed to load product preview.');
	    }
	  };

	  getFirstFocusable = (container) => {
	    if (!container) return null;
	    const selector = [
	      'a[href]',
	      'button:not([disabled])',
	      'input:not([disabled]):not([type="hidden"])',
	      'select:not([disabled])',
	      'textarea:not([disabled])',
	      '[tabindex]:not([tabindex="-1"])',
	    ].join(',');
	    const candidates = Array.from(container.querySelectorAll(selector));
	    return candidates.find((el) => el.offsetParent !== null) || null;
	  };

	  handleFocusOutside = (event) => {
	    if (!this.openModal || this.openModal.classList.contains("hidden")) return;
	    if (this.openModal.contains(event.target)) return;
	    this.handleModalClose();
	  };

	  handleEscapeKey = (event) => {
	    if (event.key !== "Escape") return;
	    if (!this.openModal || this.openModal.classList.contains("hidden")) return;
	    this.handleModalClose();
	  };

	  handleModalClose = () => {
	    if (!this.openModal) return;

	    this.openModal.classList.remove("slide-up");
	    this.openModal.classList.add("slide-down");

	    document.removeEventListener("focusin", this.handleFocusOutside);
	    document.removeEventListener("keydown", this.handleEscapeKey);

	    const triggerToRestore = this.lastTrigger;

	    setTimeout(() => {
	      this.openModal.classList.add("hidden");
	      document.body.style.overflow = "";
	    }, 300);

	    triggerToRestore?.focus({ preventScroll: false });
	  };

	  disconnectedCallback() {
	    this.quickViewButton.forEach((button) => {
	      button.removeEventListener("click", this.callQuickViewAPI);
	    });

	    document.removeEventListener("focusin", this.handleFocusOutside);
	    document.removeEventListener("keydown", this.handleEscapeKey);

	    if (this.openModal) {
	      const closeModalBtn = this.openModal.querySelector("[data-zc-theme-quick-view-close]");
	      if (closeModalBtn) {
	        closeModalBtn.removeEventListener("click", this.handleModalClose);
	      }
	    }
	  }
	}

	if (!customElements.get('product-quick-view')) {
	  customElements.define('product-quick-view', ProductQuickView);
	}
})();
