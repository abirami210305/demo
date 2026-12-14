import { zcAdapter } from './network-adapter-517015353411905.js';

(() => {
class ProductCoupons extends HTMLElement {
  connectedCallback() {
    this.couponsList = this.querySelector('[data-pdp-coupon-list]');
    this.cardTemplate = this.querySelector('[data-pdp-coupon-card-template]');
    this.productId = this.querySelector('[data-zc-product-id]')?.getAttribute('data-zc-product-id');
    this.currencySymbol = (this.dataset.currencySymbol || '').trim();

    this.discountOffLabel = this.dataset.lblDiscountOff || '';
    this.minimumOrderLabel = this.dataset.lblMinimum || '';
    this.applicableAboveLabel = this.dataset.lblApplicable || '';
    this.offerEndsLabel = this.dataset.lblOfferEnds || '';
    this.expiredLabel = this.dataset.lblExpired || '';
    this.hurryClaimedLabel = this.dataset.lblHurry || '';
    this.claimedLabel = this.dataset.lblClaimed || '';
    this.couponCodeLabel = this.dataset.lblCode || '';

    this.settings = this.readSettings();

    if (!this.settings.showOnProductPage) {
      this.classList.add('hidden');
      return;
    }

    this.classList.add('hidden');
    if (!this.productId) return;

    this.fetchCoupons(this.productId).then((coupons) => {
      if (coupons && coupons.length > 0) {
        this.classList.remove('hidden');
        this.renderCoupons(coupons);
      }
    });
  }

  disconnectedCallback() {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
  }

  readSettings() {
    let couponSettings = {};
    try {
      const parsedSettings = JSON.parse(this.dataset.couponSettings || '{}');
      if (parsedSettings && typeof parsedSettings === 'object') {
        couponSettings = parsedSettings;
      }
    } catch (_error) {}

    return {
      showOnProductPage: couponSettings.show_product_page !== false,
      showCountdown: couponSettings.show_countdown_timer !== false,
      countdownDays: Number(couponSettings.countdown_days) || 0,
      showClaimRate: couponSettings.show_claim_rate !== false,
      minClaimRate: Number(couponSettings.min_claim_rate) || 0
    };
  }

  fetchCoupons(productId) {
    return zcAdapter
      .fetch(`/products/${encodeURIComponent(productId)}/coupons`)
      .then((response) => {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
      })
      .then((data) => this.couponsFromResponse(data))
      .catch(() => []);
  }

  couponsFromResponse(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.coupons)) return data.coupons;
    if (Array.isArray(data?.data)) return data.data;
    return [];
  }

  parseExpiryTimestamp(expiryTime) {
    if (expiryTime == null || expiryTime === '') return null;
    if (typeof expiryTime === 'number' && !isNaN(expiryTime)) {
      return expiryTime < 1e12 ? expiryTime * 1000 : expiryTime;
    }
    const rawValue = String(expiryTime).trim();
    const normalized = rawValue.includes('T') ? rawValue : rawValue.replace(' ', 'T');
    const parsedTimestamp = Date.parse(normalized);
    return isNaN(parsedTimestamp) ? null : parsedTimestamp;
  }

  daysUntilExpiry(expiryTimestamp) {
    if (expiryTimestamp == null) return null;
    return (expiryTimestamp - Date.now()) / 86400000;
  }

  shouldShowCountdown(coupon, expiryTimestamp) {
    if (!this.settings.showCountdown) return false;
    if (coupon.is_timer_needed !== true) return false;
    if (expiryTimestamp == null) return false;
    if (expiryTimestamp <= Date.now()) return false;
    const countdownDayLimit = this.settings.countdownDays;
    if (countdownDayLimit > 0) {
      const daysRemaining = this.daysUntilExpiry(expiryTimestamp);
      if (daysRemaining == null || daysRemaining > countdownDayLimit) return false;
    }
    return true;
  }

  parseClaimedPercent(coupon) {
    const rawValue =
      coupon?.claimed_percentage ??
      coupon?.claimedPercentage ??
      coupon?.usage_percentage ??
      coupon?.claim_rate;
    if (rawValue == null || rawValue === '') return 0;
    if (typeof rawValue === 'number' && !isNaN(rawValue)) {
      // Support both 0–1 fractions and 0–100 percentages.
      return Math.max(0, Math.min(100, rawValue > 0 && rawValue <= 1 ? rawValue * 100 : rawValue));
    }
    const numeric = parseFloat(String(rawValue).replace('%', '').trim());
    if (isNaN(numeric)) return 0;
    return Math.max(0, Math.min(100, numeric > 0 && numeric <= 1 ? numeric * 100 : numeric));
  }

  shouldShowClaimRate(claimedPercent) {
    if (!this.settings.showClaimRate) return false;
    if (claimedPercent <= 0) return false;
    return claimedPercent >= this.settings.minClaimRate;
  }

  refreshExpandHeight() {
    const descp = this.querySelector('[data-zc-theme-descp]');
    if (!descp) return;
    const maxHeight = descp.style.maxHeight;
    if (!maxHeight || maxHeight === '0px') return;
    descp.style.maxHeight = descp.scrollHeight + 'px';
  }

  formatCountdown(millisecondsLeft) {
    if (millisecondsLeft <= 0) return null;
    const totalSeconds = Math.floor(millisecondsLeft / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return (
      String(days).padStart(2, '0') +
      'D : ' +
      String(hours).padStart(2, '0') +
      'H : ' +
      String(minutes).padStart(2, '0') +
      'M : ' +
      String(seconds).padStart(2, '0') +
      'S'
    );
  }

  renderCoupons(coupons) {
    if (!this.couponsList || !this.cardTemplate) return;
    this.couponsList.replaceChildren();

    const countdownElements = [];

    coupons.forEach((coupon) => {
      const couponCard = this.cardTemplate.content.firstElementChild.cloneNode(true);
      const couponCode = coupon.coupon_codes?.[0]?.coupon_code || '';
      const couponName = (coupon.coupon_name || '').trim();
      const formattedDiscount = coupon.discount_value_formatted || '';
      const discountOffText = formattedDiscount + ' ' + this.discountOffLabel;
      const minimumOrderValue = Number(coupon.minimum_order_value);
      const hasMinimumOrder = !isNaN(minimumOrderValue) && minimumOrderValue > 0;
      const formattedMinimumAmount = this.currencySymbol + String(minimumOrderValue);
      const claimedPercent = this.parseClaimedPercent(coupon);
      const expiryTimestamp = this.parseExpiryTimestamp(coupon.expiry_time);
      const showCountdown = this.shouldShowCountdown(coupon, expiryTimestamp);
      const showClaimRate = this.shouldShowClaimRate(claimedPercent);

      const couponNameEl = couponCard.querySelector('[data-pdp-coupon-name]');
      if (couponNameEl) couponNameEl.textContent = couponName || discountOffText;

      const discountEl = couponCard.querySelector('[data-pdp-coupon-discount]');
      if (discountEl) discountEl.textContent = discountOffText;

      const descriptionEl = couponCard.querySelector('[data-pdp-coupon-desc]');
      if (descriptionEl && coupon.description) {
        descriptionEl.textContent = coupon.description;
        descriptionEl.classList.remove('hidden');
      }

      const minimumOrderEl = couponCard.querySelector('[data-pdp-coupon-min]');
      if (minimumOrderEl && hasMinimumOrder) {
        minimumOrderEl.textContent = this.applicableAboveLabel + ' ' + formattedMinimumAmount;
        minimumOrderEl.classList.remove('hidden');
      }

      const couponCodeEl = couponCard.querySelector('[data-pdp-coupon-code]');
      if (couponCodeEl && couponCode) {
        couponCodeEl.textContent = this.couponCodeLabel + ' ' + couponCode;
        couponCodeEl.classList.remove('hidden');
      }

      const countdownRow = couponCard.querySelector('[data-pdp-coupon-timer-row]');
      const countdownLabel = couponCard.querySelector('[data-pdp-coupon-timer-label]');
      const countdownEl = couponCard.querySelector('[data-pdp-coupon-timer]');
      if (showCountdown && countdownRow && countdownEl) {
        if (countdownLabel) countdownLabel.textContent = this.offerEndsLabel + ' ';
        countdownEl.setAttribute('data-zc-coupon-end', String(expiryTimestamp));
        countdownRow.classList.remove('hidden');
        countdownElements.push(countdownEl);
      }

      const claimRateTextEl = couponCard.querySelector('[data-pdp-coupon-claim-text]');
      const claimRateTrackEl = couponCard.querySelector('[data-pdp-coupon-claim-track]');
      const claimRateFillEl = couponCard.querySelector('[data-pdp-coupon-claim-fill]');
      if (showClaimRate) {
        if (claimRateTextEl) {
          claimRateTextEl.textContent =
            this.hurryClaimedLabel + ' ' + claimedPercent + '% ' + this.claimedLabel;
          claimRateTextEl.classList.remove('hidden');
        }
        if (claimRateTrackEl) claimRateTrackEl.classList.remove('hidden');
        if (claimRateFillEl) claimRateFillEl.style.width = claimedPercent + '%';
      }

      this.couponsList.appendChild(couponCard);
    });

    const updateCountdowns = () => {
      const nowMs = Date.now();
      countdownElements.forEach((countdownEl) => {
        const expiryTimestamp = parseInt(countdownEl.getAttribute('data-zc-coupon-end'), 10);
        const millisecondsLeft = expiryTimestamp - nowMs;
        if (millisecondsLeft <= 0) {
          countdownEl.textContent = this.expiredLabel;
        } else {
          countdownEl.textContent = this.formatCountdown(millisecondsLeft) || this.expiredLabel;
        }
      });
    };

    if (countdownElements.length) {
      updateCountdowns();
      this.countdownTimer = setInterval(updateCountdowns, 1000);
    }

    this.refreshExpandHeight();
  }
}

if (!customElements.get('product-coupons')) {
  customElements.define('product-coupons', ProductCoupons);
}
})();
