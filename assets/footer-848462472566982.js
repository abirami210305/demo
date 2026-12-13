(() => {
	class AppFooter extends HTMLElement {
	    connectedCallback() {
	        this.expandOptions = this.querySelectorAll('[data-zc-theme-expand-options]');

	        if (window.innerWidth < 1024) { // avoid expand in lg (1024px)
	            this.expandOptions.forEach((expandOption) => {
	                expandOption.addEventListener('click', this.expandElements);
	            });
	        }
	    }

	    expandElements = (event) => {
	        const clickedEvent = event.target.closest('[data-zc-theme-expand-options]');
	        const infoElement = clickedEvent.querySelector('[data-zc-theme-descp]');
	        
	        if (infoElement.style.maxHeight === "" || infoElement.style.maxHeight === "0px") {
	            this.hideAllFooterElements(clickedEvent);
	            this.showFooterElements(clickedEvent);
	        } else {
	            this.hideFooterElements(clickedEvent);
	        }
	    }

	    showFooterElements(clickedEvent) { 
	        const infoElement = clickedEvent.querySelector('[data-zc-theme-descp]');
	        infoElement.style.maxHeight = infoElement.scrollHeight + "px";
	        infoElement.style.opacity = "1";

	        clickedEvent.querySelector('[data-zc-theme-hide-info]').classList.remove('hidden');
	        clickedEvent.querySelector('[data-zc-theme-show-info]').classList.add('hidden');
	    }

	    hideFooterElements(clickedEvent) {
	        const infoElement = clickedEvent.querySelector('[data-zc-theme-descp]');
	        infoElement.style.maxHeight = "0px";

	        clickedEvent.querySelector('[data-zc-theme-hide-info]').classList.add('hidden');
	        clickedEvent.querySelector('[data-zc-theme-show-info]').classList.remove('hidden');
	    }

	    hideAllFooterElements(except) {
	        this.expandOptions.forEach(option => {
	            if (option !== except) {
	                const infoElement = option.querySelector('[data-zc-theme-descp]');
	                infoElement.style.maxHeight = "0px";
	                infoElement.style.opacity = "0";

	                option.querySelector('[data-zc-theme-hide-info]').classList.add('hidden');
	                option.querySelector('[data-zc-theme-show-info]').classList.remove('hidden');
	            }
	        });
	    }

	    disconnectedCallback() {
	        this.expandOptions.forEach((options) => {
	            options.removeEventListener('click', this.expandElements);
	        });
	    }
	}
	if (!customElements.get('app-footer')) {
	  customElements.define('app-footer', AppFooter);
	}
})();
