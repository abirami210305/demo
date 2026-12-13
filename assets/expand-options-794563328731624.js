(() => {
	class ExpandOptions extends HTMLElement {
	    connectedCallback() {
	        this.expandOptions = this.querySelectorAll('[data-zc-theme-expand-options]');

	        this.expandOptions.forEach((expandOption) => {
	            expandOption.addEventListener('click', this.expandElements);

	            const descp = expandOption.querySelector('[data-zc-theme-descp]');
	            if (descp) {
	                const isClosed = !descp.style.maxHeight || descp.style.maxHeight === '0px';
	                if (isClosed) descp.setAttribute('inert', '');
	                else descp.removeAttribute('inert');
	            }
	        });

	        this.boundRefreshMegamenuDescHeight = this.refreshMegamenuDescHeight.bind(this);
	        this.addEventListener('toggle', this.boundRefreshMegamenuDescHeight, true);
	    }

	    refreshMegamenuDescHeight(event) {
	        const target = event.target;
	        if (!(target instanceof HTMLDetailsElement) || !target.hasAttribute('data-zc-theme-sidebar-mega-cat')) {
	            return;
	        }
	        const desc = target.closest('[data-zc-theme-descp][data-zc-theme-megamenu-sidebar]');
	        if (!desc || desc.style.maxHeight === '0px' || desc.style.maxHeight === '') {
	            return;
	        }
	        requestAnimationFrame(() => {
	            desc.style.maxHeight = `${desc.scrollHeight}px`;
	        });
	    }

	    expandElements = (event) => {
	        if (event.target.closest('[data-zc-theme-sidebar-no-bubble]')) {
	            return;
	        }
	        if (event.target.closest('[data-zc-theme-descp]')) {
	            return;
	        }
	        if (!event.target.closest('[data-zc-theme-trigger]')) {
	            return;
	        }
	        const clickedEvent = event.target.closest('[data-zc-theme-expand-options]');
	        if (!clickedEvent) return;
	        const isClickedEventHide = clickedEvent.querySelector('[data-zc-theme-descp]');

	        if (isClickedEventHide.style.maxHeight === "" || isClickedEventHide.style.maxHeight === "0px") {
	            this.hideAllOptionsElements(clickedEvent);
	            this.showOptions(clickedEvent);
	        } else {
	            this.hideOptions(clickedEvent);
	        }
	    }

	    async showOptions(clickedEvent) {
	        const infoElement = clickedEvent.querySelector('[data-zc-theme-descp]');
	        infoElement.style.maxHeight = infoElement.scrollHeight + "px";
	        infoElement.style.opacity = "1";
	        infoElement.removeAttribute('inert');

	        clickedEvent.querySelector('[data-zc-theme-collapse-option]').classList.remove('hidden');
	        clickedEvent.querySelector('[data-zc-theme-expand-option]').classList.add('hidden');

	        const btn = clickedEvent.querySelector('button[aria-expanded]');
	        if (btn) btn.setAttribute('aria-expanded', 'true');
	    }

	    hideOptions(clickedEvent) {
	        const infoElement = clickedEvent.querySelector('[data-zc-theme-descp]');

	        if (!infoElement.style.maxHeight || infoElement.style.maxHeight === 'none') {
	            infoElement.style.maxHeight = infoElement.scrollHeight + 'px';
	            infoElement.getBoundingClientRect();
	        }

	        infoElement.style.maxHeight = "0px";
	        infoElement.style.opacity = "0";
	        infoElement.setAttribute('inert', '');

	        clickedEvent.querySelector('[data-zc-theme-collapse-option]').classList.add('hidden');
	        clickedEvent.querySelector('[data-zc-theme-expand-option]').classList.remove('hidden');

	        const btn = clickedEvent.querySelector('button[aria-expanded]');
	        if (btn) btn.setAttribute('aria-expanded', 'false');
	    }

	    hideAllOptionsElements(selecedOption) {
	        this.expandOptions.forEach(option => {
	            const notDropDownMenu = option.querySelector('[data-zc-theme-descp]') ? option.querySelector('[data-zc-theme-descp]') : false;
	            if (option !== selecedOption && notDropDownMenu) {
	                const infoElement = option.querySelector('[data-zc-theme-descp]');
	                infoElement.style.maxHeight = "0px";
	                infoElement.style.opacity = "0";
	                infoElement.setAttribute('inert', '');

	                option.querySelector('[data-zc-theme-collapse-option]').classList.add('hidden');
	                option.querySelector('[data-zc-theme-expand-option]').classList.remove('hidden');

	                const btn = option.querySelector('button[aria-expanded]');
	                if (btn) btn.setAttribute('aria-expanded', 'false');
	            }
	        });
	    }

	    disconnectedCallback() {
	        this.expandOptions.forEach((option) => {
	            option.removeEventListener('click', this.expandElements);
	        });
	        this.removeEventListener('toggle', this.boundRefreshMegamenuDescHeight, true);
	    }
	}

	if (!customElements.get('expand-options')) {
	  customElements.define('expand-options', ExpandOptions);
	}
})();
