/**
 * Zhumart Nursultan — Lab 9 Cookies, Response Headers & XSS Prevention
 */

document.addEventListener('DOMContentLoaded', () => {
    console.log('script.js loaded successfully');

    // ==================== 1. Selecting Elements ====================
    const themeBtn = document.querySelector('#theme-toggle');
    const msgInput = document.querySelector('#message');
    const counter = document.querySelector('#char-counter');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const grid = document.querySelector('#projects-grid');
    
    // Forms
    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = document.getElementById('btn-text');
    const btnSpinner = document.getElementById('btn-spinner');
    const formSuccess = document.getElementById('form-success');

    // Add Project Form
    const addProjectForm = document.getElementById('add-project-form');
    const projTitleInput = document.getElementById('proj-title');
    const projDescInput = document.getElementById('proj-desc');
    const projCategorySelect = document.getElementById('proj-category');

    // Comments Form
    const commentForm = document.getElementById('comment-form');
    const commentInput = document.getElementById('comment-input');
    const commentList = document.getElementById('comment-list');
    const noCommentsEl = document.getElementById('no-comments');

    // Greeting Banner
    const greetingBanner = document.getElementById('greeting');

    // State Variables
    let isDark = false;
    let currentFilter = 'all';

    // ==================== 2. Visitor Cookie Support ====================
    const COOKIE_NAME = 'visitorName';

    function setVisitorCookie(name) {
        // Sets cookie with 30 days max-age
        document.cookie = `${COOKIE_NAME}=${encodeURIComponent(name)}; max-age=2592000; path=/; SameSite=Lax`;
    }

    function getVisitorCookie() {
        const match = document.cookie.match(new RegExp(`${COOKIE_NAME}=([^;]+)`));
        return match ? decodeURIComponent(match[1]) : null;
    }

    function greetVisitor() {
        const name = getVisitorCookie();
        if (name) {
            greetingBanner.textContent = `Welcome back, ${name}!`;
            greetingBanner.style.display = 'block';
            console.log('Returning visitor greeted:', name); // Debug checkpoint
        } else {
            // Delay prompt slightly to let the page render
            setTimeout(() => {
                const input = prompt("First time here — what's your name?");
                if (input && input.trim() !== '') {
                    const trimmed = input.trim();
                    setVisitorCookie(trimmed);
                    greetingBanner.textContent = `Nice to meet you, ${trimmed}!`;
                    greetingBanner.style.display = 'block';
                    console.log('New visitor greeted and cookie set:', trimmed); // Debug checkpoint
                }
            }, 300);
        }
        console.log('Visitor cookie status:', getVisitorCookie()); // Debug checkpoint
    }

    greetVisitor();

    // ==================== 3. Response Headers Logger ====================
    async function logResponseHeaders(url) {
        try {
            const res = await fetch(url);
            console.log(`--- Fetching Response Headers for: ${url} ---`);
            console.log('Status:', res.status, res.statusText);
            console.log('Content-Type:', res.headers.get('Content-Type'));
            console.log('Cache-Control:', res.headers.get('Cache-Control'));
        } catch (e) {
            console.error('Error fetching response headers:', e);
        }
    }

    // Call header logger for projects JSON
    logResponseHeaders('/data/projects.json');

    // ==================== 4. safeRender Function (XSS Prevention) ====================
    function safeRender(text) {
        const div = document.createElement('div');
        div.textContent = text; // Browser escapes text automatically
        return div.innerHTML;   // Safe HTML string
    }

    // ==================== 5. Comments Functionality ====================
    function addComment(text) {
        if (noCommentsEl) {
            noCommentsEl.remove();
        }

        const bubble = document.createElement('div');
        bubble.className = 'comment-bubble shadow-sm';
        
        // safeRender is used here so tags like <script> or <img onerror> are neutralized and rendered as plain text
        bubble.innerHTML = `<p class="mb-0 text-break">${safeRender(text)}</p>`;
        
        commentList.append(bubble);
        console.log('Rendered comment safely'); // Debug checkpoint
    }

    commentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const value = commentInput.value.trim();
        if (value) {
            addComment(value);
            commentForm.reset();
        }
    });

    // ==================== 6. Project Data & Persistence ====================
    const STORAGE_KEY = 'portfolio-projects';
    const defaultProjects = [
        { id: 1, title: 'Portfolio Website', description: 'A personal portfolio website built with clean HTML and CSS to showcase projects and skills.', category: 'html-css' },
        { id: 2, title: 'Simple Calculator', description: 'An interactive calculator application built with vanilla JavaScript for basic arithmetic operations.', category: 'javascript' },
        { id: 3, title: 'Landing Page', description: 'A modern responsive landing page designed with HTML and CSS featuring a hero section.', category: 'html-css' },
        { id: 4, title: 'To-Do List App', description: 'A task management application with add, delete, and complete functionality using JavaScript.', category: 'javascript' },
        { id: 5, title: 'Quiz Game', description: 'An interactive quiz game with multiple-choice questions, scoring, and timer.', category: 'javascript' },
        { id: 6, title: 'Blog Layout', description: 'A clean blog page layout built using CSS Grid for a structured content presentation.', category: 'css-grid' }
    ];

    function loadProjects() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return saved ? JSON.parse(saved) : defaultProjects;
        } catch (e) {
            console.error('Error parsing projects JSON', e);
            return defaultProjects;
        }
    }

    function saveProjects(list) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    }

    let projects = loadProjects();

    // ==================== 7. Rendering Projects & Removing One ====================
    function renderProjects() {
        grid.innerHTML = '';
        console.log('Rendering projects. Total:', projects.length);

        projects.forEach(p => {
            let badgeBg = 'bg-primary';
            let categoryLabel = 'HTML/CSS';
            if (p.category === 'javascript') {
                badgeBg = 'bg-success';
                categoryLabel = 'JavaScript';
            } else if (p.category === 'css-grid') {
                badgeBg = 'bg-info text-dark';
                categoryLabel = 'CSS Grid';
            }

            const col = document.createElement('div');
            col.className = 'col project-card';
            col.setAttribute('data-category', p.category);

            const show = currentFilter === 'all' || p.category === currentFilter;
            col.classList.toggle('d-none', !show);

            const card = document.createElement('div');
            card.className = 'card h-100 shadow-sm border-0';

            const colors = ['3b82f6', '10b981', 'f59e0b', 'ef4444', '8b5cf6', 'ec4899'];
            const color = colors[p.id % colors.length] || '3b82f6';
            const imgUrl = `https://placehold.co/400x180/${color}/white?text=${encodeURIComponent(p.title)}`;

            // Using safeRender for title and description inside innerHTML to close XSS holes
            card.innerHTML = `
                <img src="${imgUrl}" class="card-img-top" alt="${safeRender(p.title)}" style="height:180px;object-fit:cover">
                <div class="card-body d-flex flex-column justify-content-between">
                    <div>
                        <h5 class="card-title fw-bold">${safeRender(p.title)}</h5>
                        <p class="card-text text-muted">${safeRender(p.description)}</p>
                    </div>
                    <div class="d-flex justify-content-between align-items-center mt-3">
                        <span class="badge ${badgeBg}">${categoryLabel}</span>
                        <button class="btn btn-outline-danger btn-sm remove-btn" aria-label="Remove ${safeRender(p.title)}">Remove</button>
                    </div>
                </div>
            `;

            card.querySelector('.remove-btn').addEventListener('click', () => {
                projects = projects.filter(item => item.id !== p.id);
                saveProjects(projects);
                renderProjects();
                console.log('Removed project ID:', p.id); // Debug checkpoint
            });

            col.appendChild(card);
            grid.append(col);
        });
    }

    renderProjects();

    // ==================== 8. Category Filtering ====================
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const selectedCategory = e.currentTarget.dataset.category;
            currentFilter = selectedCategory;
            console.log(`Filter changed to: "${selectedCategory}"`);

            filterBtns.forEach(b => {
                b.classList.remove('btn-primary', 'active');
                b.classList.add('btn-outline-primary');
                b.setAttribute('aria-pressed', 'false');
            });
            e.currentTarget.classList.remove('btn-outline-primary');
            e.currentTarget.classList.add('btn-primary', 'active');
            e.currentTarget.setAttribute('aria-pressed', 'true');

            const cards = grid.querySelectorAll('.project-card');
            const debugList = [];
            
            cards.forEach(card => {
                const show = selectedCategory === 'all' || card.dataset.category === selectedCategory;
                card.classList.toggle('d-none', !show);
                
                debugList.push({
                    'Title': card.querySelector('.card-title').textContent,
                    'Category': card.dataset.category,
                    'Status': show ? 'Visible' : 'Hidden'
                });
            });

            console.table(debugList);
        });
    });

    // ==================== 9. Add Project Form Submission ====================
    addProjectForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (!addProjectForm.checkValidity()) {
            const invalidFields = addProjectForm.querySelectorAll(':invalid');
            invalidFields.forEach(el => {
                const errEl = document.getElementById(el.id + '-error');
                if (errEl) errEl.removeAttribute('hidden');
                el.setAttribute('aria-invalid', 'true');
            });
            return;
        }

        addProjectForm.querySelectorAll('[aria-invalid]').forEach(el => {
            el.setAttribute('aria-invalid', 'false');
            const errEl = document.getElementById(el.id + '-error');
            if (errEl) errEl.setAttribute('hidden', '');
        });

        const newProject = {
            id: Date.now(),
            title: projTitleInput.value.trim(),
            description: projDescInput.value.trim(),
            category: projCategorySelect.value
        };

        projects.push(newProject);
        saveProjects(projects);
        renderProjects();
        
        addProjectForm.reset();
        console.log('Added new project successfully:', newProject);
    });

    addProjectForm.querySelectorAll('.form-control, .form-select').forEach(el => {
        el.addEventListener('input', function() {
            if (this.checkValidity()) {
                this.setAttribute('aria-invalid', 'false');
                const errEl = document.getElementById(this.id + '-error');
                if (errEl) errEl.setAttribute('hidden', '');
            }
        });
    });

    // ==================== 10. Live Clock Timestamp ====================
    const lastUpdatedEl = document.getElementById('last-updated');
    setInterval(() => {
        lastUpdatedEl.textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
    }, 1000);

    // ==================== 11. Theme Toggle ====================
    if (localStorage.getItem('dark-theme') === 'true') {
        isDark = true;
        document.body.classList.add('dark-mode');
        themeBtn.innerHTML = '☀️ Light Theme';
    }

    themeBtn.addEventListener('click', () => {
        isDark = !isDark;
        document.body.classList.toggle('dark-mode', isDark);
        themeBtn.innerHTML = isDark ? '☀️ Light Theme' : '🌙 Dark Theme';
        localStorage.setItem('dark-theme', isDark);
        console.log('Theme toggled. Dark:', isDark);
    });

    // ==================== 12. Contact Form Validation ====================
    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        clearErrors(contactForm);
        formSuccess.setAttribute('hidden', '');

        if (contactForm.checkValidity()) {
            submitSuccess();
        } else {
            showErrors(contactForm);
        }
    });

    function showErrors(f) {
        const invalidFields = f.querySelectorAll(':invalid');
        invalidFields.forEach(el => {
            const errorId = el.id + '-error';
            const errorEl = document.getElementById(errorId);
            if (errorEl) {
                errorEl.removeAttribute('hidden');
                if (el.validity.valueMissing) {
                    errorEl.textContent = 'This field is required.';
                } else if (el.validity.typeMismatch) {
                    errorEl.textContent = 'Please enter a valid email address.';
                } else if (el.validity.tooShort) {
                    errorEl.textContent = `Please enter at least ${el.minLength} characters.`;
                }
            }
            el.setAttribute('aria-invalid', 'true');
        });
        if (invalidFields.length > 0) {
            invalidFields[0].focus();
        }
    }

    function clearErrors(f) {
        f.querySelectorAll('[aria-invalid]').forEach(el => {
            el.setAttribute('aria-invalid', 'false');
            const errorEl = document.getElementById(el.id + '-error');
            if (errorEl) errorEl.setAttribute('hidden', '');
        });
    }

    function submitSuccess() {
        btnText.textContent = 'Sending...';
        btnSpinner.removeAttribute('hidden');
        submitBtn.disabled = true;

        setTimeout(() => {
            const formData = new FormData(contactForm);
            const formObject = {};
            formData.forEach((value, key) => {
                formObject[key] = value;
            });
            console.log('Contact form payload:');
            console.table(formObject);

            contactForm.reset();
            btnText.textContent = 'Send Message';
            btnSpinner.setAttribute('hidden', '');
            submitBtn.disabled = false;
            formSuccess.removeAttribute('hidden');
            counter.textContent = '0/1000';
            contactForm.querySelectorAll('[aria-invalid]').forEach(el => el.setAttribute('aria-invalid', 'false'));
        }, 1500);
    }

    msgInput.addEventListener('input', () => {
        const len = msgInput.value.length;
        counter.textContent = `${len}/1000`;
        if (len > 900) {
            counter.className = 'text-danger small';
        } else if (len > 750) {
            counter.className = 'text-warning small';
        } else {
            counter.className = 'text-muted small';
        }
    });
});
