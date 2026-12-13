import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class AccountQuoteDetails extends HTMLElement {
	  connectedCallback() {
	    this.handleClick = this.handleClick.bind(this);
	    this.addEventListener('click', this.handleClick);
	  }

	  disconnectedCallback() {
	    this.removeEventListener('click', this.handleClick);
	  }

	  async handleClick(event) {
	    if (event.target.closest('[data-zc-theme-account-quote-checkout-btn]')) {
	      this.handleCheckoutClick(event);
	    }

	    if (event.target.closest('[data-zc-theme-submit-quote-comment]')) {
	      this.handleSubmitComment(event);
	    }
	  }

	  async handleSubmitComment(event) {
	    event.preventDefault();

	    const form = document.querySelector('[data-zc-theme-quote-comment-form]');
	    const textarea = document.querySelector('[data-zc-theme-comment-content]');
	    const errorEl = form.querySelector('[data-zc-theme-error="comment-empty"]');
	    const spinner = event.target.closest('[data-zc-theme-submit-quote-comment]')?.querySelector('[data-zc-theme-spinner]');

	    const estimateId = form.dataset.zcEstimateId;
	    const comment = textarea.value.trim();

	    if (!comment) {
	      errorEl.classList.remove('hidden');
	      return;
	    }

	    errorEl.classList.add('hidden');
	    spinner?.classList.remove('hidden');

	    try {
	      const response = await zcAdapter.fetch(
	        `/estimate/${estimateId}/comments?comment=${encodeURIComponent(comment)}&sections=estimate-comments`,
	        {
	          method: 'POST'
	        }
	      );

	      if (!response.ok) {
	        throw new Error('Failed to post comment');
	      }

	      const data = await response.json();
	      const commentsHtml = data?.section?.['estimate-comments'] || data?.sections?.['estimate-comments'];
	      const commentsContainer = document.querySelector('[data-zc-estimate-comments]');

	      if (commentsHtml && commentsContainer) {
	        const temp = document.createElement('div');
	        temp.innerHTML = commentsHtml.trim();
	        const newItem = temp.querySelector('[data-zc-estimate-comment-item]');
	        if (newItem) {
	          commentsContainer.appendChild(newItem);
	        }
	      }

	      textarea.value = '';
	    } catch (error) {
	      document.querySelector('status-message')?.showError('Failed to post comment. Please try again.');
	    } finally {
	      spinner?.classList.add('hidden');
	    }
	  }

	  async handleCheckoutClick(event) {
	    const button = event.target.closest('[data-zc-theme-account-quote-checkout-btn]');
	    if (!button) return;

	    const estimateId = button.dataset.zcEstimateId;
	    if (!estimateId) return;

	    try {
	      const response = await zcAdapter.fetch(
	        `/estimate/checkout?estimate_id=${estimateId}`,
	        {
	          method: 'POST'
	        }
	      );

	      const data = await response.json();
	      window.location.href = `/checkout?checkout_id=${data.checkout.checkout_id}`;

	    } catch (error) {
	      document.querySelector('status-message')?.showError('Failed to proceed to checkout. Please try again.');
	    }
	  }
	}
	if (!customElements.get('account-quote-details')) {
	  customElements.define('account-quote-details', AccountQuoteDetails);
	}
})();
