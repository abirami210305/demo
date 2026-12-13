import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class BlogComments extends HTMLElement {
	  constructor() {
	    super();
	    this.blogId = this.dataset.zcBlogId;
	  }

	  connectedCallback() {
	    this.form = this.querySelector("[data-zc-theme-blog-comment-form]");
	    this.submitBtn = this.querySelector("[data-zc-theme-submit-comment]");
	    this.contentInput = this.querySelector("[data-zc-theme-comment-content]");
	    this.guestCheckbox = this.querySelector("[data-zc-theme-guest-checkbox]");
	    this.commentsWrapper = this.querySelector("[data-zc-theme-comments-wrapper]");
	    this.currentUser = null;
	    this.currentPage = 1;
	    this.fetchCurrentUser().then(() => {
	      this.setupMainFormBehavior();
	      this.bindEvents();
	      this.fetchCommentsPage(1, { scroll: false });
	    });
	  }

	  async fetchCurrentUser() {
	    try {
	      const response = await zcAdapter.getPortalUser();
	      if (!response.ok) return;
	      const data = await response.json();
	      const user = data.current_user;
	      this.currentUser = (user && user.zuid) ? user : null;
	    } catch (error) {
	      this.currentUser = null;
	    }
	  }

	  showError(errorElement, duration) {
	    if (!errorElement) return;
	    errorElement.classList.remove("hidden");

	    if (duration) {
	        setTimeout(() => {
	          errorElement.classList.add("hidden");
	        }, duration);
	    }
	  }

	  hideError(errorElement) {
	    if (!errorElement) return;
	    errorElement.classList.add("hidden");
	  }

	  encodeHTML(str) {
	    const textarea = document.createElement("textarea");
	    textarea.textContent = str;
	    return textarea.innerHTML;
	  }


	  setupMainFormBehavior() {
	    if (this.currentUser) {
	      this.guestCheckbox.checked = false;
	    } else {
	      this.guestCheckbox.checked = true;

	      this.guestCheckbox.addEventListener("change", () => {
	        if (!this.guestCheckbox.checked) {
	          const errorElement = this.form.querySelector('[data-zc-theme-error="comment-login"]');
	          this.showError(errorElement, 5000);
	          this.guestCheckbox.checked = true;
	        }
	      });
	    }
	  }



	  bindEvents() {
	    this.contentInput.addEventListener("input", () => {
	        const errorElement = this.form.querySelector('[data-zc-theme-error="comment-empty"]');
	        this.hideError(errorElement);
	    });
	    this.submitBtn?.addEventListener("click", (event) => this.submitComment(event));

	    this.commentsWrapper.addEventListener("click", (event) => {
	      const commentsPageBtn = event.target.closest("[data-zc-comments-page]");
	      if (commentsPageBtn) {
	        const page = parseInt(commentsPageBtn.dataset.zcCommentsPage, 10);
	        if (!isNaN(page)) {
	          this.fetchCommentsPage(page);
	        }
	      }

	      const repliesPageBtn = event.target.closest("[data-zc-replies-page]");
	      if (repliesPageBtn) {
	        const commentId = repliesPageBtn.dataset.zcCommentId;
	        const page = parseInt(repliesPageBtn.dataset.zcRepliesPage, 10);
	        if (commentId && !isNaN(page)) {
	          this.fetchRepliesPage(commentId, page);
	        }
	      }

	      if (event.target.closest("[data-zc-theme-view-replies-btn]")) {
	        this.toggleReplies(event);
	      }

	      if (event.target.closest("[data-zc-theme-reply-btn]")) {
	        this.openReplyBox(event);
	      }

	      if (event.target.closest("[data-zc-theme-reply-cancel]")) {
	        this.cancelReply(event);
	      }

	      if (event.target.closest("[data-zc-theme-reply-submit]")) {
	        this.submitReply(event);
	      }
	    });
	  }

	  async submitComment(event) {
	    event.preventDefault();
	    const content = this.encodeHTML(this.contentInput.value.trim());
	    const errorElement = this.form.querySelector('[data-zc-theme-error="comment-empty"]');

	    if (!content) {
	        this.showError(errorElement);
	        return;
	    } else {
	        this.hideError(errorElement);
	    }

	    const body = {
	        entity_id: this.blogId,
	        entity_type: "blog",
	        content,
	        sections: "blog-comments",
	    };

	    const container = this.querySelector("[data-zc-comments-container]");
	    const spinner = this.submitBtn.querySelector("[data-zc-theme-spinner]");

	    if (this.guestCheckbox.checked) body.is_guest_user = true;

	    try {
	        this.submitBtn.disabled = true;
	        spinner.classList.remove("hidden");

	        const res = await zcAdapter.fetch("/comments", {
	          method: "POST",
	          body: JSON.stringify(body),
	        });

	        if (!res.ok) throw new Error("Failed to post comment");

	        const data = await res.json();

	        if (data.sections?.["blog-comments"]) {
	          container.innerHTML = data.sections["blog-comments"];
	          requestAnimationFrame(() => {
	              const firstComment = container.querySelector("[data-zc-comment-id]");
	              if (firstComment) {
	              firstComment.scrollIntoView({ behavior: "smooth", block: "center" });
	              }
	          });
	        }

	        this.contentInput.value = "";
	    } catch (err) {
	        document.querySelector('status-message')?.showError('Failed to submit comment. Please try again.');
	    } finally {
	        this.submitBtn.disabled = false;
	        spinner.classList.add("hidden");
	    }
	  }


	  async fetchCommentsPage(page, { scroll = true } = {}) {
	    const container = this.querySelector("[data-zc-comments-container]");
	    const loader = this.querySelector("[data-zc-theme-page-loader]");

	    try {
	      loader.classList.remove("hidden");
	      container.classList.add("hidden");

	      const url = `/comments?page=${page}&entity_id=${this.blogId}&entity_type=blog&sections=blog-comments`;
	      const res = await zcAdapter.fetch(url);

	      if (!res.ok) throw new Error("Failed to fetch comments page");
	      const data = await res.json();

	      if (data.sections?.["blog-comments"]) {
	        container.innerHTML = data.sections["blog-comments"];
	        this.currentPage = page;

	        if (scroll) {
	          requestAnimationFrame(() => {
	              const firstComment = container.querySelector("[data-zc-comment-id]");
	              if (firstComment) {
	                firstComment.scrollIntoView({ behavior: "smooth", block: "center" });
	              }
	          });
	        }
	      }
	    } catch (err) {
	      document.querySelector('status-message')?.showError('Failed to load comments.');
	    } finally {
	      loader.classList.add("hidden");
	      container.classList.remove("hidden");
	    }
	  }

	  async fetchRepliesPage(commentId, page, { scroll = true } = {}) {
	    const repliesWrapper = document.querySelector(`[data-zc-theme-replies][data-zc-comment-id="${commentId}"]`);
	    if (!repliesWrapper) {
	      return;
	    }

	    const loader = repliesWrapper.querySelector("[data-zc-theme-page-loader]");
	    const repliesContent = repliesWrapper.querySelector("[data-zc-theme-replies-content]");

	    if (!loader || !repliesContent) {
	      document.querySelector('status-message')?.showError('Failed to load replies.');
	      return;
	    }

	    try {
	      loader.classList.remove("hidden");
	      repliesContent.classList.add("hidden");

	      const url = `/comments?page=${page}&entity_id=${this.blogId}&entity_type=blog&root_comment_id=${commentId}&sections=blog-replies`;
	      const res = await zcAdapter.fetch(url);

	      if (!res.ok) throw new Error("Failed to fetch replies page");
	      const data = await res.json();

	      if (data.sections?.["blog-replies"]) {
	        repliesContent.innerHTML = data.sections["blog-replies"];
	        if (scroll) {
	          repliesWrapper.scrollIntoView({ behavior: "smooth", block: "center" });
	        }
	      }
	    } catch (err) {
	      document.querySelector('status-message')?.showError('Failed to load replies.');
	    } finally {
	      loader.classList.add("hidden");
	      repliesContent.classList.remove("hidden");
	    }
	  }

	  toggleReplies(event) {
	    const btn = event.target.closest("[data-zc-theme-view-replies-btn]");
	    const commentId = btn.getAttribute("data-zc-comment-id");
	    const repliesBox = document.querySelector(`[data-zc-theme-replies][data-zc-comment-id="${commentId}"]`);
	    const arrow = btn.querySelector("span");

	    if (!repliesBox) {
	      return;
	    }

	    if (repliesBox.classList.contains("open")) {
	      repliesBox.style.maxHeight = repliesBox.scrollHeight + "px";
	      void repliesBox.offsetHeight;
	      repliesBox.style.maxHeight = "0px";
	      repliesBox.classList.remove("open");
	    } else {
	      repliesBox.style.maxHeight = repliesBox.scrollHeight + "px";
	      repliesBox.classList.add("open");
	      repliesBox.addEventListener("transitionend", () => {
	        if (repliesBox.classList.contains("open")) {
	          repliesBox.style.maxHeight = "none";
	        }
	      }, { once: true });
	    }
	    if (arrow) {
	      arrow.classList.toggle("rotate-180");
	    }
	  }

	  openReplyBox(event) {
	    const btn = event.target.closest("[data-zc-theme-reply-btn]");
	    const commentId = btn.getAttribute("data-zc-comment-id");
	    const replyBox = document.querySelector(`[data-zc-theme-reply-box][data-zc-comment-id="${commentId}"]`);
	    const guestCheckbox = document.querySelector(`[data-zc-theme-reply-guest-checkbox][data-zc-comment-id="${commentId}"]`);
	    const replyContent = document.querySelector(`[data-zc-theme-reply-content][data-zc-comment-id="${commentId}"]`);
	    const errorElement = replyBox.querySelector('[data-zc-theme-error="reply-empty"]');

	    replyContent.addEventListener("input", () => {
	      this.hideError(errorElement);
	    });

	    if (this.currentUser) {
	      guestCheckbox.checked = false;
	    } else {
	      guestCheckbox.checked = true;

	      guestCheckbox.addEventListener("change", () => {
	        if (!guestCheckbox.checked) {
	          const errorElement = replyBox.querySelector('[data-zc-theme-error="reply-login"]');
	          this.showError(errorElement, 5000);
	          guestCheckbox.checked = true;
	        }
	      });
	    }

	    btn.classList.add("hidden");
	    replyBox.classList.remove("hidden");
	  }



	  cancelReply(event) {
	    const btn = event.target.closest("[data-zc-theme-reply-cancel]");
	    const commentId = btn.getAttribute("data-zc-comment-id");
	    const replyBox = document.querySelector(`[data-zc-theme-reply-box][data-zc-comment-id="${commentId}"]`);
	    const replyBtn = document.querySelector(`[data-zc-theme-reply-btn][data-zc-comment-id="${commentId}"]`);
	    replyBox.classList.add("hidden");
	    replyBtn.classList.remove("hidden");
	  }

	  async submitReply(event) {
	    const btn = event.target.closest("[data-zc-theme-reply-submit]");
	    const commentId = btn.getAttribute("data-zc-comment-id");
	    const replyContent = document.querySelector(`[data-zc-theme-reply-content][data-zc-comment-id="${commentId}"]`);
	    const guestCheckbox = document.querySelector(`[data-zc-theme-reply-guest-checkbox][data-zc-comment-id="${commentId}"]`);
	    const replyBtn = document.querySelector(`[data-zc-theme-reply-btn][data-zc-comment-id="${commentId}"]`);
	    const replyBox = document.querySelector(`[data-zc-theme-reply-box][data-zc-comment-id="${commentId}"]`);
	    const replySubmit = document.querySelector(`[data-zc-theme-reply-submit][data-zc-comment-id="${commentId}"]`);
	    const spinner = replySubmit.querySelector("[data-zc-theme-spinner]");
	    const errorElement = replyBox.querySelector('[data-zc-theme-error="reply-empty"]');

	    const content = this.encodeHTML(replyContent.value.trim());
	    if (!content) {
	        this.showError(errorElement);
	        return;
	    } else {
	        this.hideError(errorElement);
	    }

	    const body = {
	        entity_id: this.blogId,
	        entity_type: "blog",
	        content,
	        root_comment_id: commentId,
	        sections: "blog-replies",
	    };

	    if (guestCheckbox.checked) body.is_guest_user = true;

	    try {
	        replySubmit.disabled = true;
	        if (spinner) spinner.classList.remove("hidden");

	        const res = await zcAdapter.fetch("/comments", {
	          method: "POST",
	          body: JSON.stringify(body),
	        });

	        if (!res.ok) throw new Error("Failed to post reply");

	        await this.fetchRepliesPage(commentId, 1, { scroll: false });

	        const viewRepliesBtn = document.querySelector(`[data-zc-theme-view-replies-btn][data-zc-comment-id="${commentId}"]`);
	        if (viewRepliesBtn) {
	          viewRepliesBtn.classList.remove("hidden");
	          const countEl = viewRepliesBtn.querySelector("[data-zc-replies-count]");
	          if (countEl) {
	            const current = parseInt(countEl.textContent, 10) || 0;
	            countEl.textContent = current + 1;
	          }
	        }

	        const repliesWrapper = document.querySelector(`[data-zc-theme-replies][data-zc-comment-id="${commentId}"]`);
	        if (repliesWrapper && !repliesWrapper.classList.contains("open")) {
	          requestAnimationFrame(() => {
	            repliesWrapper.style.maxHeight = repliesWrapper.scrollHeight + "px";
	            repliesWrapper.classList.add("open");
	            repliesWrapper.addEventListener("transitionend", () => {
	              if (repliesWrapper.classList.contains("open")) {
	                repliesWrapper.style.maxHeight = "none";
	              }
	            }, { once: true });
	            const arrow = document.querySelector(`[data-zc-theme-view-replies-btn][data-zc-comment-id="${commentId}"]`)?.querySelector("span");
	            if (arrow) {
	              arrow.classList.add("rotate-180");
	            }
	          });
	        }

	        replyContent.value = "";
	        replyBox.classList.add("hidden");
	        replyBtn.classList.remove("hidden");
	        guestCheckbox.checked = false;
	    } catch (err) {
	        document.querySelector('status-message')?.showError('Failed to submit reply. Please try again.');
	    } finally {
	        replySubmit.disabled = false;
	        if (spinner) spinner.classList.add("hidden");
	    }
	  }
	}
	if (!customElements.get('blog-comments-replies')) {
	  customElements.define('blog-comments-replies', BlogComments);
	}
})();
