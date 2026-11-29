// Noura Nails page interactions
document.addEventListener('DOMContentLoaded', () => {
    const menuButton = document.querySelector('.menu-toggle');
    const navigation = document.querySelector('#primary-navigation');
    const themeButton = document.querySelector('.theme-toggle');
    const themeLabel = document.querySelector('.theme-label');
    const contactForm = document.querySelector('#contact-form');
    const feedback = document.querySelector('#form-feedback');
    const serviceModal = document.querySelector('#service-modal');
    const hero = document.querySelector('.hero');

    // Feature: switch the existing hero copy between two messages.
    if (hero) {
        const titleMain = hero.querySelector('.hero-title-main');
        const titleAccent = hero.querySelector('.hero-title-accent');
        const description = hero.querySelector('.hero-description');
        const extraDescription = hero.querySelector('.hero-extra-description');
        const mainButton = hero.querySelector('.hero-button');
        const switchButton = hero.querySelector('.hero-switch-button');

        if (titleMain && titleAccent && description && extraDescription && mainButton && switchButton) {
            const originalHeader = {
                firstLine: titleMain.textContent.trim(),
                secondLine: titleAccent.textContent.trim(),
                description: description.textContent.trim(),
                buttonText: mainButton.textContent.trim()
            };

            function toggleHeroMessage() {
                const showingNewMessage = switchButton.getAttribute('aria-pressed') !== 'true';

                if (showingNewMessage) {
                    titleMain.textContent = 'Your Nails,';
                    titleAccent.textContent = 'Your Style.';
                    description.textContent = 'Find a nail look that feels like you, with colors and designs made to match your style.';
                    extraDescription.hidden = false;
                    mainButton.textContent = 'Choose Your Service';
                    switchButton.textContent = 'Show original message';
                } else {
                    titleMain.textContent = originalHeader.firstLine;
                    titleAccent.textContent = originalHeader.secondLine;
                    description.textContent = originalHeader.description;
                    extraDescription.hidden = true;
                    mainButton.textContent = originalHeader.buttonText;
                    switchButton.textContent = 'Try another style';
                }

                switchButton.setAttribute('aria-pressed', String(showingNewMessage));
            }

            switchButton.addEventListener('click', toggleHeroMessage);
        }
    }

    // Feature 1: accessible mobile navigation toggle.
    function closeMenu() {
        if (!menuButton || !navigation) return;
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Open navigation menu');
        navigation.classList.remove('is-open');
    }

    if (menuButton && navigation) {
        menuButton.addEventListener('click', () => {
            const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
            menuButton.setAttribute('aria-expanded', String(!isOpen));
            menuButton.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
            navigation.classList.toggle('is-open', !isOpen);
        });

        navigation.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeMenu);
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') closeMenu();
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 560) closeMenu();
        });
    }

    // Feature 2: dark/light mode, remembered on this device.
    function setTheme(isDark) {
        document.body.classList.toggle('dark-mode', isDark);
        if (!themeButton) return;
        themeButton.setAttribute('aria-pressed', String(isDark));
        themeButton.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
        if (themeLabel) themeLabel.textContent = isDark ? 'Light mode' : 'Dark mode';
        const icon = themeButton.querySelector('[aria-hidden="true"]');
        if (icon) icon.textContent = isDark ? "☀" : "☾";
    }

    let savedTheme = 'light';
    try {
        savedTheme = localStorage.getItem('noura-theme') || 'light';
    } catch (error) {
        // Theme still works for this visit if browser storage is unavailable.
    }
    setTheme(savedTheme === 'dark');

    if (themeButton) {
        themeButton.addEventListener('click', () => {
            const isDark = !document.body.classList.contains('dark-mode');
            setTheme(isDark);
            try {
                localStorage.setItem('noura-theme', isDark ? 'dark' : 'light');
            } catch (error) {
                // Keep the selected theme for the current page view.
            }
        });
    }

    // Feature 3: validate the appointment form and show an on-page result.
    if (contactForm && feedback) {
        const nameInput = contactForm.querySelector('#name');
        const emailInput = contactForm.querySelector('#email');
        const phoneInput = contactForm.querySelector('#phone');
        const serviceInput = contactForm.querySelector('#service');

        contactForm.addEventListener('submit', (event) => {
            event.preventDefault();
            feedback.hidden = true;
            feedback.textContent = '';

            const name = nameInput ? nameInput.value.trim() : '';
            const email = emailInput ? emailInput.value.trim() : '';
            const phone = phoneInput ? phoneInput.value.trim() : '';
            const service = serviceInput ? serviceInput.value : '';
            const phoneDigits = phone.replace(/\D/g, '');

            if (!nameInput || !phoneInput || !serviceInput) return;

            if (name.length < 2) {
                feedback.textContent = 'Please enter a name with at least 2 characters.';
                feedback.classList.add('is-error');
                feedback.hidden = false;
                nameInput.focus();
                return;
            }

            if (emailInput && !emailInput.validity.valid) {
                feedback.textContent = 'Please enter a valid email address, such as name@example.com.';
                feedback.classList.add('is-error');
                feedback.hidden = false;
                emailInput.focus();
                return;
            }

            if (phoneDigits.length < 7 || phoneDigits.length > 15) {
                feedback.textContent = 'Please enter a phone number with 7 to 15 digits.';
                feedback.classList.add('is-error');
                feedback.hidden = false;
                phoneInput.focus();
                return;
            }

            if (!service) {
                feedback.textContent = 'Please choose a service before sending your request.';
                feedback.classList.add('is-error');
                feedback.hidden = false;
                serviceInput.focus();
                return;
            }

            const serviceName = serviceInput.options[serviceInput.selectedIndex].text;
            feedback.classList.remove('is-error');
            feedback.textContent = `Thanks, ${name}! Your request for ${serviceName} is ready. Please contact the studio by phone to confirm your appointment.`;
            feedback.hidden = false;
            contactForm.reset();
        });
    }

    // Feature 4: open service details in an accessible modal popup.
    if (serviceModal) {
        const modalTitle = serviceModal.querySelector('#modal-title');
        const modalDescription = serviceModal.querySelector('#modal-description');
        const closeButtons = serviceModal.querySelectorAll('[data-close-modal]');
        const serviceInfo = {
            manicure: {
                title: 'Manicure',
                description: 'A relaxing nail care service that shapes, cleans, and refreshes your nails for a neat, elegant finish.'
            },
            'gel-nails': {
                title: 'Gel Nails',
                description: 'Choose a glossy gel color for a smooth, polished look. We can help you find a shade that suits your style.'
            },
            'nail-art': {
                title: 'Nail Art',
                description: 'Add a personal touch with creative designs, delicate details, and colors chosen to match your idea.'
            }
        };
        let lastFocusedElement = null;

        function closeServiceModal() {
            serviceModal.hidden = true;
            serviceModal.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('modal-open');
            if (lastFocusedElement) lastFocusedElement.focus();
        }

        function openServiceModal(card) {
            const details = serviceInfo[card.dataset.service];
            if (!details) return;
            lastFocusedElement = card.querySelector('img');
            modalTitle.textContent = details.title;
            modalDescription.textContent = details.description;
            serviceModal.hidden = false;
            serviceModal.setAttribute('aria-hidden', 'false');
            document.body.classList.add('modal-open');
            const closeButton = serviceModal.querySelector('.modal-close');
            if (closeButton) closeButton.focus();
        }

        document.querySelectorAll('.service-card').forEach((card) => {
            card.setAttribute('tabindex', '0');
            card.setAttribute('role', 'button');
            card.setAttribute('aria-label', `View ${serviceInfo[card.dataset.service]?.title || 'service'} details`);
            card.addEventListener('click', (event) => {
                if (event.target.closest('a, button')) return;
                openServiceModal(card);
            });
            card.addEventListener('keydown', (event) => {
                if (event.target !== card) return;
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openServiceModal(card);
                }
            });
        });

        closeButtons.forEach((button) => button.addEventListener('click', closeServiceModal));
        const bookLink = serviceModal.querySelector('.modal-book');
        if (bookLink) bookLink.addEventListener('click', closeServiceModal);
        document.addEventListener('keydown', (event) => {
            if (!serviceModal.hidden && event.key === 'Escape') closeServiceModal();
        });
    }

    // Feature 5: gallery filter updates visible items and button states in the DOM.
    const filterButtons = document.querySelectorAll('.filter-button');
    const galleryItems = document.querySelectorAll('.gallery-item');
    filterButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const selectedFilter = button.dataset.filter;
            filterButtons.forEach((filterButton) => {
                const isSelected = filterButton === button;
                filterButton.classList.toggle('is-active', isSelected);
                filterButton.setAttribute('aria-pressed', String(isSelected));
            });
            galleryItems.forEach((item) => {
                item.hidden = selectedFilter !== 'all' && item.dataset.category !== selectedFilter;
            });
        });
    });

    // Feature 6: show or hide the studio contact details.
    const detailsButton = document.querySelector('.details-toggle');
    const studioDetails = document.querySelector('#studio-details');
    if (detailsButton && studioDetails) {
        detailsButton.addEventListener('click', () => {
            const isExpanded = detailsButton.getAttribute('aria-expanded') === 'true';
            detailsButton.setAttribute('aria-expanded', String(!isExpanded));
            studioDetails.hidden = isExpanded;
            detailsButton.textContent = isExpanded ? 'Show studio details' : 'Hide studio details';
        });
    }
});

