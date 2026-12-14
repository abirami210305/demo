import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	const STOREFRONT_CURRENCY_COOKIE = 'storefront_currency';
	const STOREFRONT_CURRENCY_MAX_AGE_SEC = 60 * 60 * 24 * 365;

	function getCookieBaseAttributes() {
	  const secure = location.protocol === 'https:' ? '; Secure' : '';
	  return `Path=/; SameSite=Lax${secure}`;
	}

	function getStorefrontCurrencyIdFromCookie() {
	  const prefix = `${STOREFRONT_CURRENCY_COOKIE}=`;
	  let value = null;
	  for (const part of document.cookie.split('; ')) {
	    if (!part.startsWith(prefix)) {
	      continue;
	    }
	    const raw = part.slice(prefix.length);
	    if (raw === '') {
	      continue;
	    }
	    try {
	      value = decodeURIComponent(raw);
	    } catch {
	      value = raw;
	    }
	  }
	  return value;
	}

	function clearStorefrontCurrencyCookieAllPaths() {
	  const secure = location.protocol === 'https:' ? '; Secure' : '';
	  const commonPaths = ['/', '/products', '/collections', '/cart', '/checkout'];
	  const currentPath = window.location.pathname;

	  const pathsToClean = new Set(commonPaths);
	  pathsToClean.add(currentPath);

	  const segments = currentPath.split('/').filter(Boolean);
	  let accumulated = '';
	  for (const seg of segments) {
	    accumulated += '/' + seg;
	    pathsToClean.add(accumulated);
	  }

	  for (const p of pathsToClean) {
	    document.cookie = `${STOREFRONT_CURRENCY_COOKIE}=; Path=${p}; SameSite=Lax${secure}; Max-Age=0`;
	  }
	}

	function setStorefrontCurrencyCookie(currencyId) {
	  const base = getCookieBaseAttributes();
	  clearStorefrontCurrencyCookieAllPaths();
	  document.cookie = `${STOREFRONT_CURRENCY_COOKIE}=${encodeURIComponent(String(currencyId))}; ${base}; Max-Age=${STOREFRONT_CURRENCY_MAX_AGE_SEC}`;
	}

	class CurrencyConverter extends HTMLElement {
	  connectedCallback() {
	    if (this._bound) {
	      return;
	    }
	    this._bound = true;

	    this.currencyView = this.querySelector('[data-zc-theme-currency-view]');
	    this.backBtn = this.querySelector('[data-zc-theme-currency-back]');
	    this.listEl = this.querySelector('[data-zc-theme-currency-list]');
	    this.applyBtn = this.querySelector('[data-zc-theme-currency-apply]');
	    this.select = this.querySelector('[data-zc-theme-currency-trigger]');

	    // Open button is in the sibling main-view inside the same card
	    this.card = this.parentElement;
	    this.openCurrencyViewBtn = this.card?.querySelector('[data-zc-theme-open-currency-view]');
	    this.currencyLabel = this.card?.querySelector('[data-zc-theme-currency-label]');
	    this.mainView = this.card?.querySelector('[data-zc-theme-main-view]');

	    this.currencies = [];
	    this.currencyMap = {};
	    this.activeCurrencyCode = null;
	    this.selectedCurrencyCode = null;
	    this.isLoaded = false;
	    this._hideTimer = null;

	    this.forceCloseCurrencyView();
	    this.bindUi();
	    this.fetchCurrencies();
	    this._onCustomerPriceLoad = () => this.applyPricebookCurrencyLock();
	    document.addEventListener('zc-customer-price-after-load', this._onCustomerPriceLoad);
	  }

	  disconnectedCallback() {
	    if (this._onCustomerPriceLoad) {
	      document.removeEventListener('zc-customer-price-after-load', this._onCustomerPriceLoad);
	    }
	    if (this._hideTimer != null) {
	      clearTimeout(this._hideTimer);
	      this._hideTimer = null;
	    }
	  }

	  bindUi() {
	    // Open only — do not use capture/stopPropagation on the card (that broke list selection)
	    if (this.openCurrencyViewBtn) {
	      this.openCurrencyViewBtn.disabled = false;
	      this.openCurrencyViewBtn.removeAttribute('disabled');
	      this.openCurrencyViewBtn.addEventListener('click', () => this.showCurrencyView());
	    }
	    if (this.backBtn) {
	      this.backBtn.addEventListener('click', () => this.showMainView());
	    }
	    if (this.applyBtn) {
	      this.applyBtn.addEventListener('click', () => this.applySelection());
	      this.applyBtn.disabled = true;
	    }
	  }

	  forceCloseCurrencyView() {
	    if (this._hideTimer != null) {
	      clearTimeout(this._hideTimer);
	      this._hideTimer = null;
	    }
	    if (!this.currencyView) {
	      return;
	    }
	    this.currencyView.classList.add('hidden', 'pointer-events-none');
	    this.currencyView.classList.remove('flex', 'slide-in-right', 'slide-out-right');
	    this.currencyView.style.display = 'none';
	    this.currencyView.style.pointerEvents = 'none';
	    this.mainView?.removeAttribute('inert');
	  }

	  showCurrencyView() {
	    if (!this.currencyView) {
	      return;
	    }
	    if (this._hideTimer != null) {
	      clearTimeout(this._hideTimer);
	      this._hideTimer = null;
	    }
	    // No inert here — inert + header focusin was closing the panel on open
	    this.currencyView.style.display = 'flex';
	    this.currencyView.style.pointerEvents = 'auto';
	    this.currencyView.classList.remove('hidden', 'slide-out-right', 'pointer-events-none');
	    this.currencyView.classList.add('flex', 'slide-in-right');
	  }

	  showMainView(immediate = false) {
	    if (!this.currencyView) {
	      return;
	    }
	    this.selectedCurrencyCode = this.activeCurrencyCode;
	    this.highlightSelection();
	    this.updateApplyState();
	    this.mainView?.removeAttribute('inert');

	    if (immediate) {
	      this.forceCloseCurrencyView();
	      return;
	    }
	    if (this.currencyView.classList.contains('hidden')) {
	      return;
	    }
	    if (this._hideTimer != null) {
	      clearTimeout(this._hideTimer);
	      this._hideTimer = null;
	    }
	    this.currencyView.classList.remove('slide-in-right');
	    this.currencyView.classList.add('slide-out-right');
	    this.currencyView.style.pointerEvents = 'none';
	    this._hideTimer = setTimeout(() => {
	      this._hideTimer = null;
	      this.forceCloseCurrencyView();
	    }, 300);
	  }

	  async fetchCurrencies() {
	    try {
	      const response = await zcAdapter.getCurrencies();
	      const json = await response.json();
	      const currencies = Array.isArray(json) ? json : json.currencies;

	      if (!Array.isArray(currencies) || currencies.length === 0) {
	        this.renderEmpty('No currencies available');
	        return;
	      }

	      this.currencies = currencies;

	      let activeCurrencyId = getStorefrontCurrencyIdFromCookie();
	      const base = currencies.find((c) => c.is_base_currency) || currencies[0];
	      const active = currencies.find((c) => String(c.currency_id) === String(activeCurrencyId)) || base;

	      this.activeCurrencyCode = active.currency_code;
	      this.selectedCurrencyCode = active.currency_code;

	      this.currencyMap = {};
	      currencies.forEach((c) => { this.currencyMap[c.currency_code] = c.currency_id; });

	      if (!activeCurrencyId) {
	        setStorefrontCurrencyCookie(active.currency_id);
	      }

	      this.isLoaded = true;
	      this.renderList();
	      this.updateLabel(active);
	      this.syncHiddenSelect(active.currency_code);
	      this.updateApplyState();
	      this.applyPricebookCurrencyLock();
	    } catch (error) {
	      this.renderEmpty('Unable to load currencies');
	    }
	  }

	  applyPricebookCurrencyLock() {
	    const book =
	      typeof window.zcCustomerPriceList?.getPriceBookData === 'function'
	        ? window.zcCustomerPriceList.getPriceBookData()
	        : null;
	    if (!book || !book.is_customer_pricebook_active) return;
	    if (book.can_transact_in_other_currencies && !book.restrict_other_currency_txn) return;

	    // Intentionally do not disable open/list controls (that blocked open + selection).
	    // Apply stays governed by updateApplyState after the user picks a currency.
	  }

	  renderEmpty(message) {
	    if (!this.listEl) {
	      return;
	    }
	    this.listEl.innerHTML = `<li class="px-5 py-4 text-sm body-text-color">${message}</li>`;
	  }

	  renderList() {
	    if (!this.listEl) {
	      return;
	    }
	    this.listEl.innerHTML = '';

	    const total = this.currencies.length;
	    this.currencies.forEach((c, index) => {
	      const li = document.createElement('li');

	      const isSelected = c.currency_code === this.selectedCurrencyCode;
	      const btn = document.createElement('button');
	      btn.type = 'button';
	      btn.setAttribute('data-zc-theme-currency-item', '');
	      btn.dataset.zcCode = c.currency_code;
	      btn.dataset.zcId = String(c.currency_id);
	      btn.setAttribute('role', 'radio');
	      btn.setAttribute('aria-checked', String(isSelected));
	      btn.className = `body-text-color flex w-full cursor-pointer items-center justify-between px-5 py-4 text-left text-sm hover:bg-gray-50 ${isSelected ? 'bg-gray-100 font-semibold' : ''}`;

	      const label = document.createElement('span');
	      label.textContent = `${c.currency_code}${c.currency_symbol ? ' ' + c.currency_symbol : ''}`;

	      const check = document.createElement('span');
	      check.setAttribute('data-zc-theme-check', '');
	      check.setAttribute('aria-hidden', 'true');
	      check.className = isSelected ? '' : 'hidden';
	      check.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12l5 5L20 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

	      btn.appendChild(label);
	      btn.appendChild(check);

	      btn.addEventListener('click', (event) => {
	        event.preventDefault();
	        event.stopPropagation();
	        this.selectedCurrencyCode = c.currency_code;
	        this.highlightSelection();
	        this.updateApplyState();
	      });

	      li.appendChild(btn);

	      if (index < total - 1) {
	        const divider = document.createElement('div');
	        divider.className = 'mx-5 border-b border-[#EEEEEE]';
	        li.appendChild(divider);
	      }

	      this.listEl.appendChild(li);
	    });
	  }

	  highlightSelection() {
	    if (!this.listEl) {
	      return;
	    }
	    this.listEl.querySelectorAll('[data-zc-theme-currency-item]').forEach((btn) => {
	      const isSelected = btn.dataset.zcCode === this.selectedCurrencyCode;
	      btn.setAttribute('aria-checked', String(isSelected));
	      btn.classList.toggle('bg-gray-100', isSelected);
	      btn.classList.toggle('font-semibold', isSelected);
	      const check = btn.querySelector('[data-zc-theme-check]');
	      if (check) {
	        check.classList.toggle('hidden', !isSelected);
	      }
	    });
	  }

	  updateApplyState() {
	    if (!this.applyBtn) {
	      return;
	    }
	    const hasChanged = this.isLoaded && this.selectedCurrencyCode && this.selectedCurrencyCode !== this.activeCurrencyCode;
	    this.applyBtn.disabled = !hasChanged;
	  }

	  updateLabel(currency) {
	    if (!this.currencyLabel || !currency) {
	      return;
	    }
	    const symbol = currency.currency_symbol ? ` ${currency.currency_symbol}` : '';
	    this.currencyLabel.textContent = `${currency.currency_code}${symbol}`;
	  }

	  syncHiddenSelect(activeCode) {
	    if (!this.select) {
	      return;
	    }
	    this.select.innerHTML = '';
	    this.currencies.forEach((c) => {
	      const option = document.createElement('option');
	      option.value = c.currency_code;
	      option.textContent = `${c.currency_symbol} ${c.currency_code}`;
	      option.selected = c.currency_code === activeCode;
	      this.select.appendChild(option);
	    });
	  }

	  async applySelection() {
	    if (!this.selectedCurrencyCode || this.selectedCurrencyCode === this.activeCurrencyCode) {
	      return;
	    }

	    const currencyCode = this.selectedCurrencyCode;
	    const currencyId = this.currencyMap?.[currencyCode];
	    if (currencyId == null || currencyId === '') {
	      return;
	    }

	    this.applyBtn.disabled = true;

	    try {
	      const response = await zcAdapter.updateCurrency(currencyCode);

	      if (!response.ok) {
	        this.applyBtn.disabled = false;
	        return;
	      }

	      const json = await response.json();
	      if (json.code !== 0) {
	        this.applyBtn.disabled = false;
	        return;
	      }

	      setStorefrontCurrencyCookie(currencyId);
	      this.activeCurrencyCode = currencyCode;
	      window.location.reload();
	    } catch (error) {
	      this.applyBtn.disabled = false;
	    }
	  }
	}
	if (!customElements.get('currency-converter')) {
	  customElements.define('currency-converter', CurrencyConverter);
	}
})();
