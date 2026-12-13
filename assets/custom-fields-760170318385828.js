class CustomFields extends HTMLElement {
  connectedCallback() {
    this.onVariantChanged = (event) => {
      const variantId = String(event.detail?.variantId ?? '');
      if (!variantId) return;
      this.querySelectorAll('[data-zc-variant-custom-fields]').forEach((panel) => {
        panel.classList.toggle('hidden', panel.getAttribute('data-zc-variant-custom-fields') !== variantId);
      });
      const descp = this.querySelector('[data-zc-theme-descp]');
      if (descp && descp.style.maxHeight && descp.style.maxHeight !== '0px') {
        descp.style.maxHeight = descp.scrollHeight + 'px';
      }
    };

    this.onClick = (event) => {
      const removeBtn = event.target.closest('[data-zc-attachment-remove]');
      if (removeBtn) {
        const fieldId = removeBtn.getAttribute('data-zc-attachment-remove');
        document.dispatchEvent(new CustomEvent('zc-attachment-cleared', { detail: { fieldId } }));
        return;
      }

      const btn = event.target.closest('[data-zc-attachment-upload-custom-field-id]');
      if (!btn) return;
      const fieldId = btn.getAttribute('data-zc-attachment-upload-custom-field-id');
      const fileInput = this.querySelector(`[data-zc-custom-field-id="${fieldId}"][data-zc-field-type="attachment"]`);
      if (fileInput) fileInput.click();
    };

    this.syncMultiselect = (fieldId) => {
      if (!fieldId) return;
      const hiddenInput = this.querySelector(`[data-zc-multiselect-target="${fieldId}"]`);
      if (!hiddenInput) return;

      const values = [...this.querySelectorAll(`[data-zc-multiselect-option="${fieldId}"]:checked`)].map(
        (checkbox) => checkbox.value
      );
      hiddenInput.value = JSON.stringify(values);

      if (values.length) {
        this.querySelector(`[data-zc-field-error="${hiddenInput.id}"]`)?.classList.add('hidden');
      }
    };

    this.syncAllMultiselects = () => {
      this.querySelectorAll('[data-zc-multiselect-target]').forEach((hiddenInput) => {
        this.syncMultiselect(hiddenInput.getAttribute('data-zc-multiselect-target'));
      });
    };


    this.onChange = (event) => {
      const input = event.target;

      const bulletOption = input.getAttribute?.('data-zc-bullet-option');
      if (bulletOption) {
        const hidden = this.querySelector(`[data-zc-variant-input-id="${bulletOption}"]`);
        if (hidden) {
          hidden.value = input.value;
          this.querySelector(`[data-zc-field-error="${hidden.id}"]`)?.classList.add('hidden');
        }
        return;
      }


      const fieldId = input.getAttribute?.('data-zc-multiselect-option');
      if (fieldId) {
        this.syncMultiselect(fieldId);
        return;
      }

      if (input.type === 'file' && input.files?.[0]) {
        input.setAttribute('data-zc-pending-upload', 'true');
        this.querySelector(`[data-zc-field-error="${input.id}"]`)?.classList.add('hidden');

        const fieldId = input.getAttribute('data-zc-custom-field-id');
        const fileName = input.files[0].name;
        const filenameEl = this.querySelector(`[data-zc-attachment-filename="${fieldId}"]`);
        if (filenameEl) {
          const changeLabel = filenameEl.getAttribute('data-zc-attachment-change') || fileName;
          filenameEl.textContent = changeLabel;
          const btnLabel = this.querySelector(`[data-zc-attachment-btn-label="${fieldId}"]`);
          if (btnLabel) btnLabel.textContent = changeLabel;
        }
        this.showChip(fieldId, fileName);
      }
    };

    this.onAttachmentRestored = (event) => {
      const { fieldId, fileName } = event.detail || {};
      if (!fieldId || !fileName) return;
      const filenameEl = this.querySelector(`[data-zc-attachment-filename="${fieldId}"]`);
      if (filenameEl) {
        const changeLabel = filenameEl.getAttribute('data-zc-attachment-change') || fileName;
        filenameEl.textContent = changeLabel;
        const btnLabel = this.querySelector(`[data-zc-attachment-btn-label="${fieldId}"]`);
        if (btnLabel) btnLabel.textContent = changeLabel;
      }
      this.showChip(fieldId, fileName);
    };

    this.onAttachmentCleared = (event) => {
      const { fieldId } = event.detail || {};
      if (!fieldId) return;
      const filenameEl = this.querySelector(`[data-zc-attachment-filename="${fieldId}"]`);
      const chooseLabel = filenameEl?.getAttribute('data-zc-attachment-choose') || '';
      if (filenameEl) filenameEl.textContent = chooseLabel;
      const btnLabel = this.querySelector(`[data-zc-attachment-btn-label="${fieldId}"]`);
      if (btnLabel) btnLabel.textContent = chooseLabel;
      const fileInput = this.querySelector(`[data-zc-custom-field-id="${fieldId}"][data-zc-field-type="attachment"]`);
      if (fileInput) {
        fileInput.value = '';
        fileInput.removeAttribute('data-zc-uploaded-attachment-id');
        fileInput.removeAttribute('data-zc-pending-upload');
      }
      this.hideChip(fieldId);
    };

    document.addEventListener('variant:changed', this.onVariantChanged);
    this.addEventListener('click', this.onClick);
    this.addEventListener('change', this.onChange);
    document.addEventListener('zc-attachment-restored', this.onAttachmentRestored);
    document.addEventListener('zc-attachment-cleared', this.onAttachmentCleared);
    this.syncAllMultiselects();
  }

  syncAccordionHeight(el) {
    const descp = el?.closest?.('[data-zc-theme-descp]');
    if (descp && descp.style.maxHeight && descp.style.maxHeight !== '0px') {
      descp.style.maxHeight = descp.scrollHeight + 'px';
    }
  }

  showChip(fieldId, fileName) {
    const chip = this.querySelector(`[data-zc-attachment-chip="${fieldId}"]`);
    const chipName = this.querySelector(`[data-zc-attachment-chip-name="${fieldId}"]`);
    if (!chip || !chipName) return;
    chipName.textContent = fileName;
    chip.classList.remove('hidden');
    chip.classList.add('flex');
    this.syncAccordionHeight(chip);
  }

  hideChip(fieldId) {
    const chip = this.querySelector(`[data-zc-attachment-chip="${fieldId}"]`);
    if (!chip) return;
    chip.classList.remove('flex');
    chip.classList.add('hidden');
    this.syncAccordionHeight(chip);
  }

  disconnectedCallback() {
    document.removeEventListener('variant:changed', this.onVariantChanged);
    this.removeEventListener('click', this.onClick);
    this.removeEventListener('change', this.onChange);
    document.removeEventListener('zc-attachment-restored', this.onAttachmentRestored);
    document.removeEventListener('zc-attachment-cleared', this.onAttachmentCleared);
  }
}

if (!customElements.get('custom-fields')) {
  customElements.define('custom-fields', CustomFields);
}
