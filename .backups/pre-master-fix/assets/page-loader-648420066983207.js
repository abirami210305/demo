(() => {
	document.addEventListener("DOMContentLoaded", function () {
		const loader = document.querySelector("[data-zc-theme-page-loader]");
		if (loader) {
			loader.classList.remove("hidden");
		}
		window.addEventListener("load", function () {
			loader?.classList.add("hidden");
		});
	});
}) ();
