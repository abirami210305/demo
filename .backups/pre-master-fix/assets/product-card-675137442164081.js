
(() => {
  'use strict';

  const variantCache = new WeakMap();

  function parseVariants(root) {
    const el = root.querySelector('[data-product-variants-json]');
    if (!el?.textContent?.trim()) return [];
    try {
      const data = JSON.parse(el.textContent);
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function getVariants(root) {
    if (!variantCache.has(root)) {
      variantCache.set(root, parseVariants(root));
    }
    return variantCache.get(root);
  }

  function findVariant(variants, id) {
    const sid = String(id);
    return variants.find((v) => String(v.id) === sid);
  }

  function variantOnSale(v) {
    const label = Number(v.label_price);
    const price = Number(v.price);
    return label > 0 && label > price;
  }

  function prefersReducedMotion() {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
  }

  function applyVariantToCard(root, btn, variant) {
    const discountOffLabel = root.getAttribute('data-discount-off-label') || 'off';
    const img = root.querySelector('[data-card-product-image]');
    const sellingEl = root.querySelector('[data-card-selling-price]');
    const mrpEl = root.querySelector('[data-card-mrp]');
    const discountEl = root.querySelector('[data-card-discount]');

    const imgUrl = btn.getAttribute('data-variant-image-url');
    if (imgUrl && img) {
      img.src = imgUrl;
    }

    if (sellingEl && variant.price_formatted != null) {
      sellingEl.textContent = variant.price_formatted;
    }

    if (mrpEl) {
      const showMrp = variantOnSale(variant) && variant.label_price_formatted;
      mrpEl.textContent = showMrp ? variant.label_price_formatted : '';
      mrpEl.classList.toggle('hidden', !showMrp);
    }

    if (discountEl) {
      const pct = Number(variant.discount_percentage);
      const hasDeal = pct > 0 && variantOnSale(variant);
      if (hasDeal) {
        discountEl.textContent = `${pct}% ${discountOffLabel}`;
        discountEl.classList.remove('hidden');
        discountEl.removeAttribute('aria-hidden');
      } else {
        discountEl.textContent = '';
        discountEl.classList.add('hidden');
        discountEl.setAttribute('aria-hidden', 'true');
      }
    }

    root.querySelectorAll('[data-variant-swatch][data-zc-variant-id]').forEach((swatch) => {
      swatch.setAttribute('aria-pressed', swatch === btn ? 'true' : 'false');
    });

    const wishlistHolder = root.querySelector('[data-zc-wishlist][data-zc-variant-id]');
    if (wishlistHolder && variant.id != null && variant.id !== '') {
      wishlistHolder.setAttribute('data-zc-variant-id', String(variant.id));
      wishlistHolder
        .querySelector('[data-zc-wishlist-btn], button')
        ?.classList.remove('wishlist-added', 'wishlist-removed');
    }
  }

  function initHoverGallery(root) {
    const zone = root.querySelector('[data-card-gallery-hover-zone]');
    const carousel = root.querySelector('[data-card-image-carousel]');
    const track = carousel?.querySelector('[data-card-gallery-track]');
    const slides = track ? track.querySelectorAll('[data-gallery-slide]') : [];
    if (!zone || !carousel || !track || slides.length < 2) return;

    const dotButtons = zone.querySelectorAll('[data-zc-theme-carousel-dot]');
    const reduceMotion = prefersReducedMotion();
    const slideCount = slides.length;

    let timer = null;
    let idx = 0;
    let direction = 1;
    let hovered = false;

    function clearTimer() {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    function setSlide(i) {
      idx = Math.max(0, Math.min(slideCount - 1, i));
      if (reduceMotion) {
        track.style.transition = 'none';
      } else {
        track.style.removeProperty('transition');
      }
      const stepPx = carousel.clientWidth || 0;
      track.style.transform = stepPx ? `translate3d(-${idx * stepPx}px, 0, 0)` : '';

      slides.forEach((slide, j) => {
        slide.setAttribute('aria-hidden', j === idx ? 'false' : 'true');
      });
      dotButtons.forEach((btn, j) => {
        const active = j === idx;
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
        btn.classList.toggle('is-active', active);
        btn.setAttribute('tabindex', active ? '0' : '-1');
      });
    }

    function advanceSlide() {
      if (idx >= slideCount - 1) direction = -1;
      else if (idx <= 0) direction = 1;
      setSlide(idx + direction);
    }

    function startAutoplay() {
      clearTimer();
      if (reduceMotion) return;
      timer = window.setInterval(advanceSlide, 2200);
    }

    dotButtons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const raw = btn.getAttribute('data-zc-theme-carousel-dot');
        const i = raw == null ? NaN : Number(raw);
        if (!Number.isInteger(i) || i < 0 || i >= slideCount) return;

        const prev = idx;
        setSlide(i);
        if (i === 0) direction = 1;
        else if (i === slideCount - 1) direction = -1;
        else direction = i > prev ? 1 : -1;

        clearTimer();
        if (hovered && !reduceMotion) startAutoplay();
      });
    });

    setSlide(0);
    zone.addEventListener('mouseenter', () => {
      hovered = true;
      direction = 1;
      setSlide(0);
      clearTimer();
      startAutoplay();
    });
    zone.addEventListener('mouseleave', () => {
      hovered = false;
      clearTimer();
      track.style.transition = 'none';
      setSlide(0);
      if (!reduceMotion) {
        void track.offsetWidth;
        track.style.removeProperty('transition');
      }
    });
  }

  function onSwatchClick(event) {
    const btn = event.target.closest('[data-variant-swatch][data-zc-variant-id]');
    if (!btn) return;

    const root = btn.closest('[data-js-product-card]');
    if (!root) return;

    event.preventDefault();
    event.stopPropagation();

    const variant = findVariant(getVariants(root), btn.getAttribute('data-zc-variant-id'));
    if (!variant) return;

    applyVariantToCard(root, btn, variant);
  }

  function boot() {
    document.querySelectorAll('[data-js-product-card]').forEach((root) => {
      initHoverGallery(root);
    });
  }

  document.addEventListener('click', onSwatchClick);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
