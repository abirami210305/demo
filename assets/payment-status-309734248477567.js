(() => {
	class PaymentStatus extends HTMLElement {

	    connectedCallback() {
	        this.paymentSucess = this.querySelector('[data-zc-payment-success]');
	        this.paymentFailure = this.querySelector('[data-zc-payment-error]');
	        this.paymentStatusUrl = window.location.search;
	        const urlparams = new URLSearchParams(this.paymentStatusUrl);
	        const zcm_error_message = urlparams.get('zcm_error_message');

	        if (zcm_error_message) {
	            this.paymentSucess.classList.add('hidden');
	            this.paymentFailure.classList.remove('hidden');
	            this.errorDisplay = document.querySelector('[data-zc-error-display]');
	            this.errorDisplay.innerHTML =  zcm_error_message;
	        } else {
	            this.paymentFailure.classList.add('hidden');
	            this.paymentSucess.classList.remove('hidden');
	        }
	    }
	}
	if (!customElements.get('payment-status')) {
	  customElements.define('payment-status', PaymentStatus);
	}
})();
