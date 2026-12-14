import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class AddToCart extends HTMLElement {
	  connectedCallback() {
	    this.form = this.querySelector('[data-zc-theme-product-form]');
	    this.statusMessage = document.querySelector('status-message');
	    this.cartPopup = this.querySelector('[data-zc-cart-popup]');
	    this.quickViewPage = this.form.getAttribute('data-zc-theme-product-quick-view');
	    this.quotesEnabled = this.form.getAttribute('data-zc-quotes-enabled') === "true";
	    this.container = this.closest('[data-zc-theme-quick-view]') || this.closest('[data-zc-product-detail-page]') || document;
	    if(this.quickViewPage){
	      this.addToCartBtn = this.querySelector('[data-zc-theme-quick-view-cart]');
	      this.outOfStockBtn = this.querySelector('[data-zc-theme-quick-view-out-of-stock]');
	      this.quantityCounterComponent = this.container.querySelector('[data-zc-theme-quick-view-counter]');
	    }
	    else{
	      this.addToCartBtn = this.querySelector('[data-zc-add-to-cart]');
	      this.outOfStockBtn = this.querySelector('[data-zc-out-of-stock]');
	      this.quantityCounterComponent = this.container.querySelector('[data-zc-product-detail-counter]');
	    }

	    const productJsonScript = this.querySelector('script[data-zc-product-json]');
	    if (productJsonScript) {
	      try {
	        this.productData = JSON.parse(productJsonScript.textContent);
	        this.handleProductAvailability();
	      } catch (e) {
	        document.querySelector('status-message')?.showError('Failed to load product data.');
	      }
	    }
	    this.form?.addEventListener('submit', this.addToCarthandler);

	    this.addEventListener('input', (e) => {
	      const field = e.target;
	      if (!field.hasAttribute('data-zc-validate') || field.closest('custom-fields')) return;
	      const errorEl = this.container.querySelector('[data-zc-field-error="' + field.id + '"]');
	      if (errorEl && field.value && field.value.trim() !== '') errorEl.classList.add('hidden');
	    });

	    this.addEventListener('change', (e) => {
	      const field = e.target;
	      if (!field.hasAttribute('data-zc-validate') || field.closest('custom-fields')) return;
	      const errorEl = this.container.querySelector('[data-zc-field-error="' + field.id + '"]');
	      if (!errorEl) return;
	      if (field.type === 'checkbox') {
	        if (field.checked) errorEl.classList.add('hidden');
	      } else if (field.type === 'file') {
	        if (field.files?.[0] || field.getAttribute('data-zc-uploaded-attachment-id')) {
	          errorEl.classList.add('hidden');
	        }
	      } else if (field.value && field.value.trim() !== '') {
	        errorEl.classList.add('hidden');
	      }
	    });

	    if (!window.__zcAttachmentPageshowInit) {
	      window.__zcAttachmentPageshowInit = true;
	      window.addEventListener('pageshow', (event) => {
	        const navType = performance.getEntriesByType('navigation')[0]?.type;
	        const restoredFromCache = event.persisted || navType === 'back_forward';
	        if (!restoredFromCache) return;
	        AddToCart.syncAttachmentsAfterBack();
	      });
	    }

	    if (!window.__zcAttachmentChangeInit) {
	      window.__zcAttachmentChangeInit = true;
	      document.addEventListener('change', (event) => {
	        const input = event.target;
	        if (!input?.matches?.('[data-zc-field-type="attachment"]')) return;
	        if (input.files?.[0]) {
	          input.setAttribute('data-zc-pending-upload', 'true');
	        } else {
	          input.removeAttribute('data-zc-pending-upload');
	        }
	      });

	      document.addEventListener(
	        'click',
	        (event) => {
	          const removeBtn = event.target.closest('[data-zc-attachment-remove]');
	          if (!removeBtn) return;
	          const fieldId = removeBtn.getAttribute('data-zc-attachment-remove');
	          AddToCart.clearAttachmentField(fieldId);
	        },
	        true
	      );
	    }
	  }

	  static clearAttachmentField(fieldId) {
	    if (!fieldId) return;
	    const input = document.querySelector(
	      '[data-zc-custom-field-id="' + fieldId + '"][data-zc-field-type="attachment"]'
	    );
	    if (input) {
	      input.value = '';
	      input.removeAttribute('data-zc-pending-upload');
	      input.removeAttribute('data-zc-uploaded-attachment-id');
	    }
	    AddToCart.clearAttachmentChipUi(fieldId);
	    document.dispatchEvent(
	      new CustomEvent('zc-attachment-cleared', { detail: { fieldId: String(fieldId) } })
	    );
	  }

	  static attachmentChooseLabel() {
	    return document.documentElement.getAttribute('data-zc-attachment-choose') || 'Choose File';
	  }

	  static attachmentChangeLabel() {
	    return document.documentElement.getAttribute('data-zc-attachment-change') || 'Change File';
	  }

	  static showAttachmentChip(fieldId, fileName) {
	    if (!fieldId || !fileName) return;
	    const chip = document.querySelector('[data-zc-attachment-chip="' + fieldId + '"]');
	    const chipName = document.querySelector('[data-zc-attachment-chip-name="' + fieldId + '"]');
	    const fileNameEl = document.querySelector('[data-zc-attachment-filename="' + fieldId + '"]');
	    const btnLabel = document.querySelector('[data-zc-attachment-btn-label="' + fieldId + '"]');
	    if (chipName) chipName.textContent = fileName;
	    if (fileNameEl) fileNameEl.textContent = fileName;
	    if (chip) {
	      chip.classList.remove('hidden');
	      chip.classList.add('flex');
	    }
	    if (btnLabel) btnLabel.textContent = AddToCart.attachmentChangeLabel();
	    document.dispatchEvent(
	      new CustomEvent('zc-attachment-restored', {
	        detail: { fieldId: String(fieldId), fileName },
	      })
	    );
	  }

	  static clearAttachmentChipUi(fieldId) {
	    if (!fieldId) return;
	    const chip = document.querySelector('[data-zc-attachment-chip="' + fieldId + '"]');
	    const chipName = document.querySelector('[data-zc-attachment-chip-name="' + fieldId + '"]');
	    const fileNameEl = document.querySelector('[data-zc-attachment-filename="' + fieldId + '"]');
	    const btnLabel = document.querySelector('[data-zc-attachment-btn-label="' + fieldId + '"]');
	    const chooseLabel =
	      fileNameEl?.getAttribute('data-zc-attachment-choose') || AddToCart.attachmentChooseLabel();
	    if (chipName) chipName.textContent = '';
	    if (fileNameEl) fileNameEl.textContent = chooseLabel;
	    if (btnLabel) btnLabel.textContent = chooseLabel;
	    if (chip) {
	      chip.classList.add('hidden');
	      chip.classList.remove('flex');
	    }
	  }

	  static syncAttachmentsAfterBack() {
	    document.querySelectorAll('[data-zc-field-type="attachment"]').forEach((input) => {
	      const fieldId = input.getAttribute('data-zc-custom-field-id');
	      const file = input.files?.[0];
	      const uploadId = input.getAttribute('data-zc-uploaded-attachment-id');

	      if (file) {
	        AddToCart.showAttachmentChip(fieldId, file.name);
	        if (!uploadId) {
	          input.setAttribute('data-zc-pending-upload', 'true');
	        }
	        return;
	      }

	      if (uploadId) {
	        input.removeAttribute('data-zc-uploaded-attachment-id');
	        input.removeAttribute('data-zc-pending-upload');
	        AddToCart.clearAttachmentChipUi(fieldId);
	      }
	    });
	  }

	  getCustomFieldScope() {
	    return this.container || document;
	  }

	  getVisibleCustomFieldsContainer(mainContainer) {
	    const variantContainers = [...mainContainer.querySelectorAll('[data-zc-variant-custom-fields]')];
	    return variantContainers.find((el) => !el.classList.contains('hidden') && !el.hasAttribute('hidden')) || mainContainer;
	  }

	  isCustomFieldEmpty(field) {
    if (field.getAttribute('data-zc-field-type') === 'multiselect') {
      try {
        const values = JSON.parse(field.value || '[]');
        return !Array.isArray(values) || values.length === 0;
      } catch {
        return !field.value || field.value.trim() === '';
      }
    }
	    if (field.type === 'checkbox') {
	      return !field.checked;
	    }
	    if (field.type === 'file') {
	      return !field.files?.[0] && !field.getAttribute('data-zc-uploaded-attachment-id');
	    }
	    return !field.value || field.value.trim() === '';
	  }

	  getCustomFieldValue(field) {
    if (field.getAttribute('data-zc-field-type') === 'multiselect') {
      try {
        const values = JSON.parse(field.value || '[]');
        return Array.isArray(values) ? values : [];
      } catch {
        return field.value.trim() ? [field.value.trim()] : [];
      }
    }
	    if (field.type === 'checkbox') {
	      return field.checked ? 'true' : '';
	    }
	    if (field.type === 'file') {
	      return field.getAttribute('data-zc-uploaded-attachment-id') || '';
	    }
	    return field.value.trim();
	  }

	  validateMandatoryFields() {
	    const mainContainer = this.getCustomFieldScope().querySelector('[data-zc-custom-field-main-container]');
	    if (!mainContainer) return true;
	    const container = this.getVisibleCustomFieldsContainer(mainContainer);

	    let isValid = true;
	    container.querySelectorAll('[data-zc-validate="required"]').forEach(field => {
	      const errorEl = container.querySelector('[data-zc-field-error="' + field.id + '"]');
	      const isEmpty = this.isCustomFieldEmpty(field);

	      if (errorEl) errorEl.classList.toggle('hidden', !isEmpty);
	      if (isEmpty) isValid = false;
	    });

	    if (!isValid) {
	      this.openCustomFieldAccordion(mainContainer);
	    }

	    return isValid;
	  }

	  openCustomFieldAccordion(mainContainer) {
	    const firstError = [...mainContainer.querySelectorAll('[data-zc-field-error]')].find(
	      (el) => !el.classList.contains('hidden')
	    );

	    const cfAccordion = mainContainer.closest('[data-zc-theme-custom-fields-accordion]');
	    if (cfAccordion) {
	      const descp = cfAccordion.querySelector('[data-zc-theme-descp]');
	      if (descp && descp.style.maxHeight === '0px') {
	        window.customFieldsAccordion?.open(cfAccordion);
	      }
	    }

	    if (firstError) {
	      firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
	    }
	  }

	  collectCustomFields() {
	    const mainContainer = this.getCustomFieldScope().querySelector('[data-zc-custom-field-main-container]');
	    if (!mainContainer) return [];
	    const container = this.getVisibleCustomFieldsContainer(mainContainer);

	    const customFields = [];
	    container.querySelectorAll('[data-zc-custom-field-id]').forEach(input => {
	      if (this.isCustomFieldEmpty(input)) return;

	      const customfield_id = input.getAttribute('data-zc-custom-field-id');
	      const data_type = input.getAttribute('data-zc-field-type');
	      const label = input.getAttribute('data-zc-label');
	      const value = this.getCustomFieldValue(input);

	      customFields.push({ customfield_id, label, data_type, value });
	    });

	    return customFields;
	  }

	  getCartId() {
	    const match = (name) =>
	      document.cookie.split('; ').find(r => r.startsWith(name + '='))?.split('=').slice(1).join('=') || '';
	    return match('zcid');
	  }

	  async uploadAttachments() {
	    const mainContainer = this.getCustomFieldScope().querySelector('[data-zc-custom-field-main-container]');
	    if (!mainContainer) { return; }
	    const container = this.getVisibleCustomFieldsContainer(mainContainer);

	    const fileInputs = [...container.querySelectorAll('[data-zc-field-type="attachment"]')]
	      .filter(
	        (input) =>
	          input.files?.[0] &&
	          input.getAttribute('data-zc-pending-upload') === 'true' &&
	          !input.getAttribute('data-zc-uploaded-attachment-id')
	      );

	    if (!fileInputs.length) { return; }

	    const variantId = this.form.querySelector('[name="variant_id"]')?.value || '';

	    for (const input of fileInputs) {
	      const customfieldId = input.getAttribute('data-zc-custom-field-id');
	      const cartId = this.getCartId();

	      const body = new FormData();
	      body.append('variant_id', variantId);
	      body.append('document', input.files[0]);

	      let url = `/storefront/api/v1/cart/customfields/documents/upload/${customfieldId}`;
	      if (cartId) {
	        body.append('cart_id', cartId);
	        url += `?cart_id=${encodeURIComponent(cartId)}`;
	      } else {
	        body.append('new_cart', true);
	      }

	      const res = await zcAdapter.fetch(url, { method: 'POST', body });
	      const json = await res.json().catch(() => ({}));
	      if (!res.ok) {
	        throw new Error(json.message || res.statusText);
	      }

	      const uploadedId = json.documents?.document_id ?? json.document_id ?? json.id ?? json.data?.id ?? '';
	      if (!uploadedId) {
	        throw new Error(json.message || 'Upload failed');
	      }

	      input.setAttribute('data-zc-uploaded-attachment-id', uploadedId);
	      input.removeAttribute('data-zc-pending-upload');
	    }
	  }

	  handleProductAvailability() {
	    const isAvailable = Boolean(
	      this.productData?.initial_variant?.available ||
	      this.productData?.available ||
	      this.productData?.variants?.[0]?.available
	    );

	      if (isAvailable) {
	          this.quantityCounterComponent?.classList.remove('hidden');
	          this.addToCartBtn?.classList.remove('hidden');
	          this.outOfStockBtn?.classList.add('hidden');
	      } else {
	          if (this.quotesEnabled) {
	            this.quantityCounterComponent?.classList.remove('hidden');
	          } else {
	            this.quantityCounterComponent?.classList.add('hidden');
	          }
	          this.addToCartBtn?.classList.add('hidden');
	          this.outOfStockBtn?.classList.remove('hidden');
	      }
	      this.form?.removeEventListener('submit', this.addToCarthandler);
	      this.form?.addEventListener('submit', this.addToCarthandler);
	  }

	  async confirmCartAddition(variantId, productId) {
	    let cartData = null;
	    if (typeof window.refreshCartCount === 'function') {
	      cartData = await window.refreshCartCount();
	    }
	    if (!cartData) {
	      const cartRes = await zcAdapter.getStorefrontCart();
	      if (!cartRes.ok) return null;
	      const contentType = cartRes.headers.get('content-type') || '';
	      if (!contentType.includes('application/json')) return null;
	      cartData = await cartRes.json().catch(() => null);
	      if (cartData) {
	        const fallbackItems = Array.isArray(cartData.items) ? cartData.items : [];
	        const count = fallbackItems.length > 0
	          ? fallbackItems.reduce((sum, item) => sum + (Number(item?.quantity) || 1), 0)
	          : (Number(cartData.item_count) || 0);
	        document.querySelectorAll('[data-zc-cart-count]').forEach((el) => {
	          el.textContent = count;
	          el.classList.toggle('hidden', count <= 0);
	        });
	        document.querySelectorAll('[data-zc-sidebar-cart-summary]').forEach((el) => {
	          if (count > 0) {
	            const totalLabel = cartData.total_price_formatted ? ` (${cartData.total_price_formatted})` : '';
	            el.textContent = `> ${count} item${count > 1 ? 's' : ''} in Cart${totalLabel}`;
	          } else {
	            el.textContent = '> Your Cart is Empty';
	          }
	        });
	      }
	    }
	    if (!cartData) return null;

	    const items = Array.isArray(cartData.items) ? cartData.items : [];
	    const itemCount = Number(cartData.item_count) || 0;
	    if (itemCount <= 0 && items.length === 0) {
	      return null;
	    }
	    if (items.length > 0) {
	      const targetVariant = String(variantId || '').trim();
	      const targetProduct = String(productId || '').trim();
	      const matched = items.some((it) => {
	        const itVar = String(it?.selected_variant?.id ?? it?.variant_id ?? '').trim();
	        const itProd = String(it?.product?.id ?? it?.product_id ?? '').trim();
	        return (targetVariant && itVar === targetVariant) || (targetProduct && itProd === targetProduct);
	      });
	      if (!matched) {
	        return null;
	      }
	    }
	    return cartData;
	  }

	  addToCarthandler = async (event) => {
	    event.preventDefault();

	    const btnTextEl = this.addToCartBtn?.querySelector('[data-zc-theme-btn-text]');
	    const spinnerEl = this.form?.querySelector('[data-zc-theme-spinner]');
	    const quantityInput = this.form?.closest('[data-zc-quantity]')?.querySelector('input[name="quantity"]');

	    btnTextEl?.classList.add('hidden');
	    spinnerEl?.classList.remove('hidden');

	    if (!this.validateMandatoryFields()) {
	      btnTextEl?.classList.remove('hidden');
	      spinnerEl?.classList.add('hidden');
	      return;
	    }

	    try {
	      await this.uploadAttachments();
	    } catch (uploadError) {
	      console.error(uploadError);
	      btnTextEl?.classList.remove('hidden');
	      spinnerEl?.classList.add('hidden');
	      this.statusMessage?.showError(uploadError.message || 'File upload failed. Please try again.');
	      return;
	    }

	    const formData = new FormData(this.form);
	    const resolvedVariantId =
	      String(formData.get('variant_id') || '').trim() ||
	      String(this.productData?.initial_variant?.id || this.productData?.variants?.[0]?.id || '').trim();
	    if (!resolvedVariantId) {
	      btnTextEl?.classList.remove('hidden');
	      spinnerEl?.classList.add('hidden');
	      this.statusMessage?.showError('Product variant is unavailable.');
	      return;
	    }
	    formData.set('variant_id', resolvedVariantId);

	    const resolvedProductId =
	      String(formData.get('product_id') || '').trim() ||
	      String(this.productData?.id || '').trim();
	    if (resolvedProductId) {
	      formData.set('product_id', resolvedProductId);
	    }

	    formData.set('sections', 'cart-popup');
	    const isWishlistPage = this.form.getAttribute('data-zc-theme-wish-list') === "true";

	    if (quantityInput && !isWishlistPage) {
	      const parsedQty = Math.max(1, parseInt(quantityInput.value, 10) || 1);
	      formData.set('quantity', String(parsedQty));
	    } else {
	      formData.set('quantity', '1');
	    }

	    const customFields = this.collectCustomFields();
	    if (customFields.length > 0) {
	      formData.set('custom_fields', JSON.stringify(customFields));
	    }

	    try {
	      const response = await zcAdapter.fetch('/addtocart', {
	        method: 'POST',
	        body: formData
	      });

	      const json = await response.json().catch(() => ({}));

	      const formDataForMeta = new FormData(this.form);
	      const variantId = formData.get('variant_id') || formDataForMeta.get('variant_id');
	      const productId = this.productData?.id ?? formData.get('product_id');
	      const qtyVal = formData.get('quantity') || '1';

	      if (!response.ok || json.code !== 0) {
	        if (typeof window.zcDispatchStorefrontEvent === 'function') {
	          window.zcDispatchStorefrontEvent('zc-cart-add-error', {
	            source: 'add-to-cart',
	            variantId: variantId != null ? String(variantId) : null,
	            productId: productId != null ? String(productId) : null,
	            quantity: qtyVal != null && qtyVal !== '' ? Number(qtyVal) : 1,
	            code: json != null ? json.code : null,
	            message: json != null ? json.message : null,
	            quickView: this.form.getAttribute('data-zc-theme-product-quick-view') === 'true',
	          });
	        }
	        this.statusMessage?.classList.add('z-index-0');
	        this.statusMessage?.showError(json.message || 'Could not add product to cart.');
	        return;
	      }

	      const confirmedCart = await this.confirmCartAddition(resolvedVariantId, resolvedProductId);
	      if (!confirmedCart) {
	        if (typeof window.zcDispatchStorefrontEvent === 'function') {
	          window.zcDispatchStorefrontEvent('zc-cart-add-error', {
	            source: 'add-to-cart',
	            variantId: variantId != null ? String(variantId) : null,
	            productId: productId != null ? String(productId) : null,
	            quantity: qtyVal != null && qtyVal !== '' ? Number(qtyVal) : 1,
	            code: -1,
	            message: 'Cart confirmation failed',
	            quickView: this.form.getAttribute('data-zc-theme-product-quick-view') === 'true',
	          });
	        }
	        this.statusMessage?.classList.add('z-index-0');
	        this.statusMessage?.showError('Cart did not confirm the added item. Please check browser cookies and try again.');
	        return;
	      }

	      if (typeof window.zcDispatchStorefrontEvent === 'function') {
	        window.zcDispatchStorefrontEvent('zc-cart-add-success', {
	          source: 'add-to-cart',
	          variantId: variantId != null ? String(variantId) : null,
	          productId: productId != null ? String(productId) : null,
	          quantity: qtyVal != null && qtyVal !== '' ? Number(qtyVal) : 1,
	          code: json != null ? json.code : null,
	          message: json != null ? json.message : null,
	          quickView: this.form.getAttribute('data-zc-theme-product-quick-view') === 'true',
	        });
	      }

	      if (this.form.getAttribute('data-zc-theme-product-quick-view') === 'true'){
	        const modalContent = this.closest('[data-zc-theme-quick-view]');
	        if (modalContent) {
	          modalContent.scrollTo({
	            top: 0,
	            behavior: 'smooth'
	          });
	        }
	      }

	      if (this.cartPopup) {
	        const cartProducts = json?.sections?.['cart-popup'];
	        if (cartProducts) {
	          this.cartPopup.innerHTML = new DOMParser().parseFromString(cartProducts, 'text/html').body.innerHTML;
	        } else {
	          const title = this.productData?.title || 'Item';
	          this.cartPopup.innerHTML = `<div class="p-4 bg-white border border-[#adadc3] rounded shadow-lg text-sm"><div class="flex justify-between items-start gap-2 mb-2"><strong style="color:#282954;">Added to Cart</strong><button type="button" data-zc-theme-popup-close aria-label="Close" style="background:none;border:0;cursor:pointer;font-size:16px;line-height:1;">&times;</button></div><p data-zc-cart-message class="text-xs text-green-700 mb-3"></p><p class="text-xs text-gray-800 mb-3">${title}</p><a href="/cart" class="iahe-cart-btn" style="display:block;text-align:center;padding:7px 12px;">View Cart</a></div>`;
	        }

	        const cartMessage = this.cartPopup.querySelector('[data-zc-cart-message]');
	        if (cartMessage) {
	          cartMessage.textContent = json.message || 'Added to cart.';
	        }

	        this.cartPopup.setAttribute('open', '');
	        this.cartPopup.classList.remove('slide-down', 'hidden');
	        this.cartPopup.classList.add('slide-up');

	        clearTimeout(this._popupHideTimer);
	        this._popupHideTimer = setTimeout(() => {
	          this.cartPopup.classList.remove('slide-up');
	          this.cartPopup.classList.add('slide-down');
	          setTimeout(() => {
	            this.cartPopup.classList.add('hidden');
	            this.cartPopup.removeAttribute('open');
	          }, 200);
	        }, 3500);

	        const closePopup = this.cartPopup.querySelector('[data-zc-theme-popup-close]');
	        closePopup?.addEventListener('click', () => {
	          clearTimeout(this._popupHideTimer);
	          this.cartPopup.removeAttribute('open');
	          this.cartPopup.classList.remove('slide-up');
	          this.cartPopup.classList.add('slide-down');
	          setTimeout(() => {
	            this.cartPopup.classList.add('hidden');
	          }, 200);
	        });
	      } else {
	        this.statusMessage?.showSuccess(json.message || 'Added to cart.');
	      }

	      if (quantityInput) {
	        quantityInput.value = 1;
	        const counterEl = quantityInput.closest('quantity-counter');
	        if (counterEl) {
	          counterEl.previousValue = 1;
	          counterEl.setAttribute('data-zc-previous-quantity', '1');
	          counterEl.render?.();
	        }
	      }

	    } catch (error) {
	      if (typeof window.zcDispatchStorefrontEvent === 'function') {
	        let fd;
	        try {
	          fd = this.form ? new FormData(this.form) : null;
	        } catch (_e) {
	          fd = null;
	        }
	        window.zcDispatchStorefrontEvent('zc-cart-add-error', {
	          source: 'add-to-cart',
	          variantId: fd && fd.get('variant_id') != null ? String(fd.get('variant_id')) : null,
	          productId: this.productData?.id != null ? String(this.productData.id) : fd && fd.get('product_id') != null ? String(fd.get('product_id')) : null,
	          error: String(error && error.message ? error.message : error),
	        });
	      }
	      this.statusMessage?.showError('Add to cart failed. Please try again.');
	    } finally {
	      btnTextEl?.classList.remove('hidden');
	      spinnerEl?.classList.add('hidden');
	    }
	  };

	  disconnectedCallback() {
	    this.form?.removeEventListener('submit', this.addToCarthandler);
	  }
	}
	if (!customElements.get('add-to-cart')) {
	  customElements.define('add-to-cart', AddToCart);
	}
})();
