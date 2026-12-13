(() => {
	class PaginationBar extends HTMLElement {
	    constructor() {
	        super();
	        this.previousBtn = this.querySelector('[data-zc-theme-previous-page]');
	        this.nextBtn = this.querySelector('[data-zc-theme-next-page]');
	        this.perPageContainer = this.querySelector('[data-zc-theme-per-page-container]');
	        this.perPageToggle = this.querySelector('[data-zc-theme-per-page-toggle]');
	        this.perPageList = this.querySelector('[data-zc-theme-page-list]');
	        this.paginationPages = this.querySelectorAll('[data-zc-theme-pagination-page]');
	    }

	    connectedCallback() {
	        this.previousBtn?.addEventListener('click', (e) => this.onChangePage(e, 'previous'));
	        this.nextBtn?.addEventListener('click', (e) => this.onChangePage(e, 'next'));

	        const urlParams = new URLSearchParams(window.location.search);
	        const perPage = urlParams.get('per_page') || '20';

	        if (this.perPageContainer) {
	            this.perPageContainer.querySelector('button > span').innerText = `${perPage} per page`;
	        }

	        this.bindPerPageDropdown();

	        this.paginationPages.forEach((pageBtn) => {
	            pageBtn.addEventListener('click', () => {
	                this.updateUrl({
	                    page: 1,
	                    per_page: pageBtn.innerText
	                });
	            });
	        });

	        document.querySelectorAll('[data-zc-theme-page]').forEach(btn => {
	            btn.addEventListener('click', () => {
	                this.updateUrl({
	                    page: btn.dataset.zcThemePage,
	                    per_page: urlParams.get("per_page") || "20",
	                });
	            });
	        });
	    }

	    bindPerPageDropdown() {
	        if (!this.perPageToggle || !this.perPageList) return;

	        this.perPageToggle.addEventListener('click', (e) => {
	            e.stopPropagation();
	            this.togglePerPage();
	        });

	        this.perPageToggle.addEventListener('keydown', (e) => {
	            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
	                e.preventDefault();
	                this.openPerPage();
	                this.focusPerPageOption(e.key === 'ArrowDown' ? 0 : -1);
	            } else if (e.key === 'Escape' && !this.perPageList.classList.contains('hidden')) {
	                this.closePerPage();
	            }
	        });

	        this.paginationPages.forEach((option, idx) => {
	            option.addEventListener('keydown', (e) => {
	                if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
	                    e.preventDefault();
	                    option.click();
	                } else if (e.key === 'Escape') {
	                    this.closePerPage();
	                    this.perPageToggle.focus();
	                } else if (e.key === 'ArrowDown') {
	                    e.preventDefault();
	                    this.focusPerPageOption(Math.min(idx + 1, this.paginationPages.length - 1));
	                } else if (e.key === 'ArrowUp') {
	                    e.preventDefault();
	                    if (idx === 0) {
	                        this.perPageToggle.focus();
	                    } else {
	                        this.focusPerPageOption(idx - 1);
	                    }
	                }
	            });
	        });

	        document.addEventListener('click', (e) => {
	            if (!this.perPageContainer.contains(e.target) && !this.perPageList.classList.contains('hidden')) {
	                this.closePerPage();
	            }
	        });

	        document.addEventListener('focusin', (e) => {
	            if (this.perPageList.classList.contains('hidden')) return;
	            if (this.perPageContainer.contains(e.target)) return;
	            this.closePerPage();
	        });
	    }

	    openPerPage() {
	        this.perPageList.classList.remove('hidden');
	        this.perPageToggle.setAttribute('aria-expanded', 'true');
	    }

	    closePerPage() {
	        this.perPageList.classList.add('hidden');
	        this.perPageToggle.setAttribute('aria-expanded', 'false');
	    }

	    togglePerPage() {
	        if (this.perPageList.classList.contains('hidden')) {
	            this.openPerPage();
	        } else {
	            this.closePerPage();
	        }
	    }

	    focusPerPageOption(index) {
	        if (this.paginationPages.length === 0) return;
	        const target = index === -1 ? this.paginationPages[this.paginationPages.length - 1] : this.paginationPages[index];
	        target?.focus();
	    }

	    updateUrl(updates) {
	        const params = new URLSearchParams(window.location.search);

	        Object.entries(updates).forEach(([key, val]) => {
	            params.set(key, val);
	        });

	        window.location.search = params.toString();
	    }

	    onChangePage(event, direction) {
	        const urlParams = new URLSearchParams(window.location.search);
	        const perPage = urlParams.get('per_page') || '20';

	        const totalPages = Number(event.target.dataset.zcThemeTotalPages);
	        const currentPage = Number(event.target.dataset.zcThemeCurrentPage);

	        let targetPage = currentPage;

	        if (direction === 'previous' && currentPage > 1) {
	            targetPage--;
	        } else if (direction === 'next' && currentPage < totalPages) {
	            targetPage++;
	        } else {
	            return;
	        }

	        this.updateUrl({ page: targetPage, per_page: perPage });
	    }
	}
	if (!customElements.get('pagination-bar')) {
	  customElements.define('pagination-bar', PaginationBar);
	}
})();
