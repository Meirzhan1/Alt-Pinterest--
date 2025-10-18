let currentTheme = 'light';
let userEmail = null;
let uploadedImage = null;

function displayError(fieldId, message) {
    const errorElement = document.getElementById(fieldId + '-error');
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = message ? 'block' : 'none';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const gallery = document.querySelector('.gallery');

    function resizeGridItem(item) {
        if (!gallery) return;
        const galleryStyle = window.getComputedStyle(gallery);
        const rowHeight = parseInt(galleryStyle.getPropertyValue('grid-auto-rows'));
        const rowGap = parseInt(galleryStyle.getPropertyValue('grid-gap'));
        const img = item.querySelector('img');

        if (img && img.complete) {
            const itemHeight = img.getBoundingClientRect().height;
            const rowSpan = Math.ceil((itemHeight + rowGap) / (rowHeight + rowGap));
            item.style.gridRowEnd = 'span ' + rowSpan;
        } else if (img) {
            img.addEventListener('load', () => resizeGridItem(item));
        }
    }

    function resizeAllGridItems() {
        if (gallery) {
            gallery.querySelectorAll('.card').forEach(resizeGridItem);
        }
    }

    resizeAllGridItems();
    window.addEventListener('resize', resizeAllGridItems);

    function displayCurrentDateTime() {
        const dateTimeElement = document.getElementById('current-datetime');
        if (dateTimeElement) {
            const now = new Date();
            const options = {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            };
            const formattedDate = now.toLocaleString('en-US', options);
            dateTimeElement.textContent = formattedDate;
        }
    }
    displayCurrentDateTime();
    setInterval(displayCurrentDateTime, 1000);

    const colorButton = document.getElementById('change-bg-btn');
    const body = document.body;

    function getRandomColor() {
        if (Math.random() < 0.2) {
            return '#FFFFFF';
        }
        const letters = '0123456789ABCDEF';
        let color = '#';
        for (let i = 0; i < 6; i++) {
            color += letters[Math.floor(Math.random() * 16)];
        }
        return color;
    }

    if (colorButton) {
        colorButton.addEventListener('click', () => {
            body.style.backgroundColor = getRandomColor();
        });
    }

    function getRandomColor(darkMode = false) {
        if (darkMode) {
            const r = Math.floor(Math.random() * 50); 
            const g = Math.floor(Math.random() * 50);
            const b = Math.floor(Math.random() * 50);
            return `rgb(${r}, ${g}, ${b})`;
        } else {
            if (Math.random() < 0.2) {
                return '#FFFFFF';
            }
            const letters = '0123456789ABCDEF';
            let color = '#';
            for (let i = 0; i < 6; i++) {
                color += letters[Math.floor(Math.random() * 16)];
            }
            return color;
        }
    }

    let customBackgroundColor = null;

    if (colorButton) {
        colorButton.addEventListener('click', () => {
            const isDarkMode = body.classList.contains('dark-mode');
            const randomColor = getRandomColor(isDarkMode);
            customBackgroundColor = randomColor;
            body.style.backgroundColor = randomColor;
        });
    }

    const toggleDarkModeBtn = document.getElementById('toggle-dark-mode-btn');

    function loadTheme() {
        try {
            const savedTheme = sessionStorage.getItem('theme');
            if (savedTheme === 'dark') {
                currentTheme = 'dark';
                body.classList.add('dark-mode');
                
                if (toggleDarkModeBtn) {
                    toggleDarkModeBtn.textContent = 'Toggle Light Mode';
                }
            }
        } catch (e) {
            if (currentTheme === 'dark') {
                body.classList.add('dark-mode');
                if (toggleDarkModeBtn) {
                    toggleDarkModeBtn.textContent = 'Toggle Light Mode';
                }
            }
        }
    }

    function toggleTheme() {
        body.classList.toggle('dark-mode');

        body.style.backgroundColor = '';
        customBackgroundColor = null;

        if (body.classList.contains('dark-mode')) {
            currentTheme = 'dark';
            try {
                sessionStorage.setItem('theme', 'dark');
            } catch (e) {
                console.log('sessionStorage not available');
            }
            if (toggleDarkModeBtn) {
                toggleDarkModeBtn.textContent = 'Toggle Light Mode';
            }
        } else {
            currentTheme = 'light';
            try {
                sessionStorage.setItem('theme', 'light');
            } catch (e) {
                console.log('sessionStorage not available');
            }
            if (toggleDarkModeBtn) {
                toggleDarkModeBtn.textContent = 'Toggle Dark Mode';
            }
        }
    }

    loadTheme();
    if (toggleDarkModeBtn) {
        toggleDarkModeBtn.addEventListener('click', toggleTheme);
    }


    const openPopupBtn = document.getElementById('open-contact-popup');
    const closePopupBtn = document.getElementById('close-popup-btn');
    const modal = document.getElementById('contact-modal');
    const loginForm = document.querySelector('#contact-modal form');

    if (modal) {
        modal.style.display = 'none';
    }

    if (openPopupBtn && modal) {
        openPopupBtn.addEventListener('click', () => {
            modal.style.display = 'flex';
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const emailInput = document.getElementById('sub-email');
            const enteredEmail = emailInput.value.trim();

            if (!enteredEmail) {
                alert('⚠️ Please enter your email!');
                return;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(enteredEmail)) {
                alert('⚠️ Please enter a valid email address!');
                return;
            }

            fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: enteredEmail })
            })
            .then(res => {
                if (userEmail && enteredEmail === userEmail) {
                    alert(`👋 Welcome back, ${enteredEmail}!`);
                } else {
                    userEmail = enteredEmail;
                    alert(`✅ Logged in as ${enteredEmail}`);
                }

                if (openPopupBtn) {
                    openPopupBtn.outerHTML = `
                    <a href="profile.html" title="Profile">
                        <img 
                            src="images/Profile.png" 
                            alt="User Avatar" 
                            id="user-avatar"
                            class="rounded-circle border"
                            style="width:30px; height:30px; cursor:pointer; object-fit:cover;"
                            title="Logged in as ${enteredEmail}"
                        >
                    </a>
                    `;
                }

                loginForm.reset();
                modal.style.display = 'none';
            })
            .catch(error => {
                alert('❌ Login failed: Network error.');
            });
        });
    }

    if (closePopupBtn && modal) {
        closePopupBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }

    if (modal) {
        window.addEventListener('click', (event) => {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        });
    }

    const accordionHeaders = document.querySelectorAll('.accordion-header');

    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const content = header.nextElementSibling;
            header.classList.toggle('active');
            if (header.classList.contains('active')) {
                content.style.maxHeight = content.scrollHeight + "px";
            } else {
                content.style.maxHeight = "0";
            }
        });
    });

    const contactForm = document.getElementById('contact-form');

    function validateContactForm(e) {
        e.preventDefault();
        let isValid = true;

        document.querySelectorAll('#contact-form .text-danger').forEach(el => el.textContent = '');

        const name = document.getElementById('contact-name')?.value.trim();
        const email = document.getElementById('contact-email')?.value.trim();
        const message = document.getElementById('contact-message')?.value.trim();

        const MIN_MESSAGE_LENGTH = 10;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!name) {
            displayError('contact-name', 'Name is required.');
            isValid = false;
        }

        if (!email) {
            displayError('contact-email', 'Email is required.');
            isValid = false;
        } else if (!emailRegex.test(email)) {
            displayError('contact-email', 'Invalid email format.');
            isValid = false;
        }

        if (!message) {
            displayError('contact-message', 'Message is required.');
            isValid = false;
        } else if (message.length < MIN_MESSAGE_LENGTH) {
            displayError('contact-message', `Message must be at least ${MIN_MESSAGE_LENGTH} characters.`);
            isValid = false;
        }

        if (isValid) {
            fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, message })
            })
            .then(res => {
                alert('✅ Form submitted successfully!');
                e.target.reset();
            })
            .catch(error => {
                alert('❌ Form submission failed: Network error.');
            });
        }
    }

    if (contactForm) {
        contactForm.addEventListener('submit', validateContactForm);
    }

    const uploadForm = document.getElementById("upload-form");
    const fileInput = document.getElementById("fileInput");
    const preview = document.getElementById("preview");

    if (fileInput) {
        fileInput.addEventListener("change", () => {
            preview.innerHTML = "";
            const file = fileInput.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    uploadedImage = e.target.result;
                    const img = document.createElement("img");
                    img.src = uploadedImage;
                    img.style.maxWidth = "100%";
                    img.style.borderRadius = "12px";
                    img.style.boxShadow = "0 2px 8px rgba(0,0,0,0.15)";
                    preview.appendChild(img);
                };
                reader.readAsDataURL(file);
            }
        });
    }

    if (uploadForm) {
        uploadForm.addEventListener("submit", (e) => {
            e.preventDefault();
            let isValid = true;

            document.querySelectorAll('#upload-form .text-danger').forEach(el => el.textContent = '');

            const name = document.getElementById("uploader-name")?.value.trim();
            const email = document.getElementById("uploader-email")?.value.trim();
            const password = document.getElementById("uploader-password")?.value;
            const confirmPassword = document.getElementById("confirm-password")?.value;
            const title = document.getElementById("titleInput")?.value.trim();
            const desc = document.getElementById("descriptionTextarea")?.value.trim();

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!name) {
                displayError('uploader-name', 'Name is required.');
                isValid = false;
            }

            if (!email) {
                displayError('uploader-email', 'Email is required.');
                isValid = false;
            } else if (!emailRegex.test(email)) {
                displayError('uploader-email', 'Invalid email format.');
                isValid = false;
            }

            if (!password) {
                displayError('uploader-password', 'Password is required.');
                isValid = false;
            } else if (password.length < 8) {
                displayError('uploader-password', 'Password must be at least 8 characters.');
                isValid = false;
            }

            if (!confirmPassword) {
                displayError('confirm-password', 'Please confirm your password.');
                isValid = false;
            } else if (password !== confirmPassword) {
                displayError('confirm-password', 'Passwords do not match.');
                isValid = false;
            }

            if (!title) {
                displayError('titleInput', 'Title is required.');
                isValid = false;
            }

            if (!desc) {
                displayError('descriptionTextarea', 'Description is required.');
                isValid = false;
            }

            if (!uploadedImage) {
                displayError('fileInput', 'Please select an image.');
                isValid = false;
            }

            if (isValid) {
                fetch('/api/upload', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, title, desc, image: uploadedImage })
                })
                .then(res => {
                    alert(`✅ Form successfully submitted!\n(Name: ${name}, Email: ${email}, Title: ${title})`);

                    const photoGallery = document.getElementById("photo-gallery");
                    if (photoGallery) {
                        const col = document.createElement("div");
                        col.classList.add("col-md-4", "col-sm-6", "col-12");
                        col.innerHTML = `
                            <div class="photo-card card h-100 shadow-sm">
                                <img class="card-img-top" src="${uploadedImage}" alt="${title}">
                                <div class="card-body p-2">
                                    <h5 class="mt-2">${title}</h5>
                                    <p class="card-text text-muted">${desc.substring(0, 50)}...</p>
                                </div>
                            </div>
                        `;
                        photoGallery.prepend(col);
                    }

                    e.target.reset();
                    uploadedImage = null;
                    preview.innerHTML = "";
                })
                .catch(error => {
                    alert('❌ Upload failed: Network error.');
                });
            }
        });
    }

    const navItems = document.querySelectorAll('.navbar-nav .nav-link');
    let currentNavIndex = 0;

    document.addEventListener('keydown', (e) => {
        if (document.activeElement.tagName === 'INPUT' || 
            document.activeElement.tagName === 'TEXTAREA') {
            return;
        }

        if (navItems.length === 0) return;

        if (e.key === 'ArrowRight') {
            e.preventDefault();
            currentNavIndex = (currentNavIndex + 1) % navItems.length;
            navItems[currentNavIndex].focus();
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            currentNavIndex = (currentNavIndex - 1 + navItems.length) % navItems.length;
            navItems[currentNavIndex].focus();
        }
    });

    function playClickSound() {
        try {
            const audio = new Audio('sound/click.wav');
            audio.volume = 0.3;
            audio.play();
        } catch (e) {}
    }

    const allButtons = document.querySelectorAll('button, .btn');
    allButtons.forEach(btn => {
        btn.addEventListener('click', playClickSound);
    });

    function filterPinsByCategory(category) {
        const profileCards = document.querySelectorAll('.profile + .container .card[data-category], section.container .card[data-category]');
        
        if (profileCards.length === 0) return;
        
        let visibleCount = 0;

        profileCards.forEach(card => {
            const cardCategory = card.getAttribute('data-category');
            let shouldShow = false;

            switch(category.toLowerCase()) {
                case 'anime':
                    shouldShow = (cardCategory === 'anime');
                    break;
                case 'football':
                    shouldShow = (cardCategory === 'football');
                    break;
                case 'nature':
                    shouldShow = (cardCategory === 'nature');
                    break;
                case 'art':
                    shouldShow = (cardCategory === 'art');
                    break;
                case 'cars':
                    shouldShow = (cardCategory === 'cars');
                    break;
                case 'all':
                default:
                    shouldShow = true;
                    break;
            }

            const parentCol = card.closest('[class*="col-"]');
            if (parentCol) {
                if (shouldShow) {
                    parentCol.style.display = 'block';
                    card.style.animation = 'fadeInScale 0.4s ease-out';
                    visibleCount++;
                } else {
                    parentCol.style.display = 'none';
                }
            }
        });
    }

    const profileFilterButtons = document.querySelectorAll('[data-filter]');
    if (profileFilterButtons.length > 0) {
        profileFilterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const category = btn.getAttribute('data-filter');
                filterPinsByCategory(category);
                profileFilterButtons.forEach(b => {
                    b.classList.remove('active', 'btn-primary');
                    b.classList.add('btn-outline-primary');
                });
                btn.classList.remove('btn-outline-primary');
                btn.classList.add('btn-primary', 'active');
            });
        });
    }
});
