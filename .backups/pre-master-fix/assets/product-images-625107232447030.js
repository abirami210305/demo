(() => {
	class ProductImages extends HTMLElement {
	  connectedCallback() {
	    this.querySelectorAll('[data-zc-theme-product-image]').forEach(imgElem => {
	      imgElem.addEventListener('click', this.makeImageActive);
	      imgElem.addEventListener('keydown', this.handleThumbnailKeydown);
	    });
	    this.mainImage = this.querySelector('[data-zc-theme-active-image]');
	    this.popupWindow = this.querySelector('[data-zc-theme-lightbox]');
	    this.popupMainImage = this.querySelector('[data-zc-theme-lightbox-main-image]');
	    this.magnifierWindow = document.querySelector('[data-zc-theme-magnifier-window]');
	    this.magnifierImage = document.querySelector('[data-zc-theme-magnifier-image]');
	    this.zoomLevel = 2;
	    this.ImageContainer = this.closest('[data-zc-theme-image-container]');

	    this.thumbnails = this.querySelectorAll('[data-zc-theme-lightbox-thumbnail]');
	    this.popupPrevBtn = this.querySelector('[data-zc-theme-lightbox-prev]');
	    this.popupNextBtn = this.querySelector('[data-zc-theme-lightbox-next]');
	    this.galleryPrevBtn = this.querySelector('[data-zc-theme-gallery-prev]');
	    this.galleryNextBtn = this.querySelector('[data-zc-theme-gallery-next]');

	    if (this.mainImage) {
	      const pictureContainer = this.mainImage.closest('picture');
	      if (pictureContainer && pictureContainer.classList.contains('cursor-zoom-in')) {
	        this.mainImage.addEventListener('click', () => {
	          this.mainImage.classList.toggle('scale-150');
	          this.mainImage.classList.toggle('cursor-zoom-out');
	          this.mainImage.classList.toggle('cursor-zoom-in');
	        });
	      } else if (this.popupWindow) {
	        this.mainImage.addEventListener('click', () => this.openModel());
	      }
	    }

	    this.closeBtn = this.querySelector('[data-zc-theme-lightbox-close]');
	    this.zoomedIn = false;


	    if (this.popupPrevBtn) {
	      this.popupPrevBtn.addEventListener('click', () => this.showPreviousImage());
	    }
	    if (this.popupNextBtn) {
	      this.popupNextBtn.addEventListener('click', () => this.showNextImage());
	    }
	    if (this.galleryPrevBtn) {
	      this.galleryPrevBtn.addEventListener('click', (event) => {
	        event.stopPropagation();
	        this.showAdjacentGalleryImage(-1);
	      });
	    }
	    if (this.galleryNextBtn) {
	      this.galleryNextBtn.addEventListener('click', (event) => {
	        event.stopPropagation();
	        this.showAdjacentGalleryImage(1);
	      });
	    }

	    if (this.closeBtn) {
	      this.closeBtn.addEventListener('click', () => this.closeModel());
	    }

	    if (this.popupWindow) {
	      this.popupWindow.addEventListener('click', (e) => {
	        if (e.target === this.popupWindow) this.closeModel();
	      });
	    }

	    this.thumbnails.forEach((thumb, index) => {
	      thumb.addEventListener('click', () => this.showImageAtIndex(index));
	    });

	    const defaultThumbnail = this.querySelector('[data-zc-theme-product-image]');
	    if (defaultThumbnail) {
	      defaultThumbnail.classList.add('active');
	      defaultThumbnail.closest('picture')?.classList.add('is-selected');
	    }
	    this.syncGalleryArrows();
	  }

	  galleryImages() {
	    return Array.from(this.querySelectorAll('[data-zc-theme-thumbnails-container] [data-zc-theme-product-image]'));
	  }

	  showAdjacentGalleryImage(delta) {
	    const images = this.galleryImages();
	    if (images.length < 2) {
	      return;
	    }
	    let index = images.findIndex((img) => img.classList.contains('active'));
	    if (index < 0) {
	      index = 0;
	    }
	    const nextIndex = index + delta;
	    if (nextIndex < 0 || nextIndex >= images.length) {
	      return;
	    }
	    const nextImage = images[nextIndex];
	    nextImage.click();
	    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	    nextImage.closest('picture')?.scrollIntoView({
	      block: 'nearest',
	      inline: 'nearest',
	      behavior: prefersReducedMotion ? 'auto' : 'smooth'
	    });
	  }

	  syncGalleryArrows(forceHide) {
	    if (forceHide) {
	      this.galleryPrevBtn?.classList.add('hidden');
	      this.galleryNextBtn?.classList.add('hidden');
	      return;
	    }
	    const images = this.galleryImages();
	    const count = images.length;
	    let index = images.findIndex((img) => img.classList.contains('active'));
	    if (index < 0) {
	      index = 0;
	    }
	    if (this.galleryPrevBtn) {
	      this.galleryPrevBtn.classList.toggle('hidden', count < 2 || index <= 0);
	    }
	    if (this.galleryNextBtn) {
	      this.galleryNextBtn.classList.toggle('hidden', count < 2 || index >= count - 1);
	    }
	  }


	  showMagnifier() {
	    if (!this.magnifierWindow || !this.magnifierImage) return;

	    this.magnifierImage.src = this.popupMainImage.src;

	    this.magnifierImage.onload = () => {
	      this.magnifierImage.style.width = this.popupMainImage.clientWidth * this.zoomLevel + "px";
	      this.magnifierImage.style.height = this.popupMainImage.clientHeight * this.zoomLevel + "px";
	    };

	    this.magnifierWindow.classList.remove("hidden");
	  }

	  hideMagnifier() {
	    if (!this.magnifierWindow) return;
	    this.magnifierWindow.classList.add("hidden");
	  }

	  moveMagnifier(e) {
	    const rect = this.popupMainImage.getBoundingClientRect();

	    const x = e.clientX - rect.left;
	    const y = e.clientY - rect.top;

	    const percentX = x / rect.width;
	    const percentY = y / rect.height;

	    const zoomW = this.magnifierImage.clientWidth;
	    const zoomH = this.magnifierImage.clientHeight;

	    const winW = this.magnifierWindow.clientWidth;
	    const winH = this.magnifierWindow.clientHeight;

	    const moveX = -(percentX * zoomW - winW / 2);
	    const moveY = -(percentY * zoomH - winH / 2);

	    this.magnifierImage.style.left = `${moveX}px`;
	    this.magnifierImage.style.top = `${moveY}px`;  
	  }


	  highlightActiveThumbnail() {
	      this.thumbnails.forEach(t => t.classList.remove("thumbnail-active"));
	      if (this.thumbnails[this.currentImageIndex]) {
	          this.thumbnails[this.currentImageIndex].classList.add("thumbnail-active");
	      }
	  }

	  updateButtonState() {
	    if (!this.popupPrevBtn || !this.popupNextBtn) return;
	    if (this.currentImageIndex <= 0) {
	      this.popupPrevBtn.disabled = true;
	      this.popupPrevBtn.classList.add('opacity-50', 'cursor-not-allowed');
	    } else {
	      this.popupPrevBtn.disabled = false;
	      this.popupPrevBtn.classList.remove('opacity-50', 'cursor-not-allowed');
	    }

	    if (this.currentImageIndex >= this.thumbnails.length - 1) {
	      this.popupNextBtn.disabled = true;
	      this.popupNextBtn.classList.add('opacity-50', 'cursor-not-allowed');
	    } else {
	      this.popupNextBtn.disabled = false;
	      this.popupNextBtn.classList.remove('opacity-50', 'cursor-not-allowed');
	    }
	  }

	  showImageAtIndex(index) {
	    if (index < 0 || index >= this.thumbnails.length) return;
	    this.currentImageIndex = index;
	    const newSrc = this.thumbnails[index].src;
	    this.popupMainImage.src = newSrc;
	    this.resetActiveThumbnail();
	    this.thumbnails[index].classList.add('active');
	    this.highlightActiveThumbnail();
	    this.updateButtonState();
	  }

	  showPreviousImage() {
	      if (this.currentImageIndex > 0) {
	          this.showImageAtIndex(this.currentImageIndex - 1);
	      }
	  }

	  showNextImage() {
	      if (this.currentImageIndex < this.thumbnails.length - 1) {
	          this.showImageAtIndex(this.currentImageIndex + 1);
	      }
	  }

	  resetActiveImage() {
	    this.querySelectorAll('[data-zc-theme-product-image]').forEach(imgElem => {
	      imgElem.classList.remove('active', 'border', 'border-color');
	      imgElem.closest('picture')?.classList.remove('is-selected');
	    });
	  }

	  makeImageActive = (event) => {
	    const clickedImg = event.target.closest('[data-zc-theme-product-image]') || event.target;
	    const activeImage = this.querySelector("[data-zc-theme-active-image]");
	    if (!activeImage || !clickedImg.src) return;
	    if (activeImage.src !== clickedImg.src) {
	      const mainPicture = activeImage.closest('picture');
	      const clickedPicture = clickedImg.closest('picture');
	      if (mainPicture) {
	        mainPicture.querySelectorAll('source').forEach((s) => s.remove());
	        if (clickedPicture) {
	          clickedPicture.querySelectorAll('source').forEach((src) => {
	            mainPicture.insertBefore(src.cloneNode(true), activeImage);
	          });
	        }
	      }
	      activeImage.src = clickedImg.src;
	    }
	    this.resetActiveImage();
	    this.setActive(clickedImg);
	    this.syncGalleryArrows();
	  };

	  handleThumbnailKeydown = (event) => {
	    if (event.key !== 'Enter' && event.key !== ' ' && event.key !== 'Spacebar') return;
	    event.preventDefault();
	    this.makeImageActive(event);
	  };

	  openModel() {
	    if (!this.mainImage) return;

	    this.currentImageIndex = Array.from(this.thumbnails)
	        .findIndex(t => t.classList.contains("active"));

	    if (this.currentImageIndex === -1) this.currentImageIndex = 0;

	    this.ImageContainer.classList.add('z-60');
	    this.popupMainImage.src = this.mainImage.src;
	    this.popupWindow.classList.remove('hidden');
	    this.highlightActiveThumbnail();

	    requestAnimationFrame(() => {
	      this.popupWindow.classList.remove('opacity-0', 'translate-y-full');
	      this.popupWindow.classList.add('opacity-100', 'translate-y-0');
	    });

	    document.body.style.overflow = 'hidden';

	    setTimeout(() => {
	      this.popupMainImage.addEventListener("mouseenter", this.onEnterMagnifier);
	      this.popupMainImage.addEventListener("mouseleave", this.onLeaveMagnifier);
	      this.popupMainImage.addEventListener("mousemove", this.onMoveMagnifier);
	    }, 50);
	  }

	  onEnterMagnifier = (e) => this.showMagnifier(e);
	  onLeaveMagnifier = () => this.hideMagnifier();
	  onMoveMagnifier = (e) => this.moveMagnifier(e);

	  closeModel() {
	    this.magnifierWindow?.classList.add("hidden");


	    this.popupWindow.classList.add('opacity-0', 'translate-y-full');
	    this.popupWindow.classList.remove('opacity-100', 'translate-y-0');

	    setTimeout(() => {
	      this.popupWindow.classList.add('hidden');
	    }, 500);
	    this.ImageContainer.classList.remove('z-60');
	    this.popupMainImage.src = '';
	    this.popupMainImage.removeEventListener("mouseenter", this.onEnterMagnifier);
	    this.popupMainImage.removeEventListener("mouseleave", this.onLeaveMagnifier);
	    this.popupMainImage.removeEventListener("mousemove", this.onMoveMagnifier);
	    document.body.style.overflow = '';
	  }

	  setActive(elem) {
	    elem.classList.add('active');
	    elem.closest('picture')?.classList.add('is-selected');
	  }

	  /**
	   * Update the gallery images when variant changes.
	   * @param {Object} variant - The variant object containing cover_media and media
	   * @param {Object} product - The product object as fallback for images
	   */
	  updateVariantImages(variant, product) {
	    // Determine which images to show: variant's images or product's images
	    const featuredMedia = variant.cover_media || product.cover_media;
	    const media = (variant.media && variant.media.length > 0) ? variant.media : product.media;

	    if (!featuredMedia && (!media || media.length === 0)) return;

	    // Update main image
	    const mainImageUrl = featuredMedia ? featuredMedia.url : (media && media.length > 0 ? media[0].url : null);
	    if (mainImageUrl && this.mainImage) {
	      this.mainImage.src = mainImageUrl;

	      // Update <source> elements in the main picture element
	      const mainPicture = this.mainImage.closest('picture');
	      if (mainPicture && featuredMedia && featuredMedia.resolutions) {
	        this.updatePictureSources(mainPicture, featuredMedia.resolutions);
	      }
	    }

	    // Update thumbnails
	    const thumbnailsContainer = this.querySelector('[data-zc-theme-thumbnails-container]');
	    if (thumbnailsContainer && media && media.length > 1) {
	      thumbnailsContainer.innerHTML = '';

	      media.forEach((image, index) => {
	        const imgUrl = image.url || '';
	        const picture = document.createElement('picture');
	        picture.className = 'pdp-thumbnail box-border flex-shrink-0 overflow-hidden w-[70px] h-[80px] lg:w-[150px] lg:h-[170px]';
	        if (index === 0) {
	          picture.classList.add('is-selected');
	        }

	        const img = document.createElement('img');
	        img.setAttribute('data-zc-theme-product-image', '');
	        img.setAttribute('fetchpriority', 'high');
	        img.src = imgUrl;
	        img.width = 70;
	        img.height = 80;
	        img.className = 'thumbnail-image h-full w-full object-cover object-center cursor-pointer';
	        img.alt = product && product.title ? product.title : '';
	        img.setAttribute('aria-label', img.alt);

	        if (index === 0) {
	          img.classList.add('active');
	        }

	        picture.appendChild(img);
	        if (image.resolutions) {
	          this.updatePictureSources(picture, image.resolutions);
	        }
	        thumbnailsContainer.appendChild(picture);
	      });

	      thumbnailsContainer.classList.remove('hidden');

	      // Re-cache main image reference and re-bind click events on new thumbnails
	      this.mainImage = this.querySelector('[data-zc-theme-active-image]');
	      this.querySelectorAll('[data-zc-theme-product-image]').forEach(imgElem => {
	        imgElem.addEventListener('click', this.makeImageActive);
	        imgElem.addEventListener('keydown', this.handleThumbnailKeydown);
	      });
	      this.syncGalleryArrows(true);
	    } else if (thumbnailsContainer && (!media || media.length <= 1)) {
	      thumbnailsContainer.classList.add('hidden');
	      this.syncGalleryArrows(false);
	    }

	    // Update popup/zoom thumbnails if they exist
	    const zoomThumbnailsContainer = this.querySelector('[data-zc-theme-lightbox-thumbnails]');
	    if (zoomThumbnailsContainer && media) {
	      zoomThumbnailsContainer.innerHTML = '';
	      media.forEach(image => {
	        const img = document.createElement('img');
	        img.setAttribute('data-zc-theme-lightbox-thumbnail', '');
	        img.src = image.url || '';
	        img.alt = 'Thumbnail';
	        img.className = 'max-w-[100px] max-h-[100px] object-contain z-10 cursor-pointer';
	        zoomThumbnailsContainer.appendChild(img);
	      });

	      // Re-cache thumbnails and bind events
	      this.thumbnails = this.querySelectorAll('[data-zc-theme-lightbox-thumbnail]');
	      this.thumbnails.forEach((thumb, index) => {
	        thumb.addEventListener('click', () => this.showImageAtIndex(index));
	      });
	    }
	  }

	  updatePictureSources(pictureEl, resolutions) {
	    if (!pictureEl) return;
	    pictureEl.querySelectorAll('source').forEach((source) => source.remove());
	    if (!resolutions || !resolutions.length) return;

	    const img = pictureEl.querySelector('img');
	    if (!img) return;

	    const byFormat = {};
	    resolutions.forEach((res) => {
	      if (!res || !res.url) return;
	      const format = res.format || 'png';
	      const width = Number(res.width);
	      if (!Number.isFinite(width)) return;
	      if (!byFormat[format]) byFormat[format] = {};
	      byFormat[format][width] = res.url;
	    });

	    const tiers = [
	      { media: '(min-width: 1536px)', oneX: 2560, twoX: null },
	      { media: '(min-width: 1280px)', oneX: 2048, twoX: 2560 },
	      { media: '(min-width: 1024px)', oneX: 1280, twoX: 2560 },
	      { media: '(min-width: 768px)', oneX: 1024, twoX: 2048 },
	      { media: '(min-width: 480px)', oneX: 640, twoX: 1280 },
	      { media: '(max-width: 479px)', oneX: 320, twoX: 640 }
	    ];
	    const formats = ['webp', 'png', 'jpg', 'jpeg'];
	    const mime = {
	      webp: 'image/webp',
	      png: 'image/png',
	      jpg: 'image/jpeg',
	      jpeg: 'image/jpeg'
	    };

	    tiers.forEach(({ media, oneX, twoX }) => {
	      formats.forEach((format) => {
	        const urls = byFormat[format];
	        if (!urls || !urls[oneX]) return;
	        const twoXUrl = twoX ? urls[twoX] : '';
	        const source = document.createElement('source');
	        source.srcset = twoXUrl ? `${urls[oneX]}, ${twoXUrl} 2x` : urls[oneX];
	        source.media = media;
	        source.type = mime[format];
	        pictureEl.insertBefore(source, img);
	      });
	    });
	  }
	}
	if (!customElements.get('product-images')) {
	  customElements.define('product-images', ProductImages);
	}

	document.addEventListener('DOMContentLoaded', () => {
	  const review = document.querySelector('[data-zc-theme-overall-ratings]');
	  const reviewSection = document.querySelector('[data-zc-theme-review-section]');

	  if (review && reviewSection) {
	    review.addEventListener('click', () => {
	      reviewSection.scrollIntoView({
	        behavior: 'smooth',
	        block: 'start'
	      });
	    });
	  }
	});
})();
