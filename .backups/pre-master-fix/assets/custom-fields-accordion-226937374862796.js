(() => {
	  function openAccordion(accordion) {
	    const descp = accordion.querySelector('[data-zc-theme-descp]');
	    if (!descp) return;
	    descp.style.maxHeight = descp.scrollHeight + 'px';
	    descp.style.opacity = '1';
	    descp.removeAttribute('inert');
	    accordion.querySelector('[data-zc-theme-collapse-option]')?.classList.remove('hidden');
	    accordion.querySelector('[data-zc-theme-expand-option]')?.classList.add('hidden');
	    accordion.querySelector('button[aria-expanded]')?.setAttribute('aria-expanded', 'true');
	  }

	  function closeAccordion(accordion) {
	    const descp = accordion.querySelector('[data-zc-theme-descp]');
	    if (!descp) return;
	    if (!descp.style.maxHeight || descp.style.maxHeight === 'none') {
	      descp.style.maxHeight = descp.scrollHeight + 'px';
	      descp.getBoundingClientRect();
	    }
	    descp.style.maxHeight = '0px';
	    descp.style.opacity = '0';
	    descp.setAttribute('inert', '');
	    accordion.querySelector('[data-zc-theme-collapse-option]')?.classList.add('hidden');
	    accordion.querySelector('[data-zc-theme-expand-option]')?.classList.remove('hidden');
	    accordion.querySelector('button[aria-expanded]')?.setAttribute('aria-expanded', 'false');
	  }

	  document.addEventListener('click', (e) => {
	    const accordion = e.target.closest('[data-zc-theme-custom-fields-accordion]');
	    if (!accordion) return;
	    if (e.target.closest('[data-zc-theme-descp]')) return;
	    if (!e.target.closest('[data-zc-theme-trigger]')) return;

	    const descp = accordion.querySelector('[data-zc-theme-descp]');
	    if (!descp) return;

	    descp.style.maxHeight !== '0px' ? closeAccordion(accordion) : openAccordion(accordion);
	  });

	  window.customFieldsAccordion = { open: openAccordion, close: closeAccordion };
})();
