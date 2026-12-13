import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class ProductSort extends HTMLElement {
	  constructor() {
	    super();
	  }

	  connectedCallback() {
	    this.init();
	  }

	  init() {

	    this.sortParamName = this.getAttribute("param-name");
	    this.dropdown = this.querySelector("drop-down");
	    this.dropdownButton = this.dropdown?.querySelector("[data-zc-theme-dropdown-button]");
	    this.dropdownMenu = this.dropdown?.querySelector("[data-zc-theme-dropdown-menu]");
	    this.dropdownToggler = this.dropdownButton?.querySelector("[data-zc-theme-dropdown-toggler]");
	    this.label = this.dropdownButton?.querySelector("[data-zc-theme-dropdown-label]");

	    if (!this.dropdownButton || !this.dropdownMenu) return;

	    this.bindEvents();
	  }

	  bindEvents() {
	    this.dropdownButton.addEventListener("click", (e) => {
	      e.stopPropagation();
	      this.toggleMenu();
	    });

	    this.dropdownButton.addEventListener("keydown", (e) => {
	      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
	        e.preventDefault();
	        if (this.dropdownMenu.classList.contains("hidden")) {
	          this.openMenu();
	        }
	        this.focusOption(e.key === "ArrowDown" ? 0 : -1);
	      } else if (e.key === "Escape" && !this.dropdownMenu.classList.contains("hidden")) {
	        this.closeMenu();
	      }
	    });

	    const options = this.dropdownMenu.querySelectorAll("li");
	    options.forEach((option, idx) => {
	      option.addEventListener("click", async (e) => {
	        e.stopPropagation();
	        await this.selectOption(option);
	      });

	      option.addEventListener("keydown", async (e) => {
	        if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
	          e.preventDefault();
	          await this.selectOption(option);
	        } else if (e.key === "Escape") {
	          this.closeMenu();
	          this.dropdownButton.focus();
	        } else if (e.key === "ArrowDown") {
	          e.preventDefault();
	          this.focusOption(Math.min(idx + 1, options.length - 1));
	        } else if (e.key === "ArrowUp") {
	          e.preventDefault();
	          if (idx === 0) {
	            this.dropdownButton.focus();
	          } else {
	            this.focusOption(idx - 1);
	          }
	        }
	      });
	    });

	    document.addEventListener("click", (e) => {
	      if (!this.contains(e.target) && !this.dropdownMenu.classList.contains("hidden")) {
	        this.closeMenu();
	      }
	    });
	  }

	  openMenu() {
	    this.dropdownMenu.classList.remove("hidden");
	    this.dropdownToggler?.classList.add("rotate-180");
	    this.dropdownButton.setAttribute("aria-expanded", "true");
	  }

	  closeMenu() {
	    this.dropdownMenu.classList.add("hidden");
	    this.dropdownToggler?.classList.remove("rotate-180");
	    this.dropdownButton.setAttribute("aria-expanded", "false");
	  }

	  toggleMenu() {
	    if (this.dropdownMenu.classList.contains("hidden")) {
	      this.openMenu();
	    } else {
	      this.closeMenu();
	    }
	  }

	  focusOption(index) {
	    const options = this.dropdownMenu.querySelectorAll("li");
	    if (options.length === 0) return;
	    const target = index === -1 ? options[options.length - 1] : options[index];
	    target?.focus();
	  }

	  async selectOption(option) {
	    const sortValue = option.getAttribute("value");
	    if (!sortValue) return;

	    if (this.label) this.label.textContent = option.textContent.trim();

	    const url = new URL(window.location.href);
	    url.searchParams.set(this.sortParamName, sortValue);
	    window.history.replaceState({}, "", url);

	    await this.fetchSortedProducts(url.toString());

	    this.closeMenu();
	    this.dropdownButton.focus();
	  }

	  async fetchSortedProducts(url) {
	    const productListPage = document.querySelector("[data-zc-theme-product-list]");
	    const sortContainer = document.querySelector("[data-zc-theme-sort-container]");
	    const loader = document.querySelector("[data-zc-theme-page-loader]");

	    if (!productListPage) return;

	    try {
	      if (loader) loader.classList.remove("hidden");

	      const response = await zcAdapter.fetch(url);
	      if (!response.ok) throw new Error("Failed to fetch sorted products");

	      const html = await response.text();
	      const doc = new DOMParser().parseFromString(html, "text/html");

	      const newProductListPage = doc.querySelector("[data-zc-theme-product-list]");
	      if (newProductListPage) {
	        productListPage.innerHTML = newProductListPage.innerHTML;
	        if (typeof window.zcDispatchProductListingLoad === 'function') {
	          window.zcDispatchProductListingLoad(true, {
	            url: url,
	            gridId: 'productList',
	            productCount: window.zcCountProductListingCards
	              ? window.zcCountProductListingCards(productListPage)
	              : productListPage.querySelectorAll("[data-zc-theme-product-card]").length,
	            source: 'product-sort',
	          });
	        }
	        if (window.zcCustomerPriceList && typeof window.zcCustomerPriceList.refresh === "function") {
	          window.zcCustomerPriceList.refresh({ root: productListPage, productListOnly: true });
	        }
	      } else if (typeof window.zcDispatchProductListingLoad === 'function') {
	        window.zcDispatchProductListingLoad(false, {
	          url: url,
	          gridId: 'productList',
	          reason: 'missing-grid',
	          source: 'product-sort',
	        });
	      }

	      const newSortContainer = doc.querySelector("[data-zc-theme-sort-container]");
	      if (sortContainer && newSortContainer) {
	        sortContainer.innerHTML = newSortContainer.innerHTML;
	      }

	      this.reinitialize();
	    } catch (err) {
	      if (typeof window.zcDispatchProductListingLoad === 'function') {
	        window.zcDispatchProductListingLoad(false, {
	          url: url,
	          gridId: 'productList',
	          message: err && err.message ? String(err.message) : 'fetch-failed',
	          source: 'product-sort',
	        });
	      }
	      document.querySelector('status-message')?.showError('Failed to sort products. Please try again.');
	    } finally {
	      if (loader) loader.classList.add("hidden");
	    }
	  }

	  reinitialize() {
	    const newSortComponent = document.querySelector("product-sort");
	    if (newSortComponent) {
	      newSortComponent.init();
	    }
	  }
	}
	if (!customElements.get('product-sort')) {
	  customElements.define('product-sort', ProductSort);
	}
})();
