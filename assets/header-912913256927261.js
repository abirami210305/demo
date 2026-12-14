import { zcAdapter } from './network-adapter-517015353411905.js';

function computeCartTotalUnits(cartData) {
	const items = Array.isArray(cartData?.items) ? cartData.items : [];
	if (items.length > 0) {
		return items.reduce((sum, item) => sum + (Number(item?.quantity) || 1), 0);
	}
	return Number(cartData?.item_count) || 0;
}

async function refreshCartCount() {
	try {
		const cartResponse = await zcAdapter.getStorefrontCart();
		if (!cartResponse.ok) {
			throw new Error(`Cart API error! Status: ${cartResponse.status}`);
		}
		const contentType = cartResponse.headers.get('content-type') || '';
		if (!contentType.includes('application/json')) {
			return null;
		}

		const cartData = await cartResponse.json();
		const cartCount = computeCartTotalUnits(cartData);

		document.querySelectorAll('[data-zc-cart-count]').forEach((cartCountEl) => {
			cartCountEl.textContent = cartCount;
			cartCountEl.classList.toggle('hidden', cartCount <= 0);
		});

		document.querySelectorAll('[data-zc-sidebar-cart-summary]').forEach((summaryEl) => {
			if (cartCount > 0) {
				const totalLabel = cartData.total_price_formatted ? ` (${cartData.total_price_formatted})` : '';
				summaryEl.textContent = `> ${cartCount} item${cartCount > 1 ? 's' : ''} in Cart${totalLabel}`;
			} else {
				summaryEl.textContent = '> Your Cart is Empty';
			}
		});

		return cartData;
	} catch (error) {
		return null;
	}
}

async function refreshQuoteCount() {
	if (!document.querySelector('[data-zc-theme-quote-count]')) {
		return;
	}

	try {
		const quoteResponse = await zcAdapter.getStorefrontQuote();
		if (!quoteResponse.ok) throw new Error(`Quote API error! Status: ${quoteResponse.status}`);

		const quoteData = await quoteResponse.json();
		const quoteCount = quoteData.item_count || 0;

		document.querySelectorAll('[data-zc-theme-quote-count]').forEach((quoteCountEl) => {
			quoteCountEl.textContent = quoteCount;
			quoteCountEl.classList.toggle('hidden', quoteCount <= 0);
		});
	} catch (error) {
		document.querySelector('status-message')?.showError('Failed to load quote count.');
	}
}

(() => {
	window.refreshCartCount = refreshCartCount;
	window.refreshQuoteCount = refreshQuoteCount;

	class Header extends HTMLElement {

	    connectedCallback() {
	        this.hamburgerIcon = this.querySelector('[data-zc-theme-hamburger-icon]');
	        this.closeIcon = this.querySelector('[data-zc-theme-close-icon]');
	        this.menuHamburgerIcon = this.querySelector('[data-zc-theme-menu-hamburger-icon]');
	        this.menuCloseIcon = this.querySelector('[data-zc-theme-menu-close-icon]');
	        this.headerSidebar = this.querySelector('[data-zc-theme-header-sidebar]');
	        this.sidebarOverlay = this.querySelector('[data-zc-theme-sidebar-overlay]');
	        this.drawerMenuSection = this.querySelector('[data-zc-theme-drawer-menu-section]');

	        this.updateHeaderHeight();
	        window.addEventListener('resize', () => this.updateHeaderHeight());
	        window.addEventListener('load', () => this.updateHeaderHeight());
	        if (typeof ResizeObserver !== 'undefined') {
	            const wrapper = document.querySelector('[data-zc-theme-site-header]');
	            const target = wrapper || this;
	            this._headerResizeObserver = new ResizeObserver(() => this.updateHeaderHeight());
	            this._headerResizeObserver.observe(target);
	        }

	        this.toggleHeaderSidebar = () => {
	            this.hamburgerIcon?.classList.add('hidden');

	            // fixed: reset currency overlay before opening sidebar so it cannot block clicks
	            const mobileConverter = this.headerSidebar?.querySelector('currency-converter');
	            if (mobileConverter && typeof mobileConverter.showMainView === 'function') {
	                mobileConverter.showMainView(true);
	            }
	            this.headerSidebar?.querySelectorAll('[data-zc-theme-open-currency-view]').forEach((btn) => {
	                btn.disabled = false;
	                btn.removeAttribute('disabled');
	            });

	            this.headerSidebar?.classList.remove('hidden', 'slide-out');
	            this.headerSidebar?.classList.add('slide-in');
	            this.sidebarOverlay?.classList.remove('hidden');
	            this.closeIcon?.classList.remove('hidden');
	            this.hamburgerIcon?.setAttribute('aria-expanded', 'true');
	            document.body.style.overflow = 'hidden';
	        };

	        this.closeHeaderSidebar = () => {
	            this.closeIcon?.classList.add('hidden');
	            this.headerSidebar?.classList.remove('slide-in');
	            this.headerSidebar?.classList.add('slide-out');
	            this.sidebarOverlay?.classList.add('hidden');
	            this.hamburgerIcon?.setAttribute('aria-expanded', 'false');
	            setTimeout(() => {
	                this.headerSidebar?.classList.add('hidden');
	                this.resetAllSidebarSubViews(true);
	            }, 300);
	            this.hamburgerIcon?.classList.remove('hidden');
	            document.body.style.overflow = '';
	        };

	        if (this.hamburgerIcon) {
	            this.hamburgerIcon.addEventListener('click', this.toggleHeaderSidebar);
	        }
	        if (this.closeIcon) {
	            this.closeIcon.addEventListener('click', this.closeHeaderSidebar);
	        }
	        if (this.sidebarOverlay) {
	            this.sidebarOverlay.addEventListener('click', this.closeHeaderSidebar);
	        }
	        if (this.menuHamburgerIcon) {
	            this.menuHamburgerIcon.addEventListener('click', this.toggleHeaderMenu);
	        }
	        if (this.menuCloseIcon) {
	            this.menuCloseIcon.addEventListener('click', this.closeHeaderMenu);
	        }

	        this.openSidebarSubView = (view) => {
	            if (!view) {
	                return;
	            }
	            view.classList.remove('hidden', 'slide-out-right');
	            view.classList.add('flex', 'slide-in-right');
	        };

	        this.closeSidebarSubView = (view, immediate = false) => {
	            if (!view) {
	                return;
	            }
	            if (immediate) {
	                view.classList.add('hidden');
	                view.classList.remove('flex', 'slide-in-right', 'slide-out-right');
	                return;
	            }
	            if (view.classList.contains('hidden')) {
	                return;
	            }
	            view.classList.remove('slide-in-right');
	            view.classList.add('slide-out-right');
	            setTimeout(() => {
	                view.classList.add('hidden');
	                view.classList.remove('flex', 'slide-out-right');
	            }, 300);
	        };

	        this.resetAllSidebarSubViews = (immediate = true) => {
	            this.headerSidebar?.querySelectorAll('[data-zc-theme-sidebar-menu-view], [data-zc-theme-sidebar-profile-view]').forEach((view) => {
	                view.classList.add('hidden');
	                view.classList.remove('flex', 'slide-in-right', 'slide-out-right');
	            });
	            const mobileConverter = this.headerSidebar?.querySelector('currency-converter');
	            if (mobileConverter && typeof mobileConverter.showMainView === 'function') {
	                mobileConverter.showMainView(immediate);
	            }
	        };

	        this.headerSidebar?.addEventListener('click', (event) => {
	            const openCurrencyBtn = event.target.closest('[data-zc-theme-open-currency-view]');
	            if (openCurrencyBtn && this.headerSidebar.contains(openCurrencyBtn)) {
	                const converter = this.headerSidebar.querySelector('currency-converter');
	                if (converter && typeof converter.showCurrencyView === 'function') {
	                    converter.showCurrencyView();
	                }
	                return;
	            }
	            const openBtn = event.target.closest('[data-zc-theme-sidebar-open-menu]');
	            if (openBtn && this.headerSidebar.contains(openBtn)) {
	                const key = openBtn.getAttribute('data-zc-theme-sidebar-open-menu');
	                const view = Array.from(this.headerSidebar.querySelectorAll('[data-zc-theme-sidebar-menu-view]'))
	                    .find((el) => el.getAttribute('data-zc-theme-sidebar-menu-view') === key);
	                this.openSidebarSubView(view);
	                return;
	            }
	            const backBtn = event.target.closest('[data-zc-theme-sidebar-menu-back]');
	            if (backBtn && this.headerSidebar.contains(backBtn)) {
	                const view = backBtn.closest('[data-zc-theme-sidebar-menu-view]');
	                this.closeSidebarSubView(view);
	            }
	        });

	        const sidebarProfileOpen = this.headerSidebar?.querySelector('[data-zc-theme-sidebar-open-profile]');
	        const sidebarProfileBack = this.headerSidebar?.querySelector('[data-zc-theme-sidebar-profile-back]');
	        const sidebarProfileView = this.headerSidebar?.querySelector('[data-zc-theme-sidebar-profile-view]');
	        sidebarProfileOpen?.addEventListener('click', () => this.openSidebarSubView(sidebarProfileView));
	        sidebarProfileBack?.addEventListener('click', () => this.closeSidebarSubView(sidebarProfileView));

	        this.profileIcon = document.querySelector('[data-zc-theme-profile-icon]');
	        this.accountPanel = document.querySelector('[data-zc-theme-more-menu-panel]');
	        this.accountOverlay = document.querySelector('[data-zc-theme-more-menu-overlay]');
	        this.profileView = this.accountPanel?.querySelector('[data-zc-theme-profile-view]');
	        this.openProfileViewBtn = this.accountPanel?.querySelector('[data-zc-theme-open-profile-view]');
	        this.profileBackBtn = this.accountPanel?.querySelector('[data-zc-theme-profile-back]');

	        this.focusFirstIn = (container) => {
	            if (!container) {
	                return;
	            }
	            const focusable = container.querySelector(
	                'a[href]:not([tabindex="-1"]), button:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])'
	            );
	            focusable?.focus({ preventScroll: true });
	        };

	        this.openAccountPanel = (e) => {
	            e?.stopPropagation();
	            if (!this.accountPanel) {
	                return;
	            }
	            this.mainView?.removeAttribute('inert');
	            const converter = this.accountPanel.querySelector('currency-converter');
	            if (converter && typeof converter.showMainView === 'function') {
	                converter.showMainView(true);
	            }
	            this.closeProfileView(true);
	            this.accountPanel.querySelectorAll('[data-zc-theme-open-currency-view]').forEach((btn) => {
	                btn.disabled = false;
	                btn.removeAttribute('disabled');
	            });
	            this.accountOverlay?.classList.remove('hidden');
	            this.accountPanel.classList.remove('hidden', 'slide-out-right');
	            this.accountPanel.classList.add('slide-in-right');
	            this.profileIcon?.setAttribute('aria-expanded', 'true');
	            requestAnimationFrame(() => this.focusFirstIn(this.accountPanel.querySelector('[data-zc-theme-main-view]') || this.accountPanel));
	        };

	        this.closeAccountPanel = () => {
	            if (!this.accountPanel || this.accountPanel.classList.contains('hidden')) {
	                return;
	            }
	            const focusWasInside = this.accountPanel.contains(document.activeElement);
	            this.accountPanel.classList.remove('slide-in-right');
	            this.accountPanel.classList.add('slide-out-right');
	            this.accountOverlay?.classList.add('hidden');
	            this.profileIcon?.setAttribute('aria-expanded', 'false');
	            setTimeout(() => {
	                this.accountPanel?.classList.add('hidden');
	                const converter = this.accountPanel?.querySelector('currency-converter');
	                if (converter && typeof converter.showMainView === 'function') {
	                    converter.showMainView(true);
	                }
	                this.closeProfileView(true);
	            }, 300);
	            if (focusWasInside) {
	                this.profileIcon?.focus({ preventScroll: true });
	            }
	        };

	        this.mainView = this.accountPanel?.querySelector('[data-zc-theme-main-view]');

	        this.openProfileView = () => {
	            if (!this.profileView) {
	                return;
	            }
	            this.profileView.style.pointerEvents = 'auto';
	            this.profileView.classList.remove('hidden', 'slide-out-right');
	            this.profileView.classList.add('flex', 'slide-in-right');
	            this.focusFirstIn(this.profileView);
	            this.mainView?.setAttribute('inert', '');
	        };

	        this.closeProfileView = (immediate = false) => {
	            if (!this.profileView) {
	                return;
	            }
	            this.mainView?.removeAttribute('inert');
	            if (immediate) {
	                this.profileView.classList.add('hidden');
	                this.profileView.classList.remove('flex', 'slide-in-right', 'slide-out-right');
	                this.profileView.style.pointerEvents = 'none';
	                return;
	            }
	            if (this.profileView.classList.contains('hidden')) {
	                return;
	            }
	            this.profileView.classList.remove('slide-in-right');
	            this.profileView.classList.add('slide-out-right');
	            this.profileView.style.pointerEvents = 'none';
	            setTimeout(() => {
	                this.profileView.classList.add('hidden');
	                this.profileView.classList.remove('flex', 'slide-out-right');
	            }, 300);
	            this.openProfileViewBtn?.focus({ preventScroll: true });
	        };

	        this.closeAccountPanelOnEscape = (e) => {
	            if (e.key === 'Escape' && this.accountPanel && !this.accountPanel.classList.contains('hidden')) {
	                this.closeAccountPanel();
	                this.profileIcon?.focus({ preventScroll: true });
	            }
	        };

	        this.handleAccountPanelFocusOut = (event) => {
	            if (!this.accountPanel || this.accountPanel.classList.contains('hidden')) return;
	            const target = event.target;
	            if (this.accountPanel.contains(target)) return;
	            if (this.profileIcon?.contains(target)) return;
	            if (!target || target === document.body || target === document.documentElement) return;
	            // fixed: skip auto-close while currency sub-view is visible
	            const currencyView = this.accountPanel.querySelector('[data-zc-theme-currency-view]');
	            if (currencyView && !currencyView.classList.contains('hidden')) return;
	            if (this.profileView && !this.profileView.classList.contains('hidden')) return;
	            this.closeAccountPanel();
	        };

	        if (this.profileIcon && this.accountPanel) {
	            this.profileIcon.addEventListener('click', this.openAccountPanel);
	            this.accountOverlay?.addEventListener('click', this.closeAccountPanel);
	            document.addEventListener('keydown', this.closeAccountPanelOnEscape);
	            document.addEventListener('focusin', this.handleAccountPanelFocusOut);

	            // Open currency — bubble phase only, no stopPropagation (capture was blocking list selection)
	            this.accountPanel.addEventListener('click', (event) => {
	                const openBtn = event.target.closest('[data-zc-theme-open-currency-view]');
	                if (!openBtn || !this.accountPanel.contains(openBtn)) {
	                    return;
	                }
	                const converter = this.accountPanel.querySelector('currency-converter');
	                if (converter && typeof converter.showCurrencyView === 'function') {
	                    converter.showCurrencyView();
	                }
	            });
	        }
	        this.openProfileViewBtn?.addEventListener('click', () => this.openProfileView());
	        this.profileBackBtn?.addEventListener('click', () => this.closeProfileView());

	        this.setupMenubarOverflow();
	        this.setupMenubarDropdowns();

	        window.addEventListener('resize', () => this.scheduleMenubarOverflow());

	        this.fetchCurrentUser().then(() => this.getCartCall());

	        const signinLinks = this.querySelectorAll('a[href="/signin"]');
	        signinLinks.forEach(link => {
	            const currentPath = window.location.pathname + window.location.search;
	            link.href = `/signin?to_url=${encodeURIComponent(currentPath)}`;
	        });
	    }

	    setupMenubarDropdowns() {
	        const menubar = this.querySelector('[data-zc-theme-menubar]');
	        if (!menubar) {
	            return;
	        }
	        const closeAll = (exceptItem = null) => {
	            menubar.querySelectorAll('.iahe-nav-item.is-open, .iahe-nav-subitem.is-open').forEach((item) => {
	                if (exceptItem && (item === exceptItem || item.contains(exceptItem))) {
	                    return;
	                }
	                item.classList.remove('is-open');
	                const toggle = item.querySelector(':scope > [data-zc-theme-dropdown-toggle]');
	                if (toggle) {
	                    toggle.setAttribute('aria-expanded', 'false');
	                }
	            });
	        };
	        const fitDropdownInViewport = (parentItem) => {
	            const panel = parentItem.querySelector(':scope > .iahe-nav-dropdown, :scope > .iahe-nav-subdropdown');
	            if (!panel) {
	                return;
	            }
	            panel.classList.remove('iahe-flip-left');
	            const rect = panel.getBoundingClientRect();
	            if (rect.right > window.innerWidth - 8) {
	                panel.classList.add('iahe-flip-left');
	            }
	        };

	        menubar.addEventListener('click', (event) => {
	            const toggleBtn = event.target.closest('[data-zc-theme-dropdown-toggle]');
	            if (toggleBtn && menubar.contains(toggleBtn)) {
	                event.preventDefault();
	                event.stopPropagation();
	                const parentItem = toggleBtn.closest('.iahe-nav-subitem, .iahe-nav-item');
	                if (!parentItem) {
	                    return;
	                }
	                const willOpen = !parentItem.classList.contains('is-open');
	                closeAll(parentItem);
	                parentItem.classList.toggle('is-open', willOpen);
	                toggleBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
	                if (willOpen) {
	                    fitDropdownInViewport(parentItem);
	                }
	                return;
	            }

	            const anchor = event.target.closest('a[href]');
	            if (anchor && menubar.contains(anchor)) {
	                const href = (anchor.getAttribute('href') || '').trim();
	                if (!href || href === '#' || href.startsWith('javascript:')) {
	                    event.preventDefault();
	                    event.stopPropagation();
	                    const parentItem = anchor.closest('.iahe-nav-subitem, .iahe-nav-item');
	                    if (parentItem) {
	                        const willOpen = !parentItem.classList.contains('is-open');
	                        closeAll(parentItem);
	                        parentItem.classList.toggle('is-open', willOpen);
	                        if (willOpen) {
	                            fitDropdownInViewport(parentItem);
	                        }
	                    }
	                } else {
	                    closeAll();
	                }
	            }
	        });

	        this._closeMenubarOnDocClick = (event) => {
	            if (!menubar.contains(event.target)) {
	                closeAll();
	            }
	        };
	        this._closeMenubarOnEsc = (event) => {
	            if (event.key === 'Escape') {
	                closeAll();
	            }
	        };
	        document.addEventListener('click', this._closeMenubarOnDocClick);
	        document.addEventListener('keydown', this._closeMenubarOnEsc);
	    }

	    toggleHeaderMenu = () => {
	        this.menuHamburgerIcon?.classList.add('hidden');
	        this.menuCloseIcon?.classList.remove('hidden');
	        this.menuHamburgerIcon?.setAttribute('aria-expanded', 'true');
	        this.drawerMenuSection?.classList.remove('hidden', 'slide-out');
	        this.drawerMenuSection?.classList.add('slide-in');
	    }

	    closeHeaderMenu = () => {
	        this.drawerMenuSection?.classList.remove('slide-in');
	        this.drawerMenuSection?.classList.add('slide-out');
	        this.menuHamburgerIcon?.setAttribute('aria-expanded', 'false');
	        setTimeout(() => {
	            this.drawerMenuSection?.classList.add('hidden');
	            this.menuHamburgerIcon?.classList.remove('hidden');
	            this.menuCloseIcon?.classList.add('hidden');
	        }, 300);
	    }

	    setupMenubarOverflow() {
	        this.menubar = this.querySelector('[data-zc-theme-menubar]');
	        if (!this.menubar) {
	            return;
	        }
	        this.menuItems = Array.from(this.menubar.querySelectorAll('[data-zc-theme-menu-item]'));
	        this.moreItem = this.menubar.querySelector('[data-zc-theme-menu-more]');
	        this.moreList = this.moreItem?.querySelector('[data-zc-theme-more-list]');
	        if (!this.moreItem || !this.moreList) {
	            return;
	        }

	        this.menubarWrapper = this.menubar.parentElement;
	        this.layoutMenubarOverflow();
	        if (document.readyState !== 'complete') {
	            window.addEventListener('load', () => this.layoutMenubarOverflow(), { once: true });
	        }
	    }

	    scheduleMenubarOverflow() {
	        if (!this.menubar) {
	            return;
	        }
	        clearTimeout(this._menubarOverflowTimer);
	        this._menubarOverflowTimer = setTimeout(() => this.layoutMenubarOverflow(), 100);
	    }

	    layoutMenubarOverflow() {
	        if (!this.menubar || !this.moreItem || !this.moreList) {
	            return;
	        }

	        this.menuItems.forEach((item) => { item.style.display = ''; });
	        this.moreItem.classList.add('hidden');
	        this.moreList.innerHTML = '';

	        if (window.innerWidth < 1024) {
	            return;
	        }

	        const headerInner = this.menubarWrapper?.parentElement;
	        if (!headerInner) {
	            return;
	        }
	        const headerInnerWidth = headerInner.clientWidth;

	        let leftWidth = 0;
	        let rightWidth = 0;
	        const wrapperRect = this.menubarWrapper.getBoundingClientRect();
	        const wrapperCenter = wrapperRect.left + wrapperRect.width / 2;
	        Array.from(headerInner.children).forEach((child) => {
	            if (child === this.menubarWrapper) {
	                return;
	            }
	            if (getComputedStyle(child).display === 'none') {
	                return;
	            }
	            const r = child.getBoundingClientRect();
	            const childCenter = r.left + r.width / 2;
	            if (childCenter < wrapperCenter) {
	                leftWidth += r.width;
	            } else {
	                rightWidth += r.width;
	            }
	        });
	        const safetyGap = 48;
	        const available = headerInnerWidth - 2 * Math.max(leftWidth, rightWidth) - safetyGap;
	        if (available <= 0) {
	            this.moreItem.classList.remove('hidden');
	            this.menuItems.forEach((item) => {
	                item.style.display = 'none';
	                this.moreList.appendChild(this.buildOverflowItem(item));
	            });
	            return;
	        }

	        const widthOf = (el) => {
	            const style = getComputedStyle(el);
	            return el.offsetWidth + parseFloat(style.marginLeft || 0) + parseFloat(style.marginRight || 0);
	        };
	        const itemWidths = this.menuItems.map(widthOf);
	        const totalWidth = itemWidths.reduce((a, b) => a + b, 0);

	        if (totalWidth <= available) {
	            return;
	        }

	        this.moreItem.classList.remove('hidden');
	        const moreWidth = widthOf(this.moreItem);

	        let used = moreWidth;
	        let cutoff = -1;
	        for (let i = 0; i < this.menuItems.length; i++) {
	            if (used + itemWidths[i] > available) {
	                cutoff = i;
	                break;
	            }
	            used += itemWidths[i];
	        }
	        if (cutoff === -1) {
	            this.moreItem.classList.add('hidden');
	            return;
	        }

	        for (let i = cutoff; i < this.menuItems.length; i++) {
	            const item = this.menuItems[i];
	            item.style.display = 'none';
	            this.moreList.appendChild(this.buildOverflowItem(item));
	        }
	    }

	    buildOverflowItem(menuItem) {
	        const topLink = menuItem.querySelector(':scope > a, :scope > div > a, :scope > button[data-zc-theme-dropdown-toggle]');
	        const dropdown = menuItem.querySelector(':scope > [data-zc-theme-menu-dropdown]');
	        const childUl = dropdown?.querySelector('ul');
	        const directAnchors = dropdown ? Array.from(dropdown.querySelectorAll(':scope > a, :scope > .iahe-nav-subitem > a')) : [];
	        const hasChildren = Boolean((childUl && childUl.children.length > 0) || directAnchors.length > 0);

	        const arrowRightSvg = '<svg width="5" height="10" viewBox="0 0 5 10" fill="none"><path d="M0.86882 0.736328L0.026123 1.44077L2.96239 4.95859L0.026123 8.47641L0.86882 9.18085L4.39322 4.95859L0.86882 0.736328Z" fill="currentColor"/></svg>';

	        const li = document.createElement('li');
	        li.className = 'group/child relative bg-white h-[50px] flex items-center hover:bg-gray-50 first:rounded-t-xl last:rounded-b-xl';

	        const a = document.createElement('a');
	        const topHref = topLink?.getAttribute('href');
	        a.href = topHref || (directAnchors[0]?.getAttribute('href') || '#');
	        a.className = 'body-text-color flex items-center justify-between gap-2 w-full px-5 py-2 text-base cursor-pointer hover:opacity-70';

	        const nameSpan = document.createElement('span');
	        nameSpan.className = 'whitespace-nowrap';
	        nameSpan.textContent = (topLink?.textContent || '').replace(/[▾▸›]/g, '').trim();
	        a.appendChild(nameSpan);

	        if (hasChildren) {
	            const arrowSpan = document.createElement('span');
	            arrowSpan.className = 'shrink-0 transition-transform duration-300 ease-in-out group-hover/child:rotate-90 group-focus-within/child:rotate-90';
	            arrowSpan.innerHTML = arrowRightSvg;
	            a.appendChild(arrowSpan);
	        }

	        li.appendChild(a);

	        if (hasChildren) {
	            const flyout = document.createElement('ul');
	            flyout.className = 'hidden group-hover/child:block group-focus-within/child:block absolute left-full top-0 bg-white w-[220px] shadow-lg z-50 rounded-xl';

	            const childAnchors = childUl
	                ? Array.from(childUl.children).map((childLi) => childLi.querySelector(':scope > a')).filter(Boolean)
	                : directAnchors;

	            childAnchors.forEach((childAnchor) => {
	                const subLi = document.createElement('li');
	                subLi.className = 'group/sub h-[50px] flex items-center bg-white hover:bg-gray-50 first:rounded-t-xl last:rounded-b-xl';
	                const subA = document.createElement('a');
	                subA.href = childAnchor.getAttribute('href') || '#';
	                subA.className = 'body-text-color block w-full px-5 py-2 text-sm whitespace-nowrap cursor-pointer hover:opacity-70';
	                subA.textContent = childAnchor.textContent.trim();
	                subLi.appendChild(subA);
	                flyout.appendChild(subLi);
	            });
	            li.appendChild(flyout);
	        }

	        return li;
	    }

	    async getCartCall() {
	        await refreshCartCount();
	        const accountsEnabled = this.getAttribute('data-zc-customer-accounts-enabled') === 'true';
	        if (accountsEnabled && this.portalUserSignedIn) {
	            await refreshQuoteCount();
	        }
	    }

	    async fetchCurrentUser() {
	        const accountsEnabled = this.getAttribute('data-zc-customer-accounts-enabled') === 'true';
	        this.portalUserSignedIn = false;
	        if (!accountsEnabled) {
	            return;
	        }

	        try {
	            const response = await zcAdapter.getPortalUser();
	            if (!response.ok) throw new Error(`User API error! Status: ${response.status}`);

	            const data = await response.json();
	            const currentUser = data.current_user;
	            this.portalUserSignedIn = !!(currentUser && Object.keys(currentUser).length > 0);

	            if (this.portalUserSignedIn) {
	                document.querySelectorAll('[data-zc-theme-before-sign-in]').forEach((el) => el.classList.add('hidden'));
	                document.querySelectorAll('[data-zc-theme-after-sign-in]').forEach((afterSignIn) => {
	                    afterSignIn.classList.remove('hidden');
	                    if (!afterSignIn.dataset.zcNoFlex) {
	                        afterSignIn.classList.add('flex');
	                    }
	                });

	                this.querySelector('[data-zc-theme-mobile-before-sign-in]')?.classList.add('hidden');
	                const mobileAfterSignIn = this.querySelector('[data-zc-theme-mobile-after-sign-in]');
	                mobileAfterSignIn?.classList.remove('hidden');
	                mobileAfterSignIn?.classList.add('flex');

	                const displayName = String(currentUser.user || '').trim() || (this.getAttribute('data-zc-fallback-name') || '');
	                document.querySelectorAll('[data-zc-theme-user-greeting]').forEach((el) => {
	                  el.textContent = displayName;
	                });

	                document.querySelectorAll('[data-zc-theme-desktop-user-name]').forEach(el => {
	                    el.textContent = displayName;
	                });
	                document.querySelectorAll('[data-zc-theme-mobile-user-name]').forEach(el => {
	                    el.textContent = displayName;
	                });

	                document.querySelectorAll('[data-zc-theme-signout-url]').forEach(el => {
	                    el.href = currentUser.signout_url || '/signin';
	                });
	            } else {
	                this.showBeforeSignIn();
	            }
	        } catch (error) {
	            this.showBeforeSignIn();
	        }
	    }

	    showBeforeSignIn() {
	        document.querySelectorAll('[data-zc-theme-before-sign-in]').forEach((beforeSignIn) => {
	            beforeSignIn.classList.remove('hidden');
	            if (!beforeSignIn.dataset.zcNoFlex) {
	                beforeSignIn.classList.add('flex');
	            }
	        });
	        document.querySelectorAll('[data-zc-theme-after-sign-in]').forEach((el) => el.classList.add('hidden'));

	        const mobileBeforeSignIn = this.querySelector('[data-zc-theme-mobile-before-sign-in]');
	        mobileBeforeSignIn?.classList.remove('hidden');
	        mobileBeforeSignIn?.classList.add('flex');
	        this.querySelector('[data-zc-theme-mobile-after-sign-in]')?.classList.add('hidden');
	    }

	    updateHeaderHeight() {
	        const wrapper = document.querySelector('[data-zc-theme-site-header]');
	        const target = wrapper || this;
	        document.documentElement.style.setProperty('--header-height', `${target.getBoundingClientRect().bottom}px`);
	    }

	    disconnectedCallback() {
	        this.hamburgerIcon?.removeEventListener('click', this.toggleHeaderSidebar);
	        this.closeIcon?.removeEventListener('click', this.closeHeaderSidebar);
	        this.sidebarOverlay?.removeEventListener('click', this.closeHeaderSidebar);
	        this.profileIcon?.removeEventListener('click', this.openAccountPanel);
	        this.accountOverlay?.removeEventListener('click', this.closeAccountPanel);
	        document.removeEventListener('keydown', this.closeAccountPanelOnEscape);
	        document.removeEventListener('focusin', this.handleAccountPanelFocusOut);
	        if (this._closeMenubarOnDocClick) {
	            document.removeEventListener('click', this._closeMenubarOnDocClick);
	        }
	        if (this._closeMenubarOnEsc) {
	            document.removeEventListener('keydown', this._closeMenubarOnEsc);
	        }
	        if (this._headerResizeObserver) {
	            this._headerResizeObserver.disconnect();
	            this._headerResizeObserver = null;
	        }
	    }
	}
	if (!customElements.get('app-header')) {
	  customElements.define('app-header', Header);
	}
})();
