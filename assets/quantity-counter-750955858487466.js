(() => {
	class QuantityCounter extends HTMLElement {
	    connectedCallback() {
	      this.MINIMUM = 1;
	      this.MAXIMUM = Number.MAX_SAFE_INTEGER;
	      this.plusButton =  this.querySelector('[name="plus"]');
	      if(this.plusButton){
	       this.plusButton.addEventListener('click', this.onPlusButtonClick);
	      }
	      this.minusButton = this.querySelector('[name="minus"]');
	      if(this.minusButton){
	      this.minusButton.addEventListener('click', this.onMinusButtonClick);
	      }
	      this.input = this.querySelector('[data-zc-product-quantity]');
	      this.input.value = parseInt(this.getAttribute('value'),10) || this.MINIMUM;
	      this.previousValue = parseInt(this.input.value, 10);

	      this.input.addEventListener('focus', () => {
	        this.previousValue = parseInt(this.input.value, 10);
	      });
	    
	      this.input.addEventListener('input', () => {
	        this.input.value = this.input.value.replace(/[^0-9]/g, '');
	      });

	      this.input.addEventListener('change', this.onManualChange);
	      this.input.addEventListener('blur', this.onInputBlur);

	      this.render();
	    }

	    disconnectedCallback() {
	      this.querySelector('[name="plus"]')?.removeEventListener('click', this.onPlusButtonClick);
	      this.querySelector('[name="minus"]')?.removeEventListener('click', this.onMinusButtonClick);
	      this.input?.removeEventListener('change', this.onManualChange);
	      this.input?.removeEventListener('blur', this.onInputBlur);
	    }

	    isValidValue = (value) => {
	      const inputValue = Number(value);
	      if( inputValue > this.MAXIMUM || inputValue < this.MINIMUM || isNaN(inputValue)){
	        this.errorMsg = this.closest('[data-zc-cart-item], [data-zc-quote-item]')?.querySelector('[data-zc-theme-qty-error-msg]') || document.querySelector('[data-zc-theme-qty-error-msg]');
	        this.errorMsg?.classList.remove('hidden');
	        return false;
	      }
	      this.errorMsg?.classList.add('hidden');
	      return true;
	    }

	    onPlusButtonClick = () => {
	      let newValue = parseInt(this.input.value, 10) + 1;
	      this.input.value = newValue;

	      if(!this.isValidValue(this.input.value)) return;

	      this.dispatchEvent(new CustomEvent('quantity-data', {
	      detail: {
	        data: +1,
	        newValue,
	        variantId: this.dataset.zcQuantityVariantId
	      },
	      bubbles: true
	    }));

	    this.previousValue = newValue;
	    this.setAttribute('data-zc-previous-quantity', String(newValue));
	    this.render();
	  }

	  onMinusButtonClick = () => {
	    let newValue = parseInt(this.input.value, 10) - 1;
	    if (newValue >= this.MINIMUM) {
	        this.input.value = newValue;

	        if(!this.isValidValue(this.input.value)) return;

	        this.dispatchEvent(new CustomEvent('quantity-data', {
	        detail: {
	          data: -1,
	          newValue,
	          variantId: this.dataset.zcQuantityVariantId
	        },
	        bubbles: true
	      }));

	      this.previousValue = newValue;
	      this.setAttribute('data-zc-previous-quantity', String(newValue));
	      this.render();
	    }
	  }

	  onInputBlur = () => {
	    if (this.input.value === '') {
	      this.input.value = this.MINIMUM;
	      this.render();
	    }
	  };

	  onManualChange = () => {
	      if (this.input.value === '') return;

	      let newValue = parseInt(this.input.value, 10);
	      if (isNaN(newValue) || newValue < this.MINIMUM) {
	        newValue = this.MINIMUM;
	        this.input.value = newValue;
	      }

	      if(!this.isValidValue(this.input.value)) return;
	      const change = newValue - this.previousValue;

	      if (change !== 0) {
	        this.dispatchEvent(new CustomEvent('quantity-data', {
	          detail: {
	            data: change,
	            newValue,
	            variantId: this.dataset.zcQuantityVariantId
	          },
	          bubbles: true
	        }));
	      }

	      this.previousValue = newValue;
	      this.setAttribute('data-zc-previous-quantity', String(newValue));
	      this.render();
	    }

	    render() {
	      const current = parseInt(this.input.value, 10);
	      const iconMinusGrey = this.querySelector('[data-zc-theme-icon-minus-grey]');
	      const iconMinusBlack = this.querySelector('[data-zc-theme-icon-minus-black]');

	      if (current === this.MINIMUM) {
	        iconMinusGrey.classList.remove('hidden');
	        iconMinusBlack.classList.add('hidden');
	      } else {
	        iconMinusGrey.classList.add('hidden');
	        iconMinusBlack.classList.remove('hidden');
	      }

	      const cartShowsRemoveAtMin = iconMinusGrey?.getAttribute('data-zc-cart-page') === 'true';
	      if (this.minusButton) {
	        this.minusButton.disabled =
	          current === this.MINIMUM && !cartShowsRemoveAtMin;
	      }
	    }
	  }
	if (!customElements.get('quantity-counter')) {
	  customElements.define('quantity-counter', QuantityCounter);
	}
})();
