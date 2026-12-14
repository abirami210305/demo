(() => {

	class VariantRadios extends HTMLElement {
	  constructor() {
	    super();
	    this.variantElements = this.querySelectorAll('[data-zc-theme-variant]');
	    this.inputVariantId = document.querySelector('[name="variant_id"]');
	    this.addToCartBtn = document.querySelector('[data-zc-add-to-cart]');
	    this.outOfStockBtn = document.querySelector('[data-zc-out-of-stock]');
	    this.quantityCounterComponent = document.querySelector('[data-zc-quantity-counter-container]');
	  
	  }

	  connectedCallback() {
	    const container = this.closest('[data-zc-theme-quick-view]') || this.closest('[data-zc-product-detail-page]');
	    this.addToCartComponent = container.querySelector('add-to-cart');
	    this.formElement = this.addToCartComponent?.querySelector('[data-zc-theme-product-form]');
	    this.quickViewPage = this.formElement?.getAttribute('data-zc-theme-product-quick-view');
	    this.inputVariantId = this.formElement?.querySelector('[name="variant_id"]');
	    if(this.quickViewPage){
	      this.addToCartBtn = this.formElement?.querySelector('[data-zc-theme-quick-view-cart]');
	      this.outOfStockBtn = this.formElement?.querySelector('[data-zc-theme-quick-view-out-of-stock]');
	      this.quantityCounterComponent = container.querySelector('[data-zc-theme-quick-view-counter]');
	    }
	    else{
	      this.addToCartBtn = this.formElement?.querySelector('[data-zc-add-to-cart]');
	      this.outOfStockBtn = this.formElement?.querySelector('[data-zc-out-of-stock]');
	      this.quantityCounterComponent = container.querySelector('[data-zc-product-detail-counter]');
	    }
	    this.currencySymbol = this.getCurrencySymbol();
	    const quoteContainer = this.closest('[data-zc-theme-quick-view]') || this.closest('[data-zc-product-detail-page]');
	    this.keepQuantityForQuote = Boolean(quoteContainer?.querySelector('request-quote'));

	    this.variantElements.forEach(variant => {
	      variant.addEventListener('click', this.variantDropdownShow);
	      variant.addEventListener('keydown', this.variantToggleKeydown);
	    });

	    this.variantOptions = this.querySelectorAll('[data-zc-theme-variant-option]');
	    this.variantOptions.forEach(option => {
	      option.addEventListener('click', this.selectedOption);
	      option.addEventListener('keydown', this.variantOptionKeydown);
	    });

	    const currentVariant = this.getCurrentVariant();
	    this.updatePriceInUi(currentVariant);

	    document.addEventListener('click', this.handleClickOutside);
	  }

	  disconnectedCallback() {
	    this.variantElements.forEach(variant => {
	      variant.removeEventListener('click', this.variantDropdownShow);
	      variant.removeEventListener('keydown', this.variantToggleKeydown);
	    });

	    this.variantOptions.forEach(option => {
	      option.removeEventListener('click', this.selectedOption);
	      option.removeEventListener('keydown', this.variantOptionKeydown);
	    });

	    document.removeEventListener('click', this.handleClickOutside);
	  }

	  variantToggleKeydown = (event) => {
	    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
	      event.preventDefault();
	      this.variantDropdownShow(event);
	      const variant = event.currentTarget;
	      const expanded = !variant.querySelector('[data-zc-theme-options-list]').classList.contains('hidden');
	      variant.setAttribute('aria-expanded', expanded ? 'true' : 'false');
	      if (expanded) {
	        const firstOption = variant.querySelector('[data-zc-theme-variant-option]');
	        firstOption?.focus();
	      }
	    } else if (event.key === 'Escape') {
	      this.hideAllDropdowns();
	      event.currentTarget.setAttribute('aria-expanded', 'false');
	    }
	  };

	  variantOptionKeydown = (event) => {
	    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
	      event.preventDefault();
	      this.selectedOption(event);
	      const variant = event.currentTarget.closest('[data-zc-theme-variant]');
	      this.hideAllDropdowns();
	      variant?.setAttribute('aria-expanded', 'false');
	      variant?.focus();
	    } else if (event.key === 'Escape') {
	      const variant = event.currentTarget.closest('[data-zc-theme-variant]');
	      this.hideAllDropdowns();
	      variant?.setAttribute('aria-expanded', 'false');
	      variant?.focus();
	    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
	      event.preventDefault();
	      const current = event.currentTarget;
	      const variant = current.closest('[data-zc-theme-variant]');
	      const options = Array.from(variant.querySelectorAll('[data-zc-theme-variant-option]'));
	      const idx = options.indexOf(current);
	      const next = event.key === 'ArrowDown'
	        ? options[Math.min(idx + 1, options.length - 1)]
	        : options[Math.max(idx - 1, 0)];
	      next?.focus();
	    }
	  };

	  handleClickOutside = (event) => {
	    if (!this.contains(event.target)) {
	      this.hideAllDropdowns();
	    }
	  }

	  getVariantData = () => {
	    return JSON.parse(this.querySelector('[data-zc-theme-product-variants-json]').textContent);
	  }

	  getCurrencySymbol = () => {
	    return JSON.parse(this.querySelector('[data-zc-theme-currency-json]').textContent);
	  }

	  normalizeOptionValue = (value) => (value == null ? '' : String(value).trim());

	  optionsMatch = (variantOptions, selectedValues) => {
	    const left = (variantOptions || []).map((value) => this.normalizeOptionValue(value));
	    const right = (selectedValues || []).map((value) => this.normalizeOptionValue(value));
	    return JSON.stringify(left) === JSON.stringify(right);
	  }

	  getSelectedValues = () => {
	    return Array.from(this.variantElements).map(variant =>
	      variant.querySelector('input')?.value || null
	    );
	  }

	  getCurrentVariant = () => {
	    const selected = this.getSelectedValues();
	    return this.getVariantData().find(
	      variant => this.optionsMatch(variant.options, selected)
	    );
	  }

	  variantDropdownShow = async(event) => {
	    const selectedVariant = event.target.closest('[data-zc-theme-variant]');
	    const optionsList = selectedVariant.querySelector('[data-zc-theme-options-list]');
	    const isOptionHidden = optionsList.classList.contains('hidden');

	    await this.hideAllDropdowns();
	    if (isOptionHidden) {
	      optionsList.classList.remove('hidden');
	      selectedVariant.setAttribute('aria-expanded', 'true');
	    }
	  }

	  hideAllDropdowns = () => {
	    return Promise.resolve(
	      this.variantElements.forEach(variant => {
	        variant.querySelector('[data-zc-theme-options-list]')?.classList.add('hidden');
	        variant.setAttribute('aria-expanded', 'false');
	      })
	    );
	  }

	  checkVariantsAvailability = () => {
	    const variants = this.getVariantData();
	    const selectedValues = this.getSelectedValues();

	    this.variantElements.forEach((variant, i) => {
	      const isFirst = i === 0;
	      const input = variant.querySelector('input');
	      const currentValue = input?.value || '';
	      let valid = false;
	      let fallbackOption = null;

	      variant.querySelectorAll('[data-zc-theme-variant-option]').forEach((option) => {
	        const span = option.querySelector('span');
	        const val = span.textContent.trim();

	        option.classList.remove('pointer-events-none', 'opacity-50');

	        if (!isFirst) {
	          const testValues = [...selectedValues];
	          testValues[i] = val;

	          const isValid = variants.some(v => this.optionsMatch(v.options, testValues));

	          if (!isValid) {
	            option.classList.add('pointer-events-none', 'opacity-50');
	          } else {
	            if (this.normalizeOptionValue(val) === this.normalizeOptionValue(currentValue)) valid = true;
	            if (!fallbackOption) fallbackOption = option;
	          }
	        }
	      });

	      if (!isFirst && !valid && fallbackOption) {
	        this.selectedOption({ target: fallbackOption });
	        selectedValues[i] = fallbackOption.querySelector('span').textContent.trim();
	      }

	      if (!isFirst && !valid && !fallbackOption) {
	        input.value = '';
	        const display = variant.querySelector('[data-zc-theme-selected-variant]');
	        display.querySelector('span').textContent = 'Select';
	        display.querySelector('div')?.style.setProperty('background-color', 'transparent');
	        selectedValues[i] = null;
	      }
	    });

	    this.updateUrl();
	  }

	  selectedOption = (event) => {
	    const option = event.target.closest('[data-zc-theme-variant-option]');
	    const container = option.closest('[data-zc-theme-variant]');
	    const span = option.querySelector('span');
	    const variantName = span.textContent.trim();
	    const color = span.getAttribute('data-zc-theme-color-code');

	    const display = container.querySelector('[data-zc-theme-selected-variant]');
	    display.querySelector('span').textContent = variantName;
	    const circle = display.querySelector('div');
	    if (circle) circle.style.setProperty('background-color', color);

	    container.querySelector('input').value = color ? variantName + color : variantName;

	    this.updateMasterId();
	    this.checkVariantsAvailability();
	  }

	  syncQuoteVariantId = () => {
	    const container = this.closest('[data-zc-theme-quick-view]') || this.closest('[data-zc-product-detail-page]');
	    const quoteVariantInput = container?.querySelector('[data-zc-theme-product-quote-form] input[name="variant_id"]');
	    if (quoteVariantInput && this.currentVariant) {
	      quoteVariantInput.value = this.currentVariant.id;
	    }
	  }

	  updateMasterId = () => {
	    this.currentVariant = this.getCurrentVariant();
	    if (this.inputVariantId && this.currentVariant) {
	      this.inputVariantId.value = this.currentVariant.id;
	    }
	    this.syncQuoteVariantId();
	  }

	  updateUrl = () => {
	    const currentVariant = this.getCurrentVariant();
	    const url = new URL(window.location.href);

	    if (!currentVariant) return;
	    this.inputVariantId.value = currentVariant.id;

	    if (url.pathname.includes('/products')) {
	      url.searchParams.set('variant', currentVariant.id);
	      window.history.replaceState({}, '', url.toString());
	    }

	    this.currentVariant = currentVariant;
	    this.syncQuoteVariantId();
	    this.updatePriceInUi(currentVariant);
	    this.updateVariantImages(currentVariant);

	    if (typeof window.zcDispatchStorefrontEvent === 'function') {
	      window.zcDispatchStorefrontEvent('zc-product-attribute-select', {
	        options: this.getSelectedValues(),
	        variantId: currentVariant ? currentVariant.id : null,
	        available: currentVariant ? !!currentVariant.available : null,
	      });
	    }

	    document.dispatchEvent(
	      new CustomEvent('variant:changed', { detail: { variantId: currentVariant.id } })
	    );
	  }

	  updateVariantImages = (currentVariant) => {
	    if (!currentVariant) return;
	    const container = this.closest('[data-zc-theme-quick-view]') || this.closest('[data-zc-product-detail-page]');
	    const productImagesComponent = container?.querySelector('product-images');
	    if (productImagesComponent && productImagesComponent.updateVariantImages) {
	      const productData = window.product_data || {};
	      productImagesComponent.updateVariantImages(currentVariant, productData);
	    }
	  }

	  getPageScope = () =>
	    this.closest('[data-zc-theme-quick-view]') ||
	    this.closest('[data-zc-product-detail-page]');

	    resolveVariantForBrackets = (currentVariant) => {
	      if (currentVariant?.price_brackets?.length) return currentVariant;
	      if (typeof this.findVariantFromSelection === 'function') {
	        const fromSelection = this.findVariantFromSelection();
	        if (fromSelection?.price_brackets?.length) return fromSelection;
	      }
	      if (typeof this.getCurrentVariantFromRadios === 'function') {
	        const fromRadios = this.getCurrentVariantFromRadios();
	        if (fromRadios?.price_brackets?.length) return fromRadios;
	      }
	      if (this.currentVariant?.price_brackets?.length) return this.currentVariant;
	      const variants =
	        (typeof this.getVariantData === 'function' && this.getVariantData()) ||
	        (typeof this.getVariants === 'function' && this.getVariants()) ||
	        window.product_data?.variants ||
	        [];
	      return (
	        variants.find((v) => v?.price_brackets?.length > 0) ||
	        (typeof this.findVariantFromSelection === 'function'
	          ? this.findVariantFromSelection()
	          : null) ||
	        (typeof this.getCurrentVariantFromRadios === 'function'
	          ? this.getCurrentVariantFromRadios()
	          : null) ||
	        this.currentVariant ||
	        currentVariant ||
	        variants[0] ||
	        null
	      );
	    };
	  bracketFormattedToAmount = (formatted) => {
	    const raw = String(formatted)
	      .replace(/[^\d.,]/g, "")
	      .trim();
	    if (!raw) return NaN;
	    const lastDot = raw.lastIndexOf(".");
	    const lastComma = raw.lastIndexOf(",");
	    if (lastDot !== -1 && lastComma !== -1) {
	      return Number(
	        lastDot > lastComma
	          ? raw.replace(/,/g, "")
	          : raw.replace(/\./g, "").replace(",", "."),
	      );
	    }
	    if (lastComma !== -1 && lastDot === -1) {
	      const fracLen = raw.length - lastComma - 1;
	      if (fracLen === 2) return Number(raw.replace(",", "."));
	      return Number(raw.replace(/,/g, ""));
	    }
	    return Number(raw.replace(/,/g, ""));
	  };

	  bracketDiscountPercent = (baseFormatted, tierFormatted) => {
	    const base = this.bracketFormattedToAmount(baseFormatted);
	    const tier = this.bracketFormattedToAmount(tierFormatted);
	    if (
	      !Number.isFinite(base) ||
	      !Number.isFinite(tier) ||
	      base <= 0 ||
	      tier >= base
	    ) {
	      return 0;
	    }
	    return Math.round(((base - tier) / base) * 100);
	  };

	  maxFormattedBracketPrice = (formattedList) => {
  let maxAmt = -Infinity;
  let maxFormatted = "";
  formattedList.forEach((formatted) => {
    const value = String(formatted || "").trim();
    if (!value) return;
    const amount = this.bracketFormattedToAmount(value);
    if (Number.isFinite(amount) && amount > maxAmt) {
      maxAmt = amount;
      maxFormatted = value;
    }
  });
  return maxFormatted;
};

getBracketBaseFormatted = (root, bracketVariant, brackets) => {
  const formattedCandidates = [
    root.getAttribute("data-zc-bracket-base-formatted"),
    bracketVariant?.label_price_formatted,
    bracketVariant?.price_formatted,
  ];
  (brackets || []).forEach((bracket) => {
    formattedCandidates.push(bracket?.pricebook_rate_formatted);
  });
  root.querySelectorAll("[data-zc-bracket-item]").forEach((item) => {
    formattedCandidates.push(
      item.getAttribute("data-zc-bracket-tier-formatted"),
    );
    formattedCandidates.push(
      item.querySelector("[data-zc-bracket-price]")?.textContent,
    );
    formattedCandidates.push(
      item.querySelector("[data-zc-bracket-table-price]")?.textContent,
    );
    formattedCandidates.push(
      item.querySelector("[data-zc-bracket-compare]")?.textContent,
    );
  });
  return this.maxFormattedBracketPrice(formattedCandidates);
};

getBracketTierFormatted = (root, item) => {
  const fromData = item.getAttribute("data-zc-bracket-tier-formatted");
  if (fromData) return String(fromData).trim();
  const cardPrice = item
    .querySelector("[data-zc-bracket-price]")
    ?.textContent?.trim();
  const tablePrice = item
    .querySelector("[data-zc-bracket-table-price]")
    ?.textContent?.trim();
  if (root.classList.contains("is-cards")) {
    return cardPrice || tablePrice || "";
  }
  return tablePrice || cardPrice || "";
};

applyBracketDiscountLabels = (root, bracketVariant, brackets) => {
  const baseFormatted = this.getBracketBaseFormatted(
    root,
    bracketVariant,
    brackets,
  );
  const regularLabel =
    root.getAttribute("data-zc-bracket-regular-price-label") ||
    "Regular price";
  const savePrefix =
    root.getAttribute("data-zc-bracket-save-prefix") || "Save";
  const saveOffLabel =
    root.getAttribute("data-zc-bracket-save-off-label") || "OFF";
  const tableNoSave =
    root.getAttribute("data-zc-bracket-table-no-save") || "—";
  const compareBase = baseFormatted;

  root.querySelectorAll("[data-zc-bracket-item]").forEach((item) => {
    const price = this.getBracketTierFormatted(root, item);
    const pct = this.bracketDiscountPercent(baseFormatted, price);

    const cardDiscountEl = item.querySelector(
      "[data-zc-bracket-discount]",
    );
    if (cardDiscountEl) {
      cardDiscountEl.textContent =
        pct > 0
          ? `${savePrefix} ${pct}% ${saveOffLabel}`
          : regularLabel;
      cardDiscountEl.classList.toggle("is-bracket-save", pct > 0);
    }

    const tableDiscountEl = item.querySelector(
      "[data-zc-bracket-table-discount]",
    );
    if (tableDiscountEl) {
      tableDiscountEl.textContent = pct > 0 ? `${pct}%` : tableNoSave;
    }

    const compareEl = item.querySelector("[data-zc-bracket-compare]");
    if (compareEl) {
      const showCompare =
        Boolean(compareBase) && compareBase !== price;
      compareEl.textContent = showCompare ? compareBase : "";
      compareEl.classList.toggle("hidden", !showCompare);
    }
  });
};

updateQuantityPriceRanges = (currentVariant) => {
	    const bracketVariant =
	      this.resolveVariantForBrackets(currentVariant) || currentVariant;
	    const container = this.getPageScope();
	    const root = container?.querySelector("[data-zc-pricelist]");
	    if (!root) return;

	    const brackets = (bracketVariant?.price_brackets || []).filter(
	      (bracket) =>
	        bracket &&
	        bracket.start_quantity != null &&
	        bracket.pricebook_rate_formatted,
	    );
	    const list = root.querySelector("[data-zc-bracket-list]");
	    const template = root.querySelector("[data-zc-bracket-template]");
	    if (!list) return;

	    const domBracketCount = list.querySelectorAll(
	      "[data-zc-bracket-item]",
	    ).length;
	    const hasBrackets = brackets.length > 0;
	    root.setAttribute(
	      "aria-hidden",
	      hasBrackets || domBracketCount > 0 ? "false" : "true",
	    );

	    if (!hasBrackets) {
	      if (domBracketCount > 0) {
	        this.applyBracketDiscountLabels(root, bracketVariant, []);
	        return;
	      }
	      root.classList.remove("is-visible", "is-cards", "is-table");
	      return;
	    }

	    if (!template) return;

	    const useCards = brackets.length <= 3;
	    root.classList.toggle("is-cards", useCards);
	    root.classList.toggle("is-table", !useCards);

	    const plusLabel = root.getAttribute("data-zc-bracket-plus-label") || "+";

	    let items = Array.from(list.querySelectorAll("[data-zc-bracket-item]"));
	    while (items.length < brackets.length) {
	      list.appendChild(template.content.cloneNode(true));
	      items = Array.from(list.querySelectorAll("[data-zc-bracket-item]"));
	    }

	    items.forEach((item, i) => {
	      const bracket = brackets[i];
	      if (!bracket) {
	        item.classList.add("hidden");
	        return;
	      }
	      item.classList.remove("hidden");
	      const toIntQty = (value) => {
	        if (value == null || value === "") return "";
	        const n = Number(value);
	        return Number.isFinite(n) ? String(Math.round(n)) : String(value);
	      };
	      const start = toIntQty(bracket.start_quantity);
	      const end = toIntQty(bracket.end_quantity);
	      const price = bracket.pricebook_rate_formatted || "";
	      const rangeText =
	        end === "" ? `(${start}${plusLabel})` : `(${start}-${end})`;
	      const cardRangeText =
	        end === "" || end === start ? start : `${start}-${end}`;
	      const endEl = item.querySelector("[data-zc-bracket-end]");
	      const priceEl = item.querySelector("[data-zc-bracket-price]");
	      const tablePriceEl = item.querySelector(
	        "[data-zc-bracket-table-price]",
	      );
	      const rangeEl = item.querySelector("[data-zc-bracket-range]");
	      if (endEl) endEl.textContent = end ?? "";
	      if (priceEl) priceEl.textContent = price;
	      if (tablePriceEl) tablePriceEl.textContent = price;
	      if (rangeEl) rangeEl.textContent = rangeText;
	      const cardRangeEl = item.querySelector("[data-zc-bracket-card-range]");
	      if (cardRangeEl) cardRangeEl.textContent = cardRangeText;
	    });

	    this.applyBracketDiscountLabels(root, bracketVariant, brackets);

	    requestAnimationFrame(() => root.classList.add("is-visible"));
	  };

	  updatePriceInUi = (currentVariant) => {
	    const container = this.closest('[data-zc-theme-quick-view]') || this.closest('[data-zc-product-detail-page]');
	    if (!currentVariant) return;
	    const hidePrice = currentVariant?.channel_preferences?.hide_price === true;
	    const pricelistRow = container?.querySelector('[data-zc-theme-pdp-pricelist-row]');
	    const pricelistRoot = container?.querySelector('[data-zc-pricelist]');
	    if (pricelistRow) {
	      pricelistRow.classList.toggle('hidden', hidePrice);
	      if (hidePrice) {
	        pricelistRow.setAttribute('aria-hidden', 'true');
	      } else {
	        pricelistRow.removeAttribute('aria-hidden');
	      }
	    }
	    if (hidePrice) {
	      if (pricelistRoot) {
	        pricelistRoot.classList.remove('is-visible', 'is-cards', 'is-table');
	        pricelistRoot.setAttribute('aria-hidden', 'true');
	      }
	    } else if (pricelistRoot) {
	      const variantForBrackets = this.resolveVariantForBrackets(currentVariant);
	      this.updateQuantityPriceRanges(variantForBrackets ?? currentVariant ?? null);
	    }
	    const priceRow = container?.querySelector('[data-zc-theme-pdp-price-row]');
	    if (priceRow) {
	      priceRow.classList.toggle('hidden', hidePrice);
	      if (hidePrice) {
	        priceRow.setAttribute('aria-hidden', 'true');
	      } else {
	        priceRow.removeAttribute('aria-hidden');
	      }
	    }
	    const currentPrice = container?.querySelector('[data-zc-theme-current-price]');
	    const actualPrice = container?.querySelector('[data-zc-theme-actual-price]');
	    const discountEl =
	      container?.querySelector('[data-zc-theme-discount-element]') ||
	      container?.querySelector('[data-zc-product-card-discount]');
	    const labelPriceWrap = container?.querySelector('[data-zc-theme-label-price]');

	    const sellingPrice =
	      currentVariant.price != null
	        ? currentVariant.price
	        : currentVariant.selling_price;
	    const sellingFormatted =
	      currentVariant.price_formatted || currentVariant.selling_price_formatted || '';

	    if (!hidePrice && currentPrice && sellingPrice !== undefined && sellingPrice !== null) {
	      currentPrice.textContent = sellingFormatted;
	    }

	    const labelPrice = Number(currentVariant.label_price);
	    const sellNum = Number(sellingPrice);
	    const hasComparePrice =
	      Number.isFinite(labelPrice) &&
	      labelPrice > 0 &&
	      (!Number.isFinite(sellNum) || labelPrice > sellNum);

	    if (!hidePrice && actualPrice && currentVariant?.label_price !== undefined) {
	      actualPrice.textContent = hasComparePrice
	        ? currentVariant.label_price_formatted || ''
	        : '';
	    }

	    if (!hidePrice && labelPriceWrap) {
	      if (hasComparePrice) {
	        labelPriceWrap.classList.remove('hidden');
	        labelPriceWrap.setAttribute('aria-hidden', 'false');
	      } else {
	        labelPriceWrap.classList.add('hidden');
	        labelPriceWrap.setAttribute('aria-hidden', 'true');
	      }
	    }

	    if (!hidePrice && discountEl) {
	      let pct = Number(currentVariant.discount_percentage);
	      if (!Number.isFinite(pct) || pct <= 0) {
	        if (hasComparePrice && Number.isFinite(sellNum) && labelPrice > sellNum) {
	          pct = Math.round(((labelPrice - sellNum) / labelPrice) * 100);
	        } else {
	          pct = 0;
	        }
	      }
	      if (pct > 0) {
	        const suffix =
	          (container?.dataset?.zcThemePdpDiscountSuffix ||
	            discountEl.dataset.zcDiscountSuffix ||
	            '').trim();
	        const current = discountEl.textContent || '';
	        const offMatch = current.match(/%\s*(.*)$/);
	        const offLabel = suffix || (offMatch ? offMatch[1] : 'off');
	        discountEl.textContent = `${pct}% ${offLabel}`.trim();
	        discountEl.classList.remove('hidden');
	        discountEl.setAttribute('aria-hidden', 'false');
	      } else {
	        discountEl.classList.add('hidden');
	        discountEl.setAttribute('aria-hidden', 'true');
	      }
	    }
	    if (this.addToCartBtn && this.outOfStockBtn) {
	      if (currentVariant.available) {
	        this.addToCartBtn.classList.remove("hidden");
	        this.outOfStockBtn.classList.add("hidden");

	        if (this.quantityCounterComponent) {
	          this.quantityCounterComponent.classList.remove('hidden');
	        }
	      } else {
	        this.addToCartBtn.classList.add("hidden");
	        this.outOfStockBtn.classList.remove("hidden");

	        if (this.quantityCounterComponent && !this.keepQuantityForQuote) {
	          this.quantityCounterComponent.classList.add('hidden');
	        }
	      }
	    }
	  }

	}
	if (!customElements.get('variant-radios')) {
	  customElements.define('variant-radios', VariantRadios);
	}
})();
