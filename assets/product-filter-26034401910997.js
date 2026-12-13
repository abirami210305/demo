import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class ProductFilter extends HTMLElement {
	  constructor() {
	    super();
	    this.filterData = [];

	    const filtersArray = document.querySelector("script[data-zc-theme-filter-data]");
	    if (filtersArray) {
	      try {
	        this.filterData = JSON.parse(filtersArray.textContent);
	      } catch (e) {
	        document.querySelector('status-message')?.showError('Failed to load filters.');
	      }
	    }
	  }

	  connectedCallback() {
	    this.params = new URLSearchParams(window.location.search);
	    this.applyButton = this.querySelector("[data-zc-theme-apply-button]");
	    this.filterContainer = this.querySelector("[data-zc-theme-filter-container]");
	    this.priceRangeRadios = this.querySelectorAll("[data-zc-theme-price]");
	    this.attributeSelector = this.querySelectorAll("[data-zc-theme-apply-filter-btn]");
	    this.priceFilterContainer = this.querySelector("[data-zc-theme-main-filter-values]");
	    this.filterLabels = this.querySelectorAll("[data-zc-theme-filter-label]");
	    this.checkboxes = this.querySelectorAll('input[type="checkbox"]');
	    this.customSection = this.querySelector("[data-zc-theme-custom-section]");
	    this.customPriceHolder = this.querySelector("[data-zc-theme-custom-price-holder]");
	    this.filteredTagContainer = this.querySelector("[data-zc-theme-filtered-tag-container]");
	    this.activeFilter = document.querySelector("[data-zc-theme-active-filters]");
	    this.openFilterBtn = document.querySelector("[data-zc-theme-icon-filter]");
	    this.closeFilterBtn = document.querySelector("[data-zc-theme-close-filter]");
	    this.activeTagContainer = document.querySelector("[data-zc-theme-tag-container]");
	    this.clearFilter = document.querySelector("[data-zc-theme-clear-filter]");
	    this.customRadioInput = this.querySelector("[data-zc-theme-custom-price-radio]");
	    this.customRadioSection = this.querySelector("[data-zc-theme-custom-radio-section]");
	    this.customMinInput = this.querySelector("[data-zc-theme-min-input]");
	    this.customMaxInput = this.querySelector("[data-zc-theme-max-input]");

	    const filterParamNames = this.filterData?.flatMap(f => f.active_values?.map(v => v.param_name)) ?? [];
	    const hasActiveFilters = Array.from(this.params.keys()).some(param => filterParamNames.includes(param));

	    if (hasActiveFilters) {
	      this.filteredTagContainer?.querySelector("p")?.classList.add("hidden");
	      this.activeFilter?.classList.remove("hidden");
	    }

	    this.attachEventListeners();

	    this.restoreCustomPriceFromURL();

	    this.syncUIWithURL();

	    window.addEventListener("popstate", this.handlePopState);
	    window.addEventListener("resize",this.onScreenSizeChange);
	  }


	  onScreenSizeChange = () => {
	    this.filterContainer?.classList.remove('slide-out');
	  }

	  attachEventListeners() {
	    this.priceRangeRadios.forEach(radio => {
	      const isCustom = radio.hasAttribute("data-zc-theme-custom-price");
	      radio.addEventListener("change", isCustom ? () => {
	        this.radio = radio;
	        this.showCustomSection();
	      } : this.onRadioChange);
	    });

	    this.attributeSelector.forEach(button => {
	      button.addEventListener("click", this.onAttributeChange);
	    });

	    this.checkboxes.forEach(checkbox => {
	      checkbox.addEventListener("change", this.onCheckboxChange);
	    });

	    this.openFilterBtn?.addEventListener("click", () => {
	      this.filterContainer?.classList.remove("hidden", "slide-out");
	      this.filterContainer?.classList.add("slide-in");
	      document.body.style.overflow = "hidden";
	    });

	    this.closeFilterBtn?.addEventListener("click", () => {
	      this.filterContainer?.classList.remove("slide-in");
	      this.filterContainer?.classList.add("slide-out");
	      setTimeout(() => this.filterContainer?.classList.add("hidden"), 500);
	      document.body.style.overflow = "";
	    });

	    this.clearFilter?.addEventListener("click", this.onClearFilter);

	    this.filterLabels.forEach(label => {
	      label.addEventListener("click", (event) => {
	        const filterGroup = event.target.closest("[data-zc-theme-filter]");
	        const items = filterGroup?.querySelector("[data-zc-theme-filter-items]");
	        if (items) {
	          items.classList.toggle("hidden");
	          const expanded = !items.classList.contains("hidden");
	          label.setAttribute("aria-expanded", expanded ? "true" : "false");
	        }
	      });
	    });

	    this.applyButton?.addEventListener("click", (event) => {
	      event.preventDefault();
	      this.onApplyCustomPrice();
	    });
	  }

	  handlePopState = () => {
	    this.syncUIWithURL();
	    this.fetchFilteredProducts();
	  }

	  onRadioChange = (event) => {
	    const input = event.target;
	    const param = input.getAttribute("data-zc-theme-param");
	    const value = input.checked ? input.value : null;
	    const isCustom = input.hasAttribute("data-zc-theme-custom-price");
	    if (!isCustom) {
	      if(this.customMinInput) this.customMinInput.value = "";
	      if(this.customMaxInput) this.customMaxInput.value = "";
	      this.customSection?.classList.add("hidden");
	      this.customRadioSection?.classList.remove("hidden");
	      if(this.customRadioInput) {
	        this.customRadioInput.checked = false;
	        this.customRadioInput.setAttribute("data-zc-theme-is-manual", "false");
	      }
	      this.params.delete(param);
	      window.history.replaceState({}, '', `${location.pathname}?${this.params.toString()}`);
	    }
	    this.updateURLParam(param, value);
	    this.updateFilterVisualStyles();
	    this.syncUIWithURL();
	    this.fetchFilteredProducts();
	  }

	  onAttributeChange = (event) => {
	    const button = event.currentTarget;
	    const param = button.getAttribute("data-zc-theme-param");
	    const value = button.getAttribute("data-zc-theme-value");
	    if (param && value) {
	      this.updateURLParam(param,value);
	      this.syncUIWithURL();
	      this.fetchFilteredProducts();
	    }
	  }

	  onCheckboxChange = (event) => {
	    const checkbox = event.target;
	    const param = checkbox.getAttribute("data-zc-theme-param");
	    const value = checkbox.value;
	    this.onFilterChanges(param, value);
	  }

	  onApplyCustomPrice = async() => {
	    const min = this.customMinInput.value.trim();
	    const max = this.customMaxInput.value.trim();
	    const errorEl = this.querySelector("[data-zc-theme-price-error]");
	    const labelEl = this.querySelector("[data-zc-theme-custom-price-label]");
	    if (errorEl) errorEl.textContent = "";
	    if (isNaN(min) || isNaN(max) || !min || !max || Number(min) >= Number(max)) {
	      errorEl.textContent = "Please enter a valid price range.";
	      setTimeout(() => errorEl.textContent = "", 5000);
	      return;
	    }
	    const param = this.customRadioInput?.getAttribute("data-zc-theme-param");
	    const value = `${min}-${max}`;
	    this.customRadioInput.value = value;
	    this.customRadioInput.checked = true;
	    this.customRadioInput.setAttribute("data-zc-theme-is-manual", "true");

	    let formattedLabel = null;

	    this.filterData.forEach(filter => {
	        filter.active_values?.forEach(active => {
	            if (active.param_name === param && active.value === value) {
	                formattedLabel = active.formatted_value;
	            }
	        });
	    });

	    labelEl.textContent = formattedLabel;
	    this.updateURLParam(param, value);
	    this.customSection?.classList.add("hidden");
	    this.updateFilterVisualStyles();
	    this.syncUIWithURL();
	    await this.fetchFilteredProducts();
	  }

	  renderCustomPriceRadio = (value, name, param) => {
	    const inputEl = this.querySelector("[data-zc-theme-custom-input-element]");
	    const labelEl = this.querySelector("[data-zc-theme-custom-price-label]");
	    const [min, max] = value.split("-");
	    if (!min || !max || isNaN(min) || isNaN(max)) return;

	    inputEl.setAttribute('data-zc-theme-param', param);
	    inputEl.value = value;
	    inputEl.checked = true;
	    labelEl.textContent = name;
	    inputEl.addEventListener("change", this.onRadioChange.bind);
	    this.customPriceHolder.classList.remove("hidden");
	  }

	  updateURLParam = (param, value, options = { pushState: true, replace: false }) => {
	    const url = new URL(window.location);

	    if (Array.isArray(value)) {
	      url.searchParams.delete(param);
	      value.forEach(val => url.searchParams.append(param, val));
	    } else if (value !== null && value !== undefined) {
	      url.searchParams.set(param, value);
	    } else {
	      url.searchParams.delete(param);
	    }

	    const newUrl = url.toString();

	    if (options.pushState) {
	      window.history.pushState({}, '', newUrl);
	    } else if (options.replace) {
	      window.history.replaceState({}, '', newUrl);
	    }
	    return url;
	  }

	  restoreCustomPriceFromURL = () => {
	    const customPriceParam = this.customRadioInput?.getAttribute("data-zc-theme-param");
	    const customPriceValue = this.params.get(customPriceParam);
	    const customRadioSection = this.querySelector("[data-zc-theme-custom-radio-section]");

	    if (customPriceParam && customPriceValue && customPriceValue.includes("-")) {
	      const [min, max] = customPriceValue.split("-");
	      if (!isNaN(min) && !isNaN(max)) {
	        this.customSection?.classList.remove("hidden");
	        customRadioSection.classList.add("hidden");
	        this.renderCustomPriceRadio(customPriceValue, `Custom Rs.${min} - Rs.${max}`, customPriceParam);
	        if (this.customMinInput) this.customMinInput.value = min;
	        if (this.customMaxInput) this.customMaxInput.value = max;
	      }
	    }
	  }

	  showCustomSection = () => {
	    if (this.radio?.checked) {
	      this.customRadioSection?.classList.add("hidden");
	      this.customSection?.classList.remove("hidden");
	      if (this.customMinInput) this.customMinInput.value = "";
	      if (this.customMaxInput) this.customMaxInput.value = "";
	    } else {
	      this.customRadioSection?.classList.remove("hidden");
	      this.customSection?.classList.add("hidden");
	    }
	  }

	  onFilterChanges = async(param, value) => {
	    const values = this.params.getAll(param);
	    let newValues;

	    if (value !== null && value !== undefined) {
	      newValues = values.includes(value)
	        ? values.filter(v => v !== value)
	        : [...values, value];
	      this.updateURLParam(param, newValues);
	    } else {
	      this.updateURLParam(param, null);
	    }

	    if (param === this.customRadioInput?.getAttribute("data-zc-theme-param")) {
	    const customValue = `${this.customMinInput?.value}-${this.customMaxInput?.value}`;
	      if (value === customValue) {
	        this.customRadioInput.checked = false;
	        this.customSection?.classList.add("hidden");
	        this.customRadioSection?.classList.remove("hidden");
	      }
	    }
	    this.syncUIWithURL();
	    await this.fetchFilteredProducts();
	  }

	  onClearFilter = async () => {
	    const url = new URL(window.location);
	    url.search = ""; 
	    window.history.pushState({}, '', url.toString());
	  
	    this.customSection?.classList.add("hidden");
	    this.customRadioSection?.classList.remove('hidden');

	    if (this.customMinInput) this.customMinInput.value = "";
	    if (this.customMaxInput) this.customMaxInput.value = "";

	    this.syncUIWithURL();
	    await this.fetchFilteredProducts();
	  }


	  syncUIWithURL = () => {
	    this.params = new URLSearchParams(window.location.search);

	    this.checkboxes.forEach(checkbox => {
	      const param = checkbox.getAttribute("data-zc-theme-param");
	      const values = this.params.getAll(param);
	      checkbox.checked = values.includes(checkbox.value);
	    });

	    this.priceRangeRadios.forEach(radio => {
	      const param = radio.getAttribute("data-zc-theme-param");
	      radio.checked = this.params.get(param) === radio.value;
	    });

	    const customPriceParam = this.customRadioInput?.getAttribute("data-zc-theme-param");
	    const customPriceValue = this.params.get(customPriceParam);

	    const isPredefined = Array.from(this.priceRangeRadios).some(radio => {
	      const param = radio.getAttribute("data-zc-theme-param");
	      const value = radio.value;
	      const isCustom = radio.hasAttribute("data-zc-theme-custom-price");

	      return param === customPriceParam && value === customPriceValue && !isCustom;
	    });
	  
	    const isManual = this.customRadioInput?.getAttribute("data-zc-theme-is-manual") === "true";

	    if (customPriceValue?.includes("-") && (!isPredefined || isManual)) {
	      this.restoreCustomPriceFromURL();
	    } else {
	      this.customPriceHolder?.classList.add("hidden");
	    }

	    this.updateFilterVisualStyles();
	    this.showFilteredValues(this.filterData);
	  }
	  
	  updateFilterVisualStyles = () => {
	    const toggleLabelStyles = (input) => {
	      if (input.hasAttribute("data-zc-theme-custom-input-element")) return;
	      const inputId = input.id;
	      const label = this.querySelector(`label[for="${inputId}"]`);
	      const tickIcon = label?.querySelector("span");

	      if (!label) return;

	      if (input.checked) {
	        label.classList.remove("border-2", "border-color");
	        label.classList.add("bg-black", "border-none");
	        tickIcon?.classList.remove("hidden");
	        tickIcon?.classList.add("block");
	      } else {
	        label.classList.remove("bg-black", "border-none");
	        label.classList.add("border-2", "border-color");
	        tickIcon?.classList.remove("block");
	        tickIcon?.classList.add("hidden");
	      }
	    };

	    this.checkboxes.forEach(toggleLabelStyles);
	    this.priceRangeRadios.forEach(toggleLabelStyles);
	  }

	  showFilteredValues = (filterData) => {
	    if (!this.activeTagContainer) return;

	    let hasTags = false;
	    this.activeTagContainer.innerHTML = "";


	    filterData.forEach(filter => {
	      filter.active_values?.forEach(activeVal => {
	        const param = activeVal.param_name;
	        const value = activeVal.value;
	        const label = activeVal.name;

	        const urlValues = this.params.getAll(param);

	        if (urlValues.includes(value)) {
	          const tag = this.createFilterTag(label, () => this.onFilterChanges(param, value));
	          this.activeTagContainer.appendChild(tag);
	          hasTags = true;
	        }
	      });
	    });

	    this.filteredTagContainer?.querySelector("p")?.classList.toggle("hidden", hasTags);
	    this.activeFilter?.classList.toggle("hidden", !hasTags);
	  }

	  createFilterTag = (label, onRemoveCallback) => {
	    const tag = document.createElement("div");
	    tag.className = "filter-tag";

	    const spanLabel = document.createElement("span");
	    spanLabel.className = "filter-tag-label";
	    spanLabel.textContent = label;

	    const closeBtn = document.createElement("span");
	    closeBtn.className = "filter-tag-close";
	    closeBtn.innerHTML = `
	      <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
	        <path d="M1.4 14L0 12.6 5.6 7 0 1.4 1.4 0 7 5.6 12.6 0 14 1.4 8.4 7 14 12.6 12.6 14 7 8.4 1.4 14Z" fill="#000"/>
	      </svg>
	    `;
	    closeBtn.addEventListener("click", onRemoveCallback);

	    tag.appendChild(spanLabel);
	    tag.appendChild(closeBtn);
	    return tag;
	  }

	  fetchFilteredProducts = async() => {
	    const productListPage = document.querySelector("[data-zc-theme-product-list]");
	    const loader = document.querySelector("[data-zc-theme-page-loader]");

	    try {
	      if (loader) loader.classList.remove("hidden");

	      const response = await zcAdapter.fetch(window.location.href);
	      if (!response.ok) throw new Error("Fetch failed");
	      const html = await response.text();

	      const doc = new DOMParser().parseFromString(html, "text/html");
	      const newProductListPage = doc.querySelector("[data-zc-theme-product-list]");
	      const newFilterDataScript = doc.querySelector("script[data-zc-theme-filter-data]");

	      if (newProductListPage) {
	        productListPage.innerHTML = newProductListPage.innerHTML;
	        if (typeof window.zcDispatchProductListingLoad === 'function') {
	          window.zcDispatchProductListingLoad(true, {
	            url: window.location.href,
	            gridId: 'productList',
	            productCount: window.zcCountProductListingCards
	              ? window.zcCountProductListingCards(productListPage)
	              : productListPage.querySelectorAll("[data-zc-theme-product-card]").length,
	            source: 'product-filter',
	          });
	        }
	        if (window.zcCustomerPriceList && typeof window.zcCustomerPriceList.refresh === "function") {
	          window.zcCustomerPriceList.refresh({ root: productListPage, productListOnly: true });
	        }
	      } else if (typeof window.zcDispatchProductListingLoad === 'function') {
	        window.zcDispatchProductListingLoad(false, {
	          url: window.location.href,
	          gridId: 'productList',
	          reason: 'missing-grid',
	          source: 'product-filter',
	        });
	      }

	      if (newFilterDataScript) {
	        try {
	          this.filterData = JSON.parse(newFilterDataScript.textContent);
	        } catch (e) {
	          document.querySelector('status-message')?.showError('Failed to update filters.');
	        }
	      }
	      this.showFilteredValues(this.filterData);
	    } catch (err) {
	      if (typeof window.zcDispatchProductListingLoad === 'function') {
	        window.zcDispatchProductListingLoad(false, {
	          url: window.location.href,
	          gridId: 'productList',
	          message: err && err.message ? String(err.message) : 'fetch-failed',
	          source: 'product-filter',
	        });
	      }
	      document.querySelector('status-message')?.showError('Failed to load filtered products.');
	    } finally {
	      if (loader) loader.classList.add("hidden");
	    }
	  }

	  removeEventListeners = () => {
	    this.checkboxes.forEach(checkbox => {
	      checkbox.removeEventListener("change", this.onCheckboxChange);
	    });

	    this.priceRangeRadios.forEach(radio => {
	      const isCustom = radio.hasAttribute("data-zc-theme-custom-price");
	      if (isCustom) {
	        radio.removeEventListener("change", this.showCustomSection);
	      } else {
	        radio.removeEventListener("change", this.onRadioChange);
	      }
	    });

	    this.applyButton?.removeEventListener("click", this.onApplyCustomPrice);

	    this.attributeSelector.forEach(button => {
	      button.removeEventListener("click", this.onAttributeChange);
	    });
	    this.filterLabels.forEach(label => {
	      label.removeEventListener("click", this._onLabelClick);
	    });
	    this.openFilterBtn?.removeEventListener("click", this._onOpenFilter);
	    this.closeFilterBtn?.removeEventListener("click", this._onCloseFilter);

	    window.removeEventListener("popstate", this.handlePopState);

	    this.clearFilter?.removeEventListener("click", this.onClearFilter);
	  }

	  disconnectedCallback() {
	    this.removeEventListeners();
	  }
	}
	if (!customElements.get('product-filter')) {
	  customElements.define('product-filter', ProductFilter);
	}
})();
