import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class CaptchaHandler extends HTMLElement {
	  static CAPTCHA_CDN = "https://static.localzohocdn.com/zohosecurity/v8.2.0-beta/js";
	  static scriptsLoaded = false;
	  static wcRegistered = false;

	  static CAPTCHA_CLASSES = {
	    captchaContainer: "aura-captcha-container",
	    robotSection: "aura-robot-section",
	    robotCheckbox: "aura-robot-check",
	    robotLabel: "aura-robot-label",
	    statusSection: "aura-status-section",
	    statusLabel: "aura-status-label",
	    loadingSection: "aura-loading-section",
	    loader: "aura-loader",
	    loaderBall: "aura-ball",
	    captchaSection: "aura-captcha-section",
	    captchaHeader: "aura-captcha-label",
	    captchaBody: "aura-captcha-ui",
	    captchaFooter: "aura-captcha-footer",
	    refreshButton: "aura-captcha-footer-btn",
	    audioButton: "aura-captcha-footer-btn",
	    visualButton: "aura-captcha-footer-btn",
	    resetButton: "aura-reset-button",
	    verifyButton: "aura-verify-button",
	    retryButton: "aura-retry-button",
	    reportButton: "aura-captcha-footer-btn",
	    infoButton: "aura-captcha-footer-btn",
	    reportSection: "aura-report-section",
	    reportTitle: "aura-report-title",
	    reportOptions: "aura-report-options",
	    reportComments: "aura-report-comments",
	    reportCloseButton: "aura-report-close-button",
	    reportSubmitButton: "aura-report-submit-button",
	    infoSection: "aura-info-section",
	    infoTitle: "aura-info-title",
	    infoContent: "aura-info-content",
	    infoCloseButton: "aura-info-close-button",
	  };

	  constructor() {
	    super();
	    this.passToken = null;
	    this.errorElement = null;
	  }

	  connectedCallback() {
	    this.mode = this.dataset.zcThemeMode || "inline";
	    this.errorElement = this.querySelector("[data-zc-theme-captcha-error]");
	  }

	  getPassToken() {
	    return this.passToken;
	  }

	  resetPassToken() {
	    this.passToken = null;
	  }

	  showError() {
	    this.errorElement?.classList.remove("hidden");
	  }

	  hideError() {
	    this.errorElement?.classList.add("hidden");
	  }

	  static loadScript(src) {
	    return new Promise((resolve, reject) => {
	      const existing = document.querySelector(`script[src="${src}"]`);
	      if (existing) {
	        resolve();
	        return;
	      }
	      const script = document.createElement("script");
	      script.src = src;
	      script.onload = resolve;
	      script.onerror = reject;
	      document.head.appendChild(script);
	    });
	  }

	  static async loadCaptchaScripts() {
	    if (CaptchaHandler.scriptsLoaded) {
	      return;
	    }
	    await CaptchaHandler.loadScript(`${CaptchaHandler.CAPTCHA_CDN}/security-captcha.js`);
	    await CaptchaHandler.loadScript(`${CaptchaHandler.CAPTCHA_CDN}/security-captcha-wc.js`);
	    await CaptchaHandler.loadScript(`${CaptchaHandler.CAPTCHA_CDN}/security-captcha-i18n.js`);
	    CaptchaHandler.scriptsLoaded = true;
	  }

	  static registerWebComponent() {
	    if (CaptchaHandler.wcRegistered) {
	      return;
	    }
	    if (typeof ZWAF === "undefined" || !ZWAF.CaptchaWC || !ZWAF.Captcha) {
	      return;
	    }
	    if (!customElements.get("z-captcha")) {
	      ZWAF.CaptchaWC(ZWAF.Captcha, "z-captcha");
	    }
	    CaptchaHandler.wcRegistered = true;
	  }

	  async initCaptcha() {
	    try {
	      await CaptchaHandler.loadCaptchaScripts();
	      CaptchaHandler.registerWebComponent();

	      // Remove old z-captcha and create fresh one
	      const oldCaptchaEle = this.querySelector("z-captcha");
	      if (oldCaptchaEle) {
	        oldCaptchaEle.remove();
	      }
	      const captchaEle = document.createElement("z-captcha");
	      captchaEle.setAttribute("mode", this.mode);
	      if (this.errorElement) {
	        this.insertBefore(captchaEle, this.errorElement);
	      } else {
	        this.prepend(captchaEle);
	      }

	      // Fetch fresh digest
	      this.passToken = null;
	      const res = await zcAdapter.fetch("/captcha/digest");
	      const data = await res.json();
	      captchaEle.setAttribute("digest", data.digest);
	      captchaEle.config = {
	        digest: data.digest,
	        captchaClasses: CaptchaHandler.CAPTCHA_CLASSES,
	      };

	      // Set callbacks
	      captchaEle.onsubmit = (event) => {
	        this.passToken = event?.detail?.token || event;
	        this.hideError();
	        this.dispatchEvent(new CustomEvent("captcha-success", {
	          detail: { token: this.passToken },
	          bubbles: true,
	        }));
	      };
	      captchaEle.onerror = (error) => {
	        this.passToken = null;
	        this.dispatchEvent(new CustomEvent("captcha-error", {
	          detail: { error: error },
	          bubbles: true,
	        }));
	        this.initCaptcha();
	      };

	      // Hide error on user interaction
	      captchaEle.addEventListener("click", () => {
	        this.hideError();
	      });
	      captchaEle.addEventListener("input", () => {
	        this.hideError();
	      });
	    } catch (err) {
	    }
	  }
	}
	if (!customElements.get('captcha-handler')) {
	  customElements.define('captcha-handler', CaptchaHandler);
	}
})();
