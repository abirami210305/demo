import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class TabNavigation extends HTMLElement {
	    connectedCallback() {
	        const path = window.location.pathname;
	        this.profileTab = this.querySelector('[data-zc-theme-profile-tab]');
	        this.ordersTab = this.querySelector('[data-zc-theme-orders-tab]');
	        this.quotesTab = this.querySelector('[data-zc-theme-quotes-tab]');
	        this.addressTab = this.querySelector('[data-zc-theme-address-tab]');
	        this.menuToggle = this.querySelector('[data-zc-theme-account-menu-toggle]');
	        this.menuDropdown = this.querySelector('[data-zc-theme-account-menu-dropdown]');
	        this.menuOpenIcon = this.querySelector('[data-zc-theme-account-menu-open-icon]');
	        this.menuCloseIcon = this.querySelector('[data-zc-theme-account-menu-close-icon]');

	        const tabs = [this.profileTab, this.ordersTab, this.quotesTab, this.addressTab].filter(Boolean);

	        const showWhiteHideBlack = (tab) => {
	          tab.querySelectorAll('[data-zc-theme-tab-icon-white]').forEach(i => i.classList.remove('hidden'));
	          tab.querySelectorAll('[data-zc-theme-tab-icon-black]').forEach(i => i.classList.add('hidden'));
	        };

	        const showBlackHideWhite = (tab) => {
	          tab.querySelectorAll('[data-zc-theme-tab-icon-white]').forEach(i => i.classList.add('hidden'));
	          tab.querySelectorAll('[data-zc-theme-tab-icon-black]').forEach(i => i.classList.remove('hidden'));
	        };

	        let activeTab = this.addressTab;
	        if (path.includes('/account/orders')) {
	            activeTab = this.ordersTab;
	        } else if (path.includes('/account/profile')) {
	            activeTab = this.profileTab;
	        } else if (path.includes('/account/quotes') || path.includes('/account/quoterequests')) {
	            activeTab = this.quotesTab;
	        } else if (path.includes('/account/addresses')) {
	            activeTab = this.addressTab;
	        }

	        tabs.forEach((tab) => {
	            if (tab === activeTab) {
	                tab.classList.remove('body-text-color');
	                tab.classList.add("btn-primary-color", "alt-text-color");
	                showWhiteHideBlack(tab);
	                return;
	            }

	            tab.classList.add('body-text-color');
	            tab.classList.remove("btn-primary-color", "alt-text-color");
	            showBlackHideWhite(tab);
	        });

	        this.fetchCurrentUser();

	        if (this.menuToggle && this.menuDropdown) {
	            this.menuToggle.addEventListener('click', () => {
	                this.menuDropdown.classList.toggle('hidden');
	                if (this.menuOpenIcon && this.menuCloseIcon) {
	                    this.menuOpenIcon.classList.toggle('hidden');
	                    this.menuCloseIcon.classList.toggle('hidden');
	                }
	            });

	            this.menuDropdown.querySelectorAll('a').forEach((link) => {
	                link.addEventListener('click', () => {
	                    this.menuDropdown.classList.add('hidden');
	                    if (this.menuOpenIcon && this.menuCloseIcon) {
	                        this.menuOpenIcon.classList.remove('hidden');
	                        this.menuCloseIcon.classList.add('hidden');
	                    }
	                });
	            });
	        }
	    }

	    async fetchCurrentUser() {
	        try {
	            const response = await zcAdapter.getPortalUser();
	            if (!response.ok) {
	                return;
	            }

	            const data = await response.json();
	            const currentUser = data.current_user;

	            if (currentUser && currentUser.zuid) {
	                // Populate account tab navigation user info
	                document.querySelectorAll('[data-zc-theme-account-user-name]').forEach(el => {
	                    el.textContent = String(currentUser.user || '').trim() || (this.getAttribute('data-zc-fallback-name') || '');
	                });
	                document.querySelectorAll('[data-zc-theme-account-signout-url]').forEach(el => {
	                    el.href = currentUser.signout_url;
	                });

	                // Populate accounts-header user info
	                document.querySelectorAll('[data-zc-theme-account-header-user-name]').forEach(el => {
	                    el.textContent = String(currentUser.user || '').trim() || (this.getAttribute('data-zc-fallback-name') || '');
	                });
	                document.querySelectorAll('[data-zc-theme-account-header-signout-url]').forEach(el => {
	                    el.href = currentUser.signout_url;
	                });

	                // Show logged-in header, hide logged-out header
	                const headerWithUser = document.querySelector('[data-zc-theme-account-header-with-user]');
	                const headerNoUser = document.querySelector('[data-zc-theme-account-header-no-user]');
	                if (headerWithUser) {
	                    headerWithUser.classList.remove('hidden');
	                }
	                if (headerNoUser) {
	                    headerNoUser.classList.add('hidden');
	                }
	            } else {
	                const headerNoUser = document.querySelector('[data-zc-theme-account-header-no-user]');
	                const headerWithUser = document.querySelector('[data-zc-theme-account-header-with-user]');
	                if (headerNoUser) {
	                    headerNoUser.classList.remove('hidden');
	                    headerNoUser.classList.add('flex');
	                }
	                if (headerWithUser) {
	                    headerWithUser.classList.add('hidden');
	                }
	            }
	        } catch (error) {
	            document.querySelector('status-message')?.showError('Failed to load user details');
	        }
	    }
	}
	if (!customElements.get('tab-navigation')) {
	  customElements.define('tab-navigation', TabNavigation);
	}
})();
