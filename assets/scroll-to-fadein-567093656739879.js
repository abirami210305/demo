(() => {
		document.addEventListener('DOMContentLoaded', () => {

	    const scrollToFadeIn = document.querySelectorAll('[data-zc-theme-scroll-to-fade-in]');
	    scrollToFadeIn.forEach(element => {
	      element.classList.add('fade-in');
	    });

	    if (scrollToFadeIn.length) {
	      let userHasScrolled = false;

	      // Set flag on first scroll
	      window.addEventListener('scroll', () => {
	        userHasScrolled = true;
	      }, { once: true });

	      const observer = new IntersectionObserver((entries, observer) => {
	        entries.forEach(entry => {
	          const el = entry.target;
	          const isBanner = el.hasAttribute('data-zc-theme-banner');

	          if (entry.isIntersecting && (userHasScrolled || isBanner)) {
	            entry.target.classList.add('visible');
	            observer.unobserve(entry.target);
	          }
	        });
	      }, {
	        threshold: 0.1 // 10% of the element needs to be visible
	      });

	      scrollToFadeIn.forEach(element => observer.observe(element));
	    }

	    const isHorizontalSnapScroller = (el) => {
	      if (!el || el.nodeType !== 1) {
	        return false;
	      }
	      const style = getComputedStyle(el);
	      const snap = style.scrollSnapType || '';
	      if (!snap || snap === 'none') {
	        return false;
	      }
	      if (snap.indexOf('x') === -1 && snap.indexOf('both') === -1) {
	        return false;
	      }
	      return style.overflowX === 'auto' || style.overflowX === 'scroll';
	    };

	    const findHorizontalSnapScroller = (el) => {
	      let parent = el.parentElement;
	      while (parent) {
	        if (isHorizontalSnapScroller(parent)) {
	          return parent;
	        }
	        parent = parent.parentElement;
	      }
	      return null;
	    };

	    document.addEventListener('focusin', (event) => {
	      const target = event.target;
	      if (!target || target.nodeType !== 1) {
	        return;
	      }
	      if (!target.matches(':focus-visible')) {
	        return;
	      }
	      const card = target.closest('[data-zc-product]');
	      if (!card) {
	        return;
	      }
	      const scroller = findHorizontalSnapScroller(card);
	      if (!scroller) {
	        return;
	      }
	      const delta = card.getBoundingClientRect().left - scroller.getBoundingClientRect().left;
	      if (Math.abs(delta) <= 1) {
	        return;
	      }
	      scroller.scrollBy({ left: delta, behavior: 'smooth' });
	    });
	  });
})();
