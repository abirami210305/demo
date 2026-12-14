(() => {
class AnnouncementCarousel extends HTMLElement {
    constructor() {
        super();
        this.currentIndex = 0;
        this.carousel = this.querySelector('[data-zc-theme-announcement-carousel]');
        this.autoplaySpeed = Number(this.getAttribute('data-autoplay-speed')) || 4000;
        this.carouselInterval = null;
    }

    connectedCallback() {
        if (!this.carousel) {
            return;
        }

        this.slides = Array.from(this.carousel.children);
        this.totalSlides = this.slides.length;

        if (this.totalSlides === 0) {
            return;
        }

        this.initializeCarousel();
        if (this.totalSlides > 1) {
            this.startAutoPlay();
        }

        this.bindCloseButton();
        requestAnimationFrame(() => {
            const wrapper = document.querySelector('[data-zc-theme-site-header]');
            if (wrapper) {
                document.documentElement.style.setProperty('--header-height', `${wrapper.getBoundingClientRect().bottom}px`);
            }
            document.querySelector('app-header')?.updateHeaderHeight?.();
        });
    }

    showSlide(index) {
        this.slides.forEach((slide, i) => {
            if (i === index) {
                slide.classList.remove('opacity-0');
                slide.classList.add('opacity-100');
                slide.removeAttribute('aria-hidden');
                slide.removeAttribute('inert');
            } else {
                slide.classList.add('opacity-0');
                slide.classList.remove('opacity-100');
                slide.setAttribute('aria-hidden', 'true');
                slide.setAttribute('inert', '');
            }
        });
    }

    initializeCarousel() {
        this.currentIndex = 0;
        this.showSlide(0);
    }

    startAutoPlay() {
        if (this.carouselInterval) {
            clearInterval(this.carouselInterval);
        }
        this.carouselInterval = setInterval(() => {
            this.nextSlide();
        }, this.autoplaySpeed);
    }

    nextSlide() {
        if (this.totalSlides <= 1) {
            return;
        }
        this.currentIndex = (this.currentIndex + 1) % this.totalSlides;
        this.showSlide(this.currentIndex);
    }

    bindCloseButton() {
        const btn = document.querySelector('[data-zc-theme-announcement-bar-close]');
        if (!btn) {
            return;
        }

        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeAnnouncementBar();
        });
    }

    closeAnnouncementBar() {
        const bar = document.querySelector('[data-zc-theme-announcement-bar]');
        if (!bar || bar.classList.contains('is-closing') || bar.style.display === 'none') {
            return;
        }

        if (this.carouselInterval) {
            clearInterval(this.carouselInterval);
            this.carouselInterval = null;
        }

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReducedMotion) {
            bar.style.display = 'none';
            document.querySelector('app-header')?.updateHeaderHeight?.();
            return;
        }

        bar.classList.add('is-closing');

        const onTransitionEnd = (event) => {
            if (event.target !== bar || event.propertyName !== 'grid-template-rows') {
                return;
            }

            bar.style.display = 'none';
            bar.classList.remove('is-closing');
            document.querySelector('app-header')?.updateHeaderHeight?.();
        };

        bar.addEventListener('transitionend', onTransitionEnd, { once: true });
    }

    disconnectedCallback() {
        if (this.carouselInterval) {
            clearInterval(this.carouselInterval);
            this.carouselInterval = null;
        }
    }
}

if (!customElements.get('announcement-carousel')) {
  customElements.define('announcement-carousel', AnnouncementCarousel);
}
})();
