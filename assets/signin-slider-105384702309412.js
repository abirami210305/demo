(() => {
	class Signin extends HTMLElement {
	    connectedCallback() {
	        this.forgotPasswordBtn = this.querySelector("[data-zc-theme-forgot-password]");
	        this.backToLogin = this.querySelectorAll("[data-zc-theme-back-to-login]");
	        this.forgotPasswordPage = this.querySelector("[data-zc-theme-show-forgot]");
	        this.signupPage = this.querySelector("[data-zc-theme-show-signup]");
	        this.signinPage = this.querySelector("[data-zc-theme-sign-in]");

	        this.signupBtn = this.querySelector("[data-zc-theme-signup]");
	        this.closeBtn = this.querySelector("[data-zc-theme-btn-close]");

	        this.forgotPasswordBtn?.addEventListener("click", () => {
	            this.signinPage?.classList.add("hidden");
	            this.forgotPasswordPage?.classList.add("slide_left");
	            this.forgotPasswordPage?.classList.remove("hidden");
	        });
	        this.backToLogin.forEach((btn) => {
	            btn.addEventListener("click", () => {
	                if (this.forgotPasswordPage && !this.forgotPasswordPage.classList.contains("hidden")) {
	                    this.forgotPasswordPage.classList.add("hidden");
	                } else {
	                    this.signupPage?.classList.add("hidden");
	                }
	        
	                this.signinPage?.classList.remove("hidden");
	                this.forgotPasswordPage?.classList.remove("slide_left");
	            });
	        });

	        this.signupBtn?.addEventListener("click", () => {
	            this.signinPage?.classList.add("hidden");
	            this.signupPage?.classList.add("slide_left");
	            this.signupPage?.classList.remove("hidden");
	        });

	        this.closeBtn?.addEventListener("click", () => {
	            if ((this.forgotPasswordPage && !this.forgotPasswordPage.classList.contains("hidden")) || (this.signupPage && !this.signupPage.classList.contains("hidden"))) {
	                this.forgotPasswordPage?.classList.add("hidden");
	                this.signupPage?.classList.add("hidden");
	            }
	        });
	    }
	}
	if (!customElements.get('sign-in')) {
	  customElements.define('sign-in', Signin);
	}
})();
