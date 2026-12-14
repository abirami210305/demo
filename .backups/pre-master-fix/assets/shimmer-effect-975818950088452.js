(() => {
	class Shimmer extends HTMLElement {

	    addShimmer() {
	      this.classList.add("shimmer");
	    }

	    removeShimmer() {
	      this.classList.remove("shimmer");
	    }

	    connectedCallback() {
	      this.addShimmer();

	      this.imgElement = this.querySelector("img");
	      if (this.imgElement && this.imgElement.complete) {
	        this.removeShimmer();
	      }
	      else if (this.imgElement) {
	        this.imgElement.addEventListener("load", () => {
	          this.removeShimmer();
	        });
	      }
	    }

	    disconnectedCallback() {
	      this.imgElement.removeEventListener("load", this.removeShimmer);;
	    }
	  }
	if (!customElements.get('shimmer-effect')) {
	  customElements.define('shimmer-effect', Shimmer);
	}
})();
