(() => {
	class Subscribe extends HTMLElement{
	    connectedCallback(){
	        this.emailSelector = this.querySelector('[data-zc-theme-mail-to-link]');
	        this.errorValue = this.querySelector('[data-zc-theme-error-msg]');
	        this.subscribeButton = this.querySelector('[data-zc-theme-cart-color]');

	       if (this.subscribeButton && this.emailSelector) {
	            this.subscribeButton.addEventListener('click', this.emailSender);
	        }
	    }

	    emailSender = () =>{
	           this.emailValue = this.emailSelector.value.trim();
	            if (this.emailSelector && this.emailValue.includes("@")) {
	                const mailtoLink = `mailto:${this.emailValue}`;
	                window.location.href = mailtoLink; 
	            } else {
	                this.errorValue.classList.remove("hidden");
	                setTimeout(() => {
	                    this.errorValue.classList.add("hidden");
	                }, 5000);
	        }
	    }
	    
	    disconnectedCallBack(){
	        this.subscribeButton.removeEventListener('click',this.emailSender);
	    }
	}
	if (!customElements.get('email-subscribe')) {
	  customElements.define('email-subscribe', Subscribe);
	}
})();
