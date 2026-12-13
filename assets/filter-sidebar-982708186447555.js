(() => {
	class FilterSideBar extends HTMLElement {
	  connectedCallback() {
	    this.filterBtn = document.querySelector('[data-zc-theme-filter-btn]');
	    this.desktopSideBar = this.querySelector('[data-zc-theme-sidebar]');
	    this.desktopCloseBtn = this.desktopSideBar.querySelector('[data-zc-theme-close-btn]');
	    this.overlay = this.querySelector('[data-zc-theme-overlay]');
	    this.mobileSideBar = this.querySelector('[data-zc-theme-filter-container]');
	    this.mobileCloseBtn = this.mobileSideBar.querySelector('[data-zc-theme-close-filter]'); 
	   
	    this.filterBtn?.addEventListener('click', this.openSideBar);
	    this.mobileCloseBtn?.addEventListener('click', this.closeSideBar);
	    this.desktopCloseBtn?.addEventListener('click', this.closeSideBar);
	    this.overlay?.addEventListener('click', this.closeSideBar);

	    window.addEventListener('resize',this.onScreenSizeChange);
	  }

	  isTabletOrDesktop = () =>{
	    return  window.matchMedia('(min-width: 768px)').matches;
	  }

	  disconnectedCallback() {
	    this.filterBtn?.removeEventListener('click', this.openSideBar);
	    this.mobileCloseBtn?.removeEventListener('click', this.closeSideBar);
	    this.desktopCloseBtn?.removeEventListener('click', this.closeSideBar);
	    this.overlay?.removeEventListener('click', this.closeSideBar);
	    window.removeEventListener('resize', this.onScreenSizeChange);
	  }

	  onScreenSizeChange = () => {
	    if(this.isTabletOrDesktop()){
	      this.desktopSideBar.classList.add('bg-color');
	    }
	    this.overlay.classList.add('hidden');
	    this.desktopSideBar.classList.add('hidden');
	  }


	  toggleSidebar = (isOpen) => {
	    this.desktopSideBar.classList.remove('hidden');
	    const isDesktop = this.isTabletOrDesktop();
	    if(isDesktop){
	      this.mobileSideBar.classList.remove('slide-right','slide-left');
	      this.desktopSideBar.classList.toggle('right-0', isOpen);
	      this.desktopSideBar.classList.toggle('right-[-100%]', !isOpen);
	    }else{
	      this.desktopSideBar.classList.remove('bg-color');
	      if (isOpen) {
	        this.mobileSideBar.classList.remove('slide-right','hidden');
	        this.mobileSideBar.classList.add('slide-left');
	      } else {
	        this.mobileSideBar.classList.remove('slide-left');
	        this.mobileSideBar.classList.add('slide-right');
	      }
	    }
	    this.overlay.classList.toggle('hidden',!isOpen);
	    this.desktopSideBar.setAttribute('aria-hidden', !isOpen);
	    this.filterBtn?.setAttribute('aria-expanded', isOpen);
	  };

	  openSideBar = () => this.toggleSidebar(true);
	  closeSideBar = () => this.toggleSidebar(false);
	}
	if (!customElements.get('filter-sidebar')) {
	  customElements.define('filter-sidebar', FilterSideBar);
	}
})();
