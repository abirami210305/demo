(() => {
  class ContentTabs extends HTMLElement {
    connectedCallback() {
      this.tabs = Array.from(this.querySelectorAll('[data-zc-theme-content-tab]'));
      this.panels = Array.from(this.querySelectorAll('[data-zc-theme-content-panel]'));
      if (this.tabs.length === 0) {
        return;
      }

      this.onTabClick = this.onTabClick.bind(this);
      this.onTabKeydown = this.onTabKeydown.bind(this);

      this.tabs.forEach((tab, index) => {
        tab.addEventListener('click', this.onTabClick);
        tab.addEventListener('keydown', this.onTabKeydown);
        if (!tab.hasAttribute('data-zc-theme-content-tab-index')) {
          tab.setAttribute('data-zc-theme-content-tab-index', String(index));
        }
      });

      var initial = this.tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
      this.activateTab(initial >= 0 ? initial : 0, false);
    }

    disconnectedCallback() {
      this.tabs.forEach((tab) => {
        tab.removeEventListener('click', this.onTabClick);
        tab.removeEventListener('keydown', this.onTabKeydown);
      });
    }

    onTabClick(event) {
      var tab = event.currentTarget;
      var index = parseInt(tab.getAttribute('data-zc-theme-content-tab-index'), 10);
      if (Number.isNaN(index)) {
        return;
      }
      this.activateTab(index, true);
    }

    onTabKeydown(event) {
      var key = event.key;
      if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'Home' && key !== 'End') {
        return;
      }

      event.preventDefault();
      var current = parseInt(event.currentTarget.getAttribute('data-zc-theme-content-tab-index'), 10);
      if (Number.isNaN(current)) {
        return;
      }

      var next = current;
      if (key === 'ArrowLeft') {
        next = (current - 1 + this.tabs.length) % this.tabs.length;
      }
      if (key === 'ArrowRight') {
        next = (current + 1) % this.tabs.length;
      }
      if (key === 'Home') {
        next = 0;
      }
      if (key === 'End') {
        next = this.tabs.length - 1;
      }

      this.activateTab(next, true);
      this.tabs[next]?.focus();
    }

    activateTab(index, announce) {
      this.tabs.forEach((tab, i) => {
        var selected = i === index;
        tab.setAttribute('aria-selected', selected ? 'true' : 'false');
        tab.setAttribute('tabindex', selected ? '0' : '-1');
        tab.classList.toggle('is-active', selected);
      });

      this.panels.forEach((panel, i) => {
        var selected = i === index;
        panel.hidden = !selected;
        panel.classList.toggle('is-active', selected);
        if (announce) {
          panel.setAttribute('aria-hidden', selected ? 'false' : 'true');
        }
      });

      var activeTab = this.tabs[index];
      var tabList = this.querySelector('[role="tablist"]');
      if (activeTab && tabList && typeof activeTab.scrollIntoView === 'function') {
        var listRect = tabList.getBoundingClientRect();
        var tabRect = activeTab.getBoundingClientRect();
        if (tabRect.left < listRect.left || tabRect.right > listRect.right) {
          activeTab.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
        }
      }
    }
  }

  if (!customElements.get('content-tabs')) {
    customElements.define('content-tabs', ContentTabs);
  }
})();
