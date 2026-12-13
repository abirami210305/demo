import { zcAdapter } from './network-adapter-517015353411905.js';
(() => {
	class WishlistPage extends HTMLElement {

	    connectedCallback() {
	        this.loader = document.querySelector("[data-zc-theme-page-loader]");
	        this.productList = this.querySelector("[data-zc-theme-product-list]");
	        this.searchInput = this.querySelector("[data-zc-theme-search-input]");
	        this.attachEventListeners();
	    }

	    attachEventListeners = () => {
	        const wishlistProducts = this.querySelectorAll("[data-zc-variant-id]");
	        wishlistProducts.forEach( product => {
	            const variantId = product.getAttribute("data-zc-variant-id");
	            const deleteBtn = product.querySelector('[data-zc-theme-delete-btn]')
	            if(!variantId || !deleteBtn ) return;
	            deleteBtn.addEventListener("click",() => this.removeItemFromWishList(variantId));
	        });

	        this.searchInput.addEventListener("input",this.getWishlistProduct);
	    }

	    getWishlistProduct = () => {
	        const query = this.searchInput.value.toLowerCase().trim();
	        const products = this.productList.querySelectorAll("[data-zc-theme-wishlist-product]");
	        let visibleCount = 0;

	        products.forEach(product => {
	            const titleElement = product.querySelector("p");
	            const title = titleElement?.textContent.toLowerCase() || "";
	            if(title.includes(query)){
	                product.classList.remove('hidden');
	                product.classList.add("flex");
	                visibleCount += 1;
	            }else{
	                product.classList.add('hidden');
	            }
	        });

	        const emptyEl = this.productList.querySelector("[data-zc-theme-wishlist-search-empty]");
	        if (!emptyEl) return;
	        emptyEl.classList.toggle('hidden', !(query && visibleCount === 0 && products.length > 0));
	    }

	    getWishlistPage = async() => {
	        try {
	            const res = await zcAdapter.getWishlistsMarkup();
	            if (!res.ok) {
	                throw new Error('Error');
	            }
	            const text = await res.text();
	            return text;
	        } catch (err) {
	            document.querySelector('status-message')?.showError('Failed to load wishlist.');
	        }
	    }

	    removeItemFromWishList = async(variantId) => {
	        try {
	            if (this.loader) this.loader.classList.remove("hidden");
	            const response = await zcAdapter.deleteWishlistVariantsByQuery(variantId);

	            const wishlistPage = await this.getWishlistPage();
	            const parser = new DOMParser();
	            const doc = parser.parseFromString(wishlistPage, "text/html");

	            const newWishlistSection = doc.querySelector("[data-zc-theme-product-list]");
	            this.querySelector("[data-zc-theme-product-list]").innerHTML = newWishlistSection.innerHTML;

	            if (!response.ok) {
	                document.querySelector('status-message')?.showError('Failed to remove item from wishlist.');
	                return;
	            }
	            const json = await response.json();
	            this.displayMessage(json.code, json.message);
	            this.attachEventListeners();

	        }catch(error) {
	            document.querySelector('status-message')?.showError('Failed to remove item from wishlist.');
	        } finally {
	            this.loader.classList.add('hidden');
	        }
	    }

	    displayMessage(statusCode, message) {
	        const msg = document.querySelector("status-message");
	        msg.classList.add("z-index-5");
	        statusCode === 0 ? msg.showSuccess(message) : msg.showError(message);
	    }
	}
	if (!customElements.get('wishlist-page')) {
	  customElements.define('wishlist-page', WishlistPage);
	}
})();
