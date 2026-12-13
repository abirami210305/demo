(() => {
	class ProductScrollEffect extends HTMLElement {
	    constructor () {
	        super();

	        this.rightArrow = this.querySelector('[data-zc-theme-right-arrow]');
	        this.leftArrow = this.querySelector('[data-zc-theme-left-arrow]');
	        this.productList = this.querySelector('[data-zc-theme-scroll-product-list]');
	    }

	    connectedCallback() {
	        this.leftArrowFunction = () => {
	            this.productList.scrollBy({ left: -300, behavior: 'smooth' });
	            setTimeout(this.updateArrowStates, 300);
	        }

	        this.rightArrowFunction = () => {
	            this.productList.scrollBy({ left: 300, behavior: 'smooth' });
	            setTimeout(this.updateArrowStates, 300);
	        }

	        this.rightArrow.addEventListener('click', this.rightArrowFunction);
	        this.leftArrow.addEventListener('click', this.leftArrowFunction);
	        this.productList.addEventListener('scroll', this.updateArrowStates);

	        // Delay to ensure layout is ready
	        setTimeout(this.updateArrowStates, 100);
	    }

	    updateArrowStates = () => {
	        const scrollLeft = this.productList.scrollLeft;
	        const maxScrollLeft = this.productList.scrollWidth - this.productList.clientWidth;

	        if (scrollLeft <= 0) {
	            this.leftArrow.classList.add('blur-arrow');
	            this.leftArrow.setAttribute('disabled', '');
	            this.leftArrow.setAttribute('aria-disabled', 'true');
	        } else {
	            this.leftArrow.classList.remove('blur-arrow');
	            this.leftArrow.removeAttribute('disabled');
	            this.leftArrow.removeAttribute('aria-disabled');
	        }

	        // -1 needed for scroll padding may not round off
	        // (399.99 >= 400) so its false, will not disable right arrow so added here -1.
	        if (scrollLeft >= maxScrollLeft - 1) {
	            this.rightArrow.classList.add('blur-arrow');
	            this.rightArrow.setAttribute('disabled', '');
	            this.rightArrow.setAttribute('aria-disabled', 'true');
	        } else {
	            this.rightArrow.classList.remove('blur-arrow');
	            this.rightArrow.removeAttribute('disabled');
	            this.rightArrow.removeAttribute('aria-disabled');
	        }
	    };

	    disconnectedCallback() {
	        this.rightArrow.removeEventListener('click', this.rightArrowFunction);
	        this.leftArrow.removeEventListener('click', this.leftArrowFunction);
	        this.productList.removeEventListener('scroll', this.updateArrowStates);
	    }
	    
	}
	if (!customElements.get('product-scroll-effect')) {
	  customElements.define('product-scroll-effect', ProductScrollEffect);
	}
})();
