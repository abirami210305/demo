import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class ReviewsRatings extends HTMLElement {
	  constructor() {
	    super();
	    this.selectedRating = 0;
	    this.isEditing = false;
	    this.currentPage = 1;
	  }

	  connectedCallback() {
	    this.productId = this.dataset.zcProductId;
	    this.isCaptchaEnabled = false;
	    this.reviewsList = this.querySelector("[data-zc-theme-reviews-list]");
	    this.paginationContainer = this.querySelector("[data-zc-theme-pagination]");
	    this.fetchReviews(1);
	  }

	  disconnectedCallback() {
	    this.removeEvents();
	  }

	  cacheElements() {
	    this.reviewForm = this.querySelector("[data-zc-theme-review-form]");
	    this.titleInput = this.querySelector("[data-zc-theme-review-title]");
	    this.contentInput = this.querySelector("[data-zc-theme-review-content]");
	    this.stars = this.querySelectorAll("[data-zc-theme-rating-stars] [data-zc-theme-star]");

	    this.titleError = this.querySelector("[data-zc-theme-review-title-error]");
	    this.ratingError = this.querySelector("[data-zc-theme-rating-error]");
	    this.contentError = this.querySelector("[data-zc-theme-review-content-error]");

	    this.reviewsList = this.querySelector("[data-zc-theme-reviews-list]");
	    this.paginationContainer = this.querySelector("[data-zc-theme-pagination]");
	    this.captchaHandler = this.querySelector("captcha-handler");
	  }

	  bindEvents() {
	    this.bindStarEvents();

	    this.querySelector("[data-zc-theme-info-btn]")?.addEventListener("click", this.toggleInfoBox);
	    this.querySelector("[data-zc-theme-close-rating-details]")?.addEventListener("click", this.closeInfoBox);

	    this.querySelector("[data-zc-theme-write-review-btn]")?.addEventListener("click", this.openWriteForm);
	    this.querySelector("[data-zc-theme-edit-review-btn]")?.addEventListener("click", this.loadReviewForEdit);
	    this.querySelector("[data-zc-theme-cancel-review]")?.addEventListener("click", this.cancelReview);
	    this.querySelector("[data-zc-theme-submit-review]")?.addEventListener("click", this.submitReview);

	    this.titleInput?.addEventListener("input", () => this.titleError?.classList.add("hidden"));
	    this.contentInput?.addEventListener("input", () => this.contentError?.classList.add("hidden"));

	    this.paginationContainer?.addEventListener("click", this.handlePagination);
	  }

	  removeEvents() {
	    this.querySelector("[data-zc-theme-info-btn]")?.removeEventListener("click", this.toggleInfoBox);
	    this.querySelector("[data-zc-theme-close-rating-details]")?.removeEventListener("click", this.closeInfoBox);
	    this.querySelector("[data-zc-theme-write-review-btn]")?.removeEventListener("click", this.openWriteForm);
	    this.querySelector("[data-zc-theme-edit-review-btn]")?.removeEventListener("click", this.loadReviewForEdit);
	    this.querySelector("[data-zc-theme-cancel-review]")?.removeEventListener("click", this.cancelReview);
	    this.querySelector("[data-zc-theme-submit-review]")?.removeEventListener("click", this.submitReview);
	    this.paginationContainer?.removeEventListener("click", this.handlePagination);
	  }

	  toggleInfoBox = () => {
	    this.querySelector("[data-zc-theme-rating-details]")?.classList.toggle("hidden");
	  };

	  closeInfoBox = () => {
	    this.querySelector("[data-zc-theme-rating-details]")?.classList.add("hidden");
	  };

	  openWriteForm = () => {
	    this.isEditing = false;
	    this.resetForm();
	    this.reviewForm.classList.remove("hidden");
	    if (this.isCaptchaEnabled && this.captchaHandler) {
	      this.captchaHandler.initCaptcha();
	    }
	  };

	  loadReviewForEdit = async (event) => {
	    const button = event.currentTarget;
	    this.setLoading(button, true);

	    try {
	      const res = await zcAdapter.fetch(`/editreview/${this.productId}`);
	      if (!res.ok) {
	        throw new Error("Failed to fetch review");
	      }

	      const data = await res.json();
	      this.isEditing = true;

	      this.titleInput.value = data.title;
	      this.contentInput.value = data.content;
	      this.selectedRating = data.rating;

	      this.stars.forEach((s) => s.setAttribute("fill", "#e5e7eb"));
	      for (let i = 0; i < this.selectedRating; i++) {
	        this.stars[i].setAttribute("fill", "#f6ac35");
	      }

	      this.reviewForm.classList.remove("hidden");
	      if (this.isCaptchaEnabled && this.captchaHandler) {
	        this.captchaHandler.initCaptcha();
	      }
	    } catch (err) {
	      if (typeof window.zcDispatchStorefrontEvent === 'function') {
	        window.zcDispatchStorefrontEvent('zc-product-review-edit-error', {
	          productId: this.productId,
	          phase: 'load',
	        });
	      }
	      document.querySelector('status-message')?.showError('Failed to load review. Please try again.');
	    } finally {
	      this.setLoading(button, false);
	    }
	  };

	  cancelReview = () => {
	    this.reviewForm.classList.add("hidden");
	  };

	  submitReview = async (event) => {
	    event.preventDefault();
	    const button = event.currentTarget;

	    if (!this.validateForm()) {
	      return;
	    }

	    this.setLoading(button, true);

	    const body = {
	      product_id: this.productId,
	      rating: parseInt(this.selectedRating),
	      title: this.titleInput.value,
	      content: this.contentInput.value,
	    };
	    if (this.isCaptchaEnabled && this.captchaHandler) {
	      body.captcha_pass_token = this.captchaHandler.getPassToken();
	    }

	    const wasEditing = this.isEditing;

	    try {
	      const res = await zcAdapter.fetch(`/products/${this.productId}/reviews`, {
	        method: this.isEditing ? "PUT" : "POST",
	        headers: { "Content-Type": "application/json" },
	        body: JSON.stringify(body),
	      });

	      if (!res.ok) {
	        throw new Error("Failed to submit review");
	      }

	      this.reviewForm.classList.add("hidden");
	      this.isEditing = false;
	      this.fetchReviews(this.currentPage);
	      if (typeof window.zcDispatchStorefrontEvent === 'function') {
	        window.zcDispatchStorefrontEvent(
	          wasEditing ? 'zc-product-review-edit-success' : 'zc-product-review-add-success',
	          { productId: this.productId }
	        );
	      }
	    } catch (err) {
	      if (typeof window.zcDispatchStorefrontEvent === 'function') {
	        window.zcDispatchStorefrontEvent(
	          wasEditing ? 'zc-product-review-edit-error' : 'zc-product-review-add-error',
	          {
	            productId: this.productId,
	            phase: 'submit',
	          }
	        );
	      }
	      document.querySelector('status-message')?.showError('Failed to submit review. Please try again.');
	    } finally {
	      this.setLoading(button, false);
	    }
	  };

	  handlePagination = (event) => {
	    const target = event.target.closest("[data-zc-theme-page]");
	    if (!target) {
	      return;
	    }

	    event.preventDefault();
	    const page = parseInt(target.dataset.zcThemePage, 10);
	    if (!isNaN(page)) {
	      this.currentPage = page;
	      this.fetchReviews(this.currentPage);
	    }
	  };


	  setLoading(button, isLoading) {
	    if (!button) {
	      return;
	    }

	    const spinner = button.querySelector("[data-zc-theme-spinner]");

	    if (isLoading) {
	      button.disabled = true;
	      button.dataset.originalHtml = button.innerHTML;
	      spinner.classList.remove("hidden");
	      button.classList.add("opacity-50", "cursor-not-allowed");
	    } else {
	      button.disabled = false;
	      if (button.dataset.originalHtml) {
	        button.innerHTML = button.dataset.originalHtml;
	      }
	      button.classList.remove("opacity-50", "cursor-not-allowed");
	      spinner?.classList.add("hidden");
	    }
	  }

	  resetForm() {
	    if (!this.titleInput || !this.contentInput) {
	      return;
	    }
	    this.titleInput.value = "";
	    this.contentInput.value = "";
	    this.selectedRating = 0;
	    if (this.captchaHandler) {
	      this.captchaHandler.resetPassToken();
	    }
	    this.stars.forEach((s) => s.setAttribute("fill", "#e5e7eb"));
	  }

	  bindStarEvents() {
	    if (this.stars) {
	      this.stars.forEach((star) => {
	        star.addEventListener("click", () => {
	          this.selectedRating = star.getAttribute("data-zc-theme-rating-value");
	          this.stars.forEach((s) => s.setAttribute("fill", "#e5e7eb"));
	          for (let i = 0; i < this.selectedRating; i++) {
	            this.stars[i].setAttribute("fill", "#f6ac35");
	          }
	          this.ratingError?.classList.add("hidden");
	        });
	      });
	    }
	  }

	  async fetchReviews(page = 1) {
	    if (!this.reviewsList) {
	      this.reviewsList = this.querySelector("[data-zc-theme-reviews-list]");
	    }

	    try {
	      if (!this.productId) {
	        throw new Error("Missing product id");
	      }

	      const res = await zcAdapter.fetch(`/products/${this.productId}/reviews?sections=product-reviews&page=${page}`);
	      const data = await res.json().catch(() => null);

	      const apiError = data && (data.error || (data.code !== undefined && Number(data.code) !== 0));
	      if (apiError) {
	        const errorMessage = String(data.error || data.message || "").trim();
	        if (/disabled/i.test(errorMessage)) {
	          const shell = this.closest("[data-zc-reviews-shell]");
	          if (shell) {
	            shell.classList.add("hidden");
	          } else {
	            this.classList.add("hidden");
	          }
	          return;
	        }
	        this.renderReviewsFallback(errorMessage || this.dataset.zcReviewsLoadError);
	        return;
	      }

	      if (!res.ok || !data) {
	        throw new Error("Failed to fetch reviews");
	      }

	      const reviewsSection = data.sections?.["product-reviews"];

	      if (reviewsSection) {
	        this.removeEvents();
	        this.reviewsList.innerHTML = reviewsSection;
	        this.cacheElements();

	        const paginateHtml = data.sections?.["paginate"] || data.sections?.["page_context"];
	        if (this.paginationContainer && paginateHtml) {
	          this.paginationContainer.innerHTML = paginateHtml;
	        }

	        if (data.reviews) {
	          this.isCaptchaEnabled = Boolean(data.reviews.is_captcha_enabled);
	        } else {
	          this.isCaptchaEnabled = Boolean(this.querySelector("captcha-handler"));
	        }

	        this.bindEvents();
	        if (typeof window.zcDispatchStorefrontEvent === 'function') {
	          window.zcDispatchStorefrontEvent('zc-product-reviews-load-success', {
	            productId: this.productId,
	            page,
	          });
	        }
	        return;
	      }

	      const reviewItems = Array.isArray(data.reviews?.reviews)
	        ? data.reviews.reviews
	        : (Array.isArray(data.reviews) ? data.reviews : null);
	      const totalCount = data.reviews?.total_count ?? data.total_count;
	      const isConfirmedEmpty =
	        Array.isArray(reviewItems) &&
	        reviewItems.length === 0 &&
	        (totalCount === undefined || totalCount === null || Number(totalCount) === 0);

	      if (isConfirmedEmpty) {
	        this.renderReviewsFallback(this.dataset.zcReviewsEmpty);
	      } else {
	        this.renderReviewsFallback(this.dataset.zcReviewsLoadError);
	      }
	    } catch (err) {
	      this.renderReviewsFallback(this.dataset.zcReviewsLoadError);
	      if (typeof window.zcDispatchStorefrontEvent === 'function') {
	        window.zcDispatchStorefrontEvent('zc-product-reviews-load-error', {
	          productId: this.productId,
	          page,
	        });
	      }
	      document.querySelector('status-message')?.showError(
	        this.dataset.zcReviewsLoadError || 'Failed to load reviews.'
	      );
	    }
	  }

	  renderReviewsFallback(message) {
	    if (!this.reviewsList) {
	      this.reviewsList = this.querySelector("[data-zc-theme-reviews-list]");
	    }
	    if (!this.reviewsList) {
	      return;
	    }

	    const text =
	      message ||
	      this.dataset.zcReviewsLoadError ||
	      "";
	    const paragraph = document.createElement("p");
	    paragraph.className = "py-6 text-sm heading-text-color";
	    paragraph.textContent = text;
	    this.reviewsList.replaceChildren(paragraph);
	  }


	  validateForm() {
	    let isValid = true;

	    if (!this.titleInput.value.trim()) {
	      this.titleError.classList.remove("hidden");
	      isValid = false;
	    } else {
	      this.titleError.classList.add("hidden");
	    }

	    if (!this.selectedRating || this.selectedRating === 0) {
	      this.ratingError.classList.remove("hidden");
	      isValid = false;
	    } else {
	      this.ratingError.classList.add("hidden");
	    }

	    if (!this.contentInput.value.trim()) {
	      this.contentError.classList.remove("hidden");
	      isValid = false;
	    } else {
	      this.contentError.classList.add("hidden");
	    }

	    if (this.isCaptchaEnabled && this.captchaHandler) {
	      if (!this.captchaHandler.getPassToken()) {
	        this.captchaHandler.showError();
	        isValid = false;
	      } else {
	        this.captchaHandler.hideError();
	      }
	    }

	    return isValid;
	  }
	}
	if (!customElements.get('reviews-ratings')) {
	  customElements.define('reviews-ratings', ReviewsRatings);
	}
})();
