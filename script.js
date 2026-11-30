(() => {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // -------------------------------------------------------------------------
    // Toast Notification Helper
    // -------------------------------------------------------------------------
    const toastEl = document.getElementById('toast');
    let toastTimer = null;

    function showToast(message) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.hidden = true;
        }, 2800);
    }

    async function copyToClipboard(text, label = 'Text') {
        try {
            await navigator.clipboard.writeText(text);
            showToast(`${label} copied to clipboard`);
        } catch {
            const area = document.createElement('textarea');
            area.value = text;
            area.style.position = 'fixed';
            area.style.opacity = '0';
            document.body.appendChild(area);
            area.select();
            document.execCommand('copy');
            area.remove();
            showToast(`${label} copied to clipboard`);
        }
    }

    // -------------------------------------------------------------------------
    // Navigation, Mobile Drawer, Scroll Progress & Scroll Spy
    // -------------------------------------------------------------------------
    const siteHeader = document.getElementById('siteHeader');
    const scrollProgress = document.getElementById('scrollProgress');
    const backToTopBtn = document.getElementById('backToTop');
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = Array.from(document.querySelectorAll('#navMenu a'));

    function closeMobileMenu() {
        if (!menuToggle || !navMenu) return;
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.classList.remove('no-scroll');
    }

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
            menuToggle.setAttribute('aria-expanded', String(!expanded));
            menuToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.classList.toggle('no-scroll');
        });

        navLinks.forEach((link) => {
            link.addEventListener('click', closeMobileMenu);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navMenu.classList.contains('active')) {
                closeMobileMenu();
                menuToggle.focus();
            }
        });

        document.addEventListener('click', (e) => {
            if (
                navMenu.classList.contains('active') &&
                !navMenu.contains(e.target) &&
                !menuToggle.contains(e.target)
            ) {
                closeMobileMenu();
            }
        });
    }

    function updateScrollUI() {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

        if (scrollProgress) scrollProgress.style.width = `${pct}%`;
        if (siteHeader) siteHeader.classList.toggle('scrolled', scrollTop > 20);
        if (backToTopBtn) backToTopBtn.hidden = scrollTop < 420;
    }

    window.addEventListener('scroll', updateScrollUI, { passive: true });
    updateScrollUI();

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }

    // Scroll Spy & Reveal Animations
    const spySections = ['top', 'about', 'services', 'expertise', 'builder', 'careers']
        .map((id) => document.getElementById(id))
        .filter(Boolean);

    const navSpyLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));

    if ('IntersectionObserver' in window) {
        const spyObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const id = entry.target.id;
                    navSpyLinks.forEach((link) => {
                        link.classList.toggle('active', link.dataset.section === id);
                    });
                });
            },
            { rootMargin: '-35% 0px -55% 0px' }
        );
        spySections.forEach((sec) => spyObserver.observe(sec));

        const revealEls = document.querySelectorAll('.reveal');
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12 }
        );
        revealEls.forEach((el) => revealObserver.observe(el));
    } else {
        document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
    }

    // -------------------------------------------------------------------------
    // Interactive Hero Network Canvas
    // -------------------------------------------------------------------------
    const canvas = document.getElementById('networkCanvas');
    if (canvas && !prefersReducedMotion) {
        const ctx = canvas.getContext('2d');
        let width = 0;
        let height = 0;
        let nodes = [];
        const pointer = { x: null, y: null, radius: 140 };

        function resizeCanvas() {
            const rect = canvas.parentElement.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = rect.width;
            height = rect.height;
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const targetCount = Math.min(54, Math.max(24, Math.floor((width * height) / 22000)));
            nodes = Array.from({ length: targetCount }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.45,
                vy: (Math.random() - 0.5) * 0.45,
                r: Math.random() * 1.8 + 1.4
            }));
        }

        function drawNetwork() {
            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                n.x += n.vx;
                n.y += n.vy;

                if (n.x < 0 || n.x > width) n.vx *= -1;
                if (n.y < 0 || n.y > height) n.vy *= -1;

                if (pointer.x !== null && pointer.y !== null) {
                    const dx = pointer.x - n.x;
                    const dy = pointer.y - n.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < pointer.radius && dist > 1) {
                        n.x += (dx / dist) * 0.35;
                        n.y += (dy / dist) * 0.35;
                    }
                }

                for (let j = i + 1; j < nodes.length; j++) {
                    const m = nodes[j];
                    const dist = Math.hypot(n.x - m.x, n.y - m.y);
                    if (dist < 135) {
                        const alpha = (1 - dist / 135) * 0.25;
                        ctx.strokeStyle = `rgba(255, 107, 107, ${alpha})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(n.x, n.y);
                        ctx.lineTo(m.x, m.y);
                        ctx.stroke();
                    }
                }

                ctx.fillStyle = 'rgba(255, 120, 120, 0.72)';
                ctx.beginPath();
                ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
                ctx.fill();
            }

            requestAnimationFrame(drawNetwork);
        }

        canvas.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            pointer.x = e.clientX - rect.left;
            pointer.y = e.clientY - rect.top;
        });

        canvas.addEventListener('mouseleave', () => {
            pointer.x = null;
            pointer.y = null;
        });

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();
        requestAnimationFrame(drawNetwork);
    }

    // -------------------------------------------------------------------------
    // Hero Console Preview Tabs
    // -------------------------------------------------------------------------
    const consoleData = {
        'life-sciences': {
            eyebrow: 'Domain Alignment',
            title: 'Life Sciences & Validation Specialists',
            desc: 'Vetted engineers and consultants ready for regulated global programs.',
            items: [
                'CQV & Validation Lifecycle Execution',
                'Computer System Validation (CSV) & GxP Readiness',
                'Risk-Based Computer Software Assurance (CSA)'
            ]
        },
        'team-ops': {
            eyebrow: 'Hyderabad Delivery Center',
            title: 'Turnkey Offshore Team Operations',
            desc: 'Scale dedicated offshore capacity without entity setup overhead.',
            items: [
                'Role-matched sourcing & technical screening',
                'Dedicated offshore team onboarding & HR support',
                'Flexible project-based or ongoing scaling'
            ]
        },
        compliance: {
            eyebrow: 'Workforce Governance',
            title: 'Payroll, Contracts & Local Compliance',
            desc: 'Complete administrative ownership across the engagement lifecycle.',
            items: [
                'Compliant employment contracts in India',
                'Monthly payroll & statutory HR administration',
                'Continuous workforce retention & engagement care'
            ]
        }
    };

    const consoleBody = document.getElementById('heroConsoleBody');
    const consoleTabs = Array.from(document.querySelectorAll('.console-tab'));

    function renderConsole(key) {
        const data = consoleData[key];
        if (!data || !consoleBody) return;
        consoleBody.innerHTML = `
            <div class="console-eyebrow">${data.eyebrow}</div>
            <h3>${data.title}</h3>
            <p>${data.desc}</p>
            <ul class="console-list">
                ${data.items.map((item) => `<li>${item}</li>`).join('')}
            </ul>
        `;
    }

    consoleTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            consoleTabs.forEach((t) => {
                const active = t === tab;
                t.classList.toggle('active', active);
                t.setAttribute('aria-selected', String(active));
            });
            renderConsole(tab.dataset.preview);
        });
    });
    renderConsole('life-sciences');

    // -------------------------------------------------------------------------
    // Lifecycle Stepper (About Section)
    // -------------------------------------------------------------------------
    const lifecycleStages = [
        {
            tag: 'STAGE 01 // SOURCING & VETTING',
            title: 'Precision Talent Sourcing & Recruitment',
            desc: 'We identify and screen specialists from India’s life sciences and engineering talent pool against your exact technical, regulatory, and communication requirements.',
            checks: [
                'Role calibration for CSV, CSA, Validation, Pharma Ops, or Digital Tech',
                'Technical & domain screening before candidate presentation',
                'Shortlisted profiles aligned to your global time-zone overlap needs'
            ]
        },
        {
            tag: 'STAGE 02 // MOBILIZATION',
            title: 'Seamless Team Setup & Onboarding',
            desc: 'Whether hiring one specialist or building a multi-disciplinary offshore squad, we manage contracts, onboarding logistics, and rapid project integration.',
            checks: [
                'Structured onboarding into your project governance & tools',
                'Clear engagement terms for dedicated or project-based teams',
                'Smooth coordination between global leads and Hyderabad talent'
            ]
        },
        {
            tag: 'STAGE 03 // ADMINISTRATION',
            title: 'Payroll, Contracts & Statutory Compliance',
            desc: 'Eliminate cross-border HR complexity. Unbound Connect handles local employment administration accurately and transparently.',
            checks: [
                'End-to-end Indian payroll processing & statutory compliance',
                'Employment documentation & contract management',
                'Consolidated, predictable offshore workforce administration'
            ]
        },
        {
            tag: 'STAGE 04 // CONTINUITY',
            title: 'Ongoing Workforce Support & Scaling',
            desc: 'Our commitment continues well beyond placement—keeping teams supported, engaged, and ready to scale as your global project portfolio grows.',
            checks: [
                'Dedicated HR & employee care for long-term retention',
                'Rapid capacity expansion for new project phases or audits',
                'Single responsive partner headquartered in Hyderabad, India'
            ]
        }
    ];

    const lifecycleSteps = Array.from(document.querySelectorAll('.lifecycle-step'));
    const lifecycleDetail = document.getElementById('lifecycleDetail');

    function renderLifecycle(index) {
        const stage = lifecycleStages[index];
        if (!stage || !lifecycleDetail) return;
        lifecycleDetail.innerHTML = `
            <span class="detail-tag">${stage.tag}</span>
            <h3>${stage.title}</h3>
            <p>${stage.desc}</p>
            <ul class="detail-checklist">
                ${stage.checks.map((item) => `<li>${item}</li>`).join('')}
            </ul>
        `;
    }

    lifecycleSteps.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
            lifecycleSteps.forEach((b) => {
                const active = b === btn;
                b.classList.toggle('active', active);
                b.setAttribute('aria-selected', String(active));
            });
            renderLifecycle(idx);
        });

        btn.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                e.preventDefault();
                const next = lifecycleSteps[(idx + 1) % lifecycleSteps.length];
                next.click();
                next.focus();
            } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                e.preventDefault();
                const prev = lifecycleSteps[(idx - 1 + lifecycleSteps.length) % lifecycleSteps.length];
                prev.click();
                prev.focus();
            }
        });
    });
    renderLifecycle(0);

    // -------------------------------------------------------------------------
    // Service Cards: Spotlight Cursor, Expandable Scope & Model Selection
    // -------------------------------------------------------------------------
    document.querySelectorAll('.spotlight-card').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
            card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
        });
    });

    document.querySelectorAll('.toggle-service-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const card = btn.closest('.service-card');
            const expand = card ? card.querySelector('.service-expand') : null;
            if (!expand) return;
            const isOpen = !expand.hidden;
            expand.hidden = isOpen;
            btn.setAttribute('aria-expanded', String(!isOpen));
            btn.innerHTML = isOpen
                ? 'View scope <span aria-hidden="true">+</span>'
                : 'Hide scope <span aria-hidden="true">&minus;</span>';
        });
    });

    // -------------------------------------------------------------------------
    // Expertise Explorer
    // -------------------------------------------------------------------------
    const expertiseData = {
        validation: {
            title: 'Validation & CQV Lifecycle Support',
            desc: 'Experienced validation professionals supporting end-to-end validation planning, commissioning, qualification, execution, documentation, and lifecycle management for regulated facilities and systems.',
            tags: ['CQV', 'IQ / OQ / PQ', 'Validation Planning', 'Lifecycle Docs'],
            deliverables: [
                'Validation master plans & protocol authoring',
                'Protocol execution & deviation documentation',
                'Traceability matrices & summary reporting',
                'Ongoing change-control & re-validation support'
            ]
        },
        csv: {
            title: 'Computer System Validation (CSV)',
            desc: 'Specialized professionals supporting compliant computerized system validation projects across GxP enterprise platforms, lab systems, and manufacturing software.',
            tags: ['21 CFR Part 11', 'Annex 11', 'GAMP 5', 'GxP Systems'],
            deliverables: [
                'URS, FS, and risk assessment documentation',
                'IQ/OQ/PQ test scripting & defect management',
                'Data integrity & audit-trail verification',
                'Inspection-ready validation packages'
            ]
        },
        csa: {
            title: 'Computer Software Assurance (CSA)',
            desc: 'Modern risk-based software assurance aligned with evolving regulatory expectations—focusing testing rigor on high-risk patient safety and product quality functions.',
            tags: ['FDA CSA Guidance', 'Risk-Based Testing', 'Critical Thinking', 'Agile QA'],
            deliverables: [
                'Risk-tiered assurance strategies & intended-use analysis',
                'Unscripted & ad-hoc exploratory testing workflows',
                'Vendor documentation leverage & streamlined evidence',
                'Transition support from legacy CSV to modern CSA'
            ]
        },
        pharma: {
            title: 'Pharmaceutical Operations & Compliance',
            desc: 'Skilled offshore resources supporting pharmaceutical systems, quality operations, regulatory documentation, and cross-functional compliance initiatives.',
            tags: ['QA Operations', 'CAPA & Change Control', 'QMS Support', 'Regulatory Ops'],
            deliverables: [
                'QMS administration & quality documentation support',
                'Deviation, CAPA, and change-control coordination',
                'SOP authoring & compliance readiness reviews',
                'Cross-site operational reporting support'
            ]
        },
        digital: {
            title: 'Digital Transformation & Technical Consulting',
            desc: 'Dedicated technical talent for modernization, automation, cloud system rollouts, and technology-driven operational improvement projects.',
            tags: ['Process Automation', 'System Modernization', 'Data & Cloud', 'Tech Delivery'],
            deliverables: [
                'Enterprise & lab system implementation staffing',
                'Workflow digitization & test automation engineers',
                'Technical business analysts & migration specialists',
                'Dedicated offshore engineering pods'
            ]
        }
    };

    const expertiseTabs = Array.from(document.querySelectorAll('.expertise-tab'));
    const expertisePanel = document.getElementById('expertisePanel');

    function renderExpertise(key) {
        const info = expertiseData[key];
        if (!info || !expertisePanel) return;
        expertisePanel.innerHTML = `
            <div class="exp-panel-main">
                <h3>${info.title}</h3>
                <p>${info.desc}</p>
                <div class="exp-tag-row">
                    ${info.tags.map((t) => `<span class="exp-chip">${t}</span>`).join('')}
                </div>
                <button type="button" class="btn btn-primary" data-jump-builder="${key}">
                    Add ${info.tags[0]} to Team Plan &rarr;
                </button>
            </div>
            <div class="exp-panel-side">
                <h4>Typical Project Scope</h4>
                <ul class="exp-deliverables">
                    ${info.deliverables.map((d) => `<li>${d}</li>`).join('')}
                </ul>
            </div>
        `;
    }

    function activateExpertiseTab(key) {
        expertiseTabs.forEach((tab) => {
            const active = tab.dataset.domain === key;
            tab.classList.toggle('active', active);
            tab.setAttribute('aria-selected', String(active));
        });
        renderExpertise(key);
    }

    expertiseTabs.forEach((tab) => {
        tab.addEventListener('click', () => activateExpertiseTab(tab.dataset.domain));
    });

    document.querySelectorAll('[data-domain-jump]').forEach((tagLink) => {
        tagLink.addEventListener('click', () => {
            activateExpertiseTab(tagLink.dataset.domainJump);
        });
    });

    renderExpertise('validation');

    // -------------------------------------------------------------------------
    // Interactive Offshore Team Configurator & Contact Pre-fill
    // -------------------------------------------------------------------------
    const domainChipContainer = document.getElementById('builderDomains');
    const modelButtons = Array.from(document.querySelectorAll('#builderModels .model-option'));
    const teamSizeRange = document.getElementById('teamSizeRange');
    const teamSizeOutput = document.getElementById('teamSizeOutput');
    const durationSelect = document.getElementById('durationSelect');

    const summaryDomains = document.getElementById('summaryDomains');
    const summaryModel = document.getElementById('summaryModel');
    const summarySize = document.getElementById('summarySize');
    const summaryDuration = document.getElementById('summaryDuration');
    const summaryOps = document.getElementById('summaryOps');

    const applyToContactBtn = document.getElementById('applyToContactBtn');
    const copyBriefBtn = document.getElementById('copyBriefBtn');
    const inquiryModelSelect = document.getElementById('inquiryModel');
    const inquiryMessage = document.getElementById('inquiryMessage');

    const builderState = {
        domains: new Set(['Validation & CQV']),
        model: 'Dedicated Offshore Team Setup',
        size: 5,
        duration: 'Medium-term (3–12 Months)'
    };

    const opsDescriptionByModel = {
        'Dedicated Offshore Team Setup':
            'Full-lifecycle sourcing, onboarding, Indian payroll, HR compliance & retention support',
        'Project-Based Staffing':
            'Rapid specialist mobilization, milestone staffing & local HR/payroll handling',
        'Talent Sourcing & Recruitment':
            'Targeted technical vetting, curated shortlists & interview coordination',
        'Payroll & Workforce Management':
            'Compliant Indian employment contracts, payroll administration & ongoing employee care'
    };

    function formatSizeLabel(val) {
        const num = Number(val);
        if (num >= 25) return '25+ Specialists';
        return `${num} Specialist${num === 1 ? '' : 's'}`;
    }

    function updateBuilderSummary() {
        const domainText =
            builderState.domains.size > 0
                ? Array.from(builderState.domains).join(', ')
                : 'General Technical / Life Sciences';
        const sizeText = formatSizeLabel(builderState.size);

        if (teamSizeOutput) teamSizeOutput.textContent = sizeText;
        if (summaryDomains) summaryDomains.textContent = domainText;
        if (summaryModel) summaryModel.textContent = builderState.model;
        if (summarySize) summarySize.textContent = sizeText;
        if (summaryDuration) summaryDuration.textContent = builderState.duration;
        if (summaryOps) {
            summaryOps.textContent =
                opsDescriptionByModel[builderState.model] || opsDescriptionByModel['Dedicated Offshore Team Setup'];
        }
    }

    function buildBriefText() {
        const domainText =
            builderState.domains.size > 0
                ? Array.from(builderState.domains).join(', ')
                : 'General Technical / Life Sciences';
        return [
            'Offshore Engagement Brief (Unbound Connect):',
            `- Domains: ${domainText}`,
            `- Engagement Model: ${builderState.model}`,
            `- Team Capacity: ${formatSizeLabel(builderState.size)}`,
            `- Timeline: ${builderState.duration}`,
            '',
            'Please share availability and next steps for our project.'
        ].join('\n');
    }

    if (domainChipContainer) {
        domainChipContainer.querySelectorAll('.chip').forEach((chip) => {
            chip.addEventListener('click', () => {
                const val = chip.dataset.value;
                if (builderState.domains.has(val)) {
                    if (builderState.domains.size === 1) {
                        showToast('Keep at least one domain selected');
                        return;
                    }
                    builderState.domains.delete(val);
                    chip.classList.remove('active');
                    chip.setAttribute('aria-pressed', 'false');
                } else {
                    builderState.domains.add(val);
                    chip.classList.add('active');
                    chip.setAttribute('aria-pressed', 'true');
                }
                updateBuilderSummary();
            });
        });
    }

    function selectBuilderModel(modelName) {
        builderState.model = modelName;
        modelButtons.forEach((btn) => {
            const active = btn.dataset.model === modelName;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-checked', String(active));
        });
        if (inquiryModelSelect) {
            inquiryModelSelect.value = modelName;
        }
        updateBuilderSummary();
    }

    modelButtons.forEach((btn) => {
        btn.addEventListener('click', () => selectBuilderModel(btn.dataset.model));
    });

    if (teamSizeRange) {
        teamSizeRange.addEventListener('input', (e) => {
            builderState.size = Number(e.target.value);
            updateBuilderSummary();
        });
    }

    if (durationSelect) {
        durationSelect.addEventListener('change', (e) => {
            builderState.duration = e.target.value;
            updateBuilderSummary();
        });
    }

    // Jump from Expertise panel to Team Builder with domain selected
    const domainKeyToBuilderValue = {
        validation: 'Validation & CQV',
        csv: 'CSV',
        csa: 'CSA',
        pharma: 'Pharma Operations',
        digital: 'Digital Transformation'
    };

    if (expertisePanel) {
        expertisePanel.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-jump-builder]');
            if (!btn) return;
            const value = domainKeyToBuilderValue[btn.dataset.jumpBuilder];
            if (value && domainChipContainer) {
                builderState.domains.add(value);
                domainChipContainer.querySelectorAll('.chip').forEach((chip) => {
                    const isSelected = builderState.domains.has(chip.dataset.value);
                    chip.classList.toggle('active', isSelected);
                    chip.setAttribute('aria-pressed', String(isSelected));
                });
                updateBuilderSummary();
            }
            document.getElementById('builder')?.scrollIntoView({
                behavior: prefersReducedMotion ? 'auto' : 'smooth'
            });
            showToast(`${value} added to your Team Plan`);
        });
    }

    // Select service card button -> updates model and scrolls to contact
    document.querySelectorAll('.select-service-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const model = btn.dataset.model;
            selectBuilderModel(model);
            if (inquiryMessage && !inquiryMessage.value.trim()) {
                inquiryMessage.value = buildBriefText();
            }
            document.getElementById('contact')?.scrollIntoView({
                behavior: prefersReducedMotion ? 'auto' : 'smooth'
            });
            document.getElementById('inquiryName')?.focus({ preventScroll: true });
            showToast(`Selected: ${model}`);
        });
    });

    if (applyToContactBtn) {
        applyToContactBtn.addEventListener('click', () => {
            if (inquiryModelSelect) inquiryModelSelect.value = builderState.model;
            if (inquiryMessage) inquiryMessage.value = buildBriefText();
            document.getElementById('contact')?.scrollIntoView({
                behavior: prefersReducedMotion ? 'auto' : 'smooth'
            });
            document.getElementById('inquiryName')?.focus({ preventScroll: true });
            showToast('Inquiry form pre-filled with your workforce plan');
        });
    }

    if (copyBriefBtn) {
        copyBriefBtn.addEventListener('click', () => {
            copyToClipboard(buildBriefText(), 'Workforce brief');
        });
    }

    updateBuilderSummary();

    // -------------------------------------------------------------------------
    // Careers Track Selector
    // -------------------------------------------------------------------------
    const careerTrackGroup = document.getElementById('careerTrackGroup');
    const careerMailtoBtn = document.getElementById('careerMailtoBtn');

    if (careerTrackGroup && careerMailtoBtn) {
        careerTrackGroup.querySelectorAll('.chip').forEach((chip) => {
            chip.addEventListener('click', () => {
                careerTrackGroup.querySelectorAll('.chip').forEach((c) => {
                    const active = c === chip;
                    c.classList.toggle('active', active);
                    c.setAttribute('aria-pressed', String(active));
                });
                const track = chip.dataset.track;
                const subject = encodeURIComponent(`Resume Submission - ${track}`);
                const body = encodeURIComponent(
                    `Hello Unbound Connect Team,\n\nI am interested in opportunities under ${track}. Please find my resume attached.\n\nBest regards,`
                );
                careerMailtoBtn.href = `mailto:arvind@unbound-connect.com?subject=${subject}&body=${body}`;
                showToast(`Application tailored for ${track}`);
            });
        });
    }

    // -------------------------------------------------------------------------
    // Copy Buttons, Live IST Clock & Contact Inquiry Form
    // -------------------------------------------------------------------------
    document.querySelectorAll('.copy-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            copyToClipboard(btn.dataset.copy, btn.dataset.label || 'Value');
        });
    });

    const istClock = document.getElementById('istClock');
    function updateISTClock() {
        if (!istClock) return;
        try {
            const now = new Intl.DateTimeFormat('en-IN', {
                timeZone: 'Asia/Kolkata',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            }).format(new Date());
            istClock.textContent = `${now} IST`;
        } catch {
            istClock.textContent = 'IST (UTC+5:30)';
        }
    }
    updateISTClock();
    setInterval(updateISTClock, 30000);

    const inquiryForm = document.getElementById('inquiryForm');
    const formStatus = document.getElementById('formStatus');

    if (inquiryForm) {
        inquiryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('inquiryName')?.value.trim();
            const org = document.getElementById('inquiryOrg')?.value.trim();
            const email = document.getElementById('inquiryEmail')?.value.trim();
            const model = inquiryModelSelect?.value || builderState.model;
            const message = inquiryMessage?.value.trim();

            if (!name || !email || !message) {
                if (formStatus) {
                    formStatus.textContent = 'Please fill in your name, work email, and project details.';
                }
                showToast('Please complete the required fields');
                return;
            }

            const subject = encodeURIComponent(
                `Offshore Staffing Inquiry: ${model}${org ? ` — ${org}` : ''}`
            );
            const body = encodeURIComponent(
                [
                    `Name: ${name}`,
                    `Organization: ${org || 'Not specified'}`,
                    `Email: ${email}`,
                    `Engagement Model: ${model}`,
                    '',
                    message
                ].join('\n')
            );

            window.location.href = `mailto:arvind@unbound-connect.com?subject=${subject}&body=${body}`;
            if (formStatus) {
                formStatus.textContent =
                    'Draft opened in your email client. You can also copy arvind@unbound-connect.com directly.';
            }
            showToast('Opening email inquiry draft');
        });
    }
})();
