(() => {
  class ProductWidgetCarousel extends HTMLElement {
    constructor() {
      super();
      this.currentIndex = 0;
      this.autoplayTimer = null;
      this.reducedMotion = false;
      this.onResize = this.onResize.bind(this);
    }

    connectedCallback() {
      this.track = this.querySelector('[data-zc-theme-pwc-track]');
      this.slides = this.track
        ? Array.from(this.track.children).filter((el) => el.matches('[data-zc-theme-pwc-slide]'))
        : [];
      this.prevBtn = this.querySelector('[data-zc-theme-pwc-prev]');
      this.nextBtn = this.querySelector('[data-zc-theme-pwc-next]');
      this.dotsWrap = this.querySelector('[data-zc-theme-pwc-dots]');
      this.dots = Array.from(this.querySelectorAll('[data-zc-theme-pwc-dot]'));
      this.totalSlides = this.slides.length;

      if (!this.track || this.totalSlides === 0) {
        return;
      }

      this.syncNavVisibility();

      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.autoplayEnabled = this.dataset.autoplay === 'true';
      var speedSec = parseInt(this.dataset.autoplaySpeed, 10);
      this.autoplayDelay = (speedSec >= 2 && speedSec <= 12 ? speedSec : 5) * 1000;

      this.goToSlide(0, false);

      if (this.prevBtn) {
        this.prevBtn.addEventListener('click', () => {
          this.goToSlide(this.currentIndex - 1, true);
          this.restartAutoplay();
        });
      }

      if (this.nextBtn) {
        this.nextBtn.addEventListener('click', () => {
          this.goToSlide(this.currentIndex + 1, true);
          this.restartAutoplay();
        });
      }

      this.dots.forEach((dot) => {
        dot.addEventListener('click', () => {
          var index = parseInt(dot.getAttribute('data-zc-theme-pwc-dot-index'), 10);
          if (Number.isNaN(index)) {
            return;
          }
          this.goToSlide(index, true);
          this.restartAutoplay();
        });
      });

      this.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          this.goToSlide(this.currentIndex - 1, true);
          this.restartAutoplay();
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          this.goToSlide(this.currentIndex + 1, true);
          this.restartAutoplay();
        }
      });

      window.addEventListener('resize', this.onResize);

      if (this.autoplayEnabled && this.totalSlides > 1 && !this.reducedMotion) {
        this.startAutoplay();
        this.addEventListener('mouseenter', () => this.stopAutoplay());
        this.addEventListener('mouseleave', () => this.startAutoplay());
        this.addEventListener('focusin', () => this.stopAutoplay());
        this.addEventListener('focusout', () => this.startAutoplay());
      }
    }

    disconnectedCallback() {
      this.stopAutoplay();
      window.removeEventListener('resize', this.onResize);
    }

    onResize() {
      this.goToSlide(this.currentIndex, false);
    }

    syncNavVisibility() {
      var showNav = this.totalSlides > 1;
      if (this.prevBtn) {
        this.prevBtn.hidden = !showNav;
      }
      if (this.nextBtn) {
        this.nextBtn.hidden = !showNav;
      }
      if (this.dotsWrap) {
        this.dotsWrap.hidden = !showNav;
      }
      this.dots.forEach((dot) => {
        dot.hidden = !showNav;
      });
    }

    goToSlide(index, animate) {
      if (this.totalSlides === 0) {
        return;
      }

      var nextIndex = index;
      if (nextIndex < 0) {
        nextIndex = this.totalSlides - 1;
      }
      if (nextIndex >= this.totalSlides) {
        nextIndex = 0;
      }

      this.currentIndex = nextIndex;
      var slideWidth = this.clientWidth || 0;
      var offset = -slideWidth * this.currentIndex;
      var useTransition = animate && !this.reducedMotion;

      this.track.style.transition = useTransition ? 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
      this.track.style.transform = 'translate3d(' + offset + 'px, 0, 0)';

      this.slides.forEach((slide, i) => {
        var isActive = i === this.currentIndex;
        slide.setAttribute('aria-hidden', isActive ? 'false' : 'true');
        if (isActive) {
          slide.removeAttribute('inert');
        } else {
          slide.setAttribute('inert', '');
        }
      });

      this.updateDots();
    }

    updateDots() {
      this.dots.forEach((dot, i) => {
        var isActive = i === this.currentIndex;
        dot.classList.toggle('is-active', isActive);
        dot.setAttribute('aria-current', isActive ? 'true' : 'false');
      });
    }

    startAutoplay() {
      this.stopAutoplay();
      if (!this.autoplayEnabled || this.totalSlides <= 1 || this.reducedMotion) {
        return;
      }
      this.autoplayTimer = window.setInterval(() => {
        this.goToSlide(this.currentIndex + 1, true);
      }, this.autoplayDelay);
    }

    stopAutoplay() {
      if (this.autoplayTimer) {
        window.clearInterval(this.autoplayTimer);
        this.autoplayTimer = null;
      }
    }

    restartAutoplay() {
      if (this.autoplayEnabled && this.totalSlides > 1 && !this.reducedMotion) {
        this.startAutoplay();
      }
    }
  }

  if (!customElements.get('product-widget-carousel')) {
    customElements.define('product-widget-carousel', ProductWidgetCarousel);
  }
})();
