(() => {
	class FaQuestions extends HTMLElement {
	    connectedCallback() {
	        this.expandAnswers = this.querySelectorAll('[data-zc-theme-expand-answer]');

	        this.expandAnswers.forEach((expandAns) => {
	            expandAns.addEventListener('click', this.faqElements);
	        });

	        if (this.expandAnswers.length > 0) {
	            this.showAnswer(this.expandAnswers[0]);
	        }
	    }

	    getPanel(trigger) {
	        return trigger.closest('[data-zc-theme-faq-item]').querySelector('[data-zc-theme-descp]');
	    }

	    faqElements = (event) => {
	        const clickedEvent = event.target.closest('[data-zc-theme-expand-answer]');
	        const isClickedEventHide = this.getPanel(clickedEvent);

	        if (isClickedEventHide.style.maxHeight === "" || isClickedEventHide.style.maxHeight === "0px") {
	            this.hideAllAnswerElements(clickedEvent);
	            this.showAnswer(clickedEvent);
	        } else {
	            this.hideAnswer(clickedEvent);
	        }
	    }

	    showAnswer(clickedEvent) {
	        const infoElement = this.getPanel(clickedEvent);
	        infoElement.style.maxHeight = infoElement.scrollHeight + "px";
	        infoElement.style.opacity = "1";

	        clickedEvent.querySelector('[data-zc-theme-collapse-answer]').classList.remove('hidden');
	        clickedEvent.querySelector('[data-zc-theme-expand-answer-icon]').classList.add('hidden');
	        clickedEvent.setAttribute('aria-expanded', 'true');
	    }

	    hideAnswer(clickedEvent) {
	        const infoElement = this.getPanel(clickedEvent);
	        infoElement.style.maxHeight = "0px";

	        clickedEvent.querySelector('[data-zc-theme-collapse-answer]').classList.add('hidden');
	        clickedEvent.querySelector('[data-zc-theme-expand-answer-icon]').classList.remove('hidden');
	        clickedEvent.setAttribute('aria-expanded', 'false');
	    }

	    hideAllAnswerElements(selectedEvent) {
	        this.expandAnswers.forEach(hideAns => {
	            if (hideAns !== selectedEvent) {
	                const infoElement = this.getPanel(hideAns);
	                infoElement.style.maxHeight = "0px";
	                infoElement.style.opacity = "0";

	                hideAns.querySelector('[data-zc-theme-collapse-answer]').classList.add('hidden');
	                hideAns.querySelector('[data-zc-theme-expand-answer-icon]').classList.remove('hidden');
	                hideAns.setAttribute('aria-expanded', 'false');
	            }
	        });
	    }

	    disconnectedCallback() {
	        this.expandAnswers.forEach((answers) => {
	            answers.removeEventListener('click', this.faqElements);
	        });
	    }
	}
	if (!customElements.get('fa-questions')) {
	  customElements.define('fa-questions', FaQuestions);
	}
})();
