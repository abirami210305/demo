(() => {
	class QuickViewModal extends HTMLElement {
	    constructor() {
	        super();
	    }
	    connectedCallback() {
	        this.closeModalButton = this.querySelectorAll("[data-zc-theme-quick-view-close]");

	        if (this.closeModalButton) {
	            this.closeModalButton.forEach((button) =>{
	                button.addEventListener("click", this.hideModal);
	            });
	        }
	    }

	    hideModal = () => {
	        this.modal = this.querySelector("[data-zc-theme-modal]");
	        if (this.modal) {
	            this.modal.classList.add("hidden");
	            this.modal.classList.add("slide-down");
	            this.modal.classList.remove("slide-up");
	            document.body.style.overflow = '';
	        }
	    }

	    disconnectedCallback() {
	        if (this.closeModalButton) {
	            this.closeModalButton.forEach((button) =>{
	                button.removeEventListener("click", this.hideModal);
	            });
	        }
	    }
	}
	if (!customElements.get('quick-view-modal')) {
	  customElements.define('quick-view-modal', QuickViewModal);
	}
})();
