/* ═════════════════════════════════════════════════════════════
   TAPAN BINDHANI — MODERN BENTO JS
   Features: GSAP ScrollTrigger, Lucide Icons, Spotlight Physics
═════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  // ── 1. Initialize Lucide Icons ────────────────────────────
  if (window.lucide) {
    lucide.createIcons();
  }

  // ── 2. Theme Toggling (Dark / Light) ──────────────────────
  const html = document.documentElement;
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';
  html.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);

  themeToggleBtn?.addEventListener('click', () => {
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('portfolio-theme', newTheme);
    updateThemeIcon(newTheme);
  });

  function updateThemeIcon(theme) {
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', theme === 'dark' ? '#07090e' : '#f8fafc');
    }
    if (!themeToggleBtn) return;
    themeToggleBtn.innerHTML = theme === 'dark'
      ? '<i data-lucide="sun"></i>'
      : '<i data-lucide="moon"></i>';
    if (window.lucide) lucide.createIcons();
  }

  // ── 3. Unified Single-Row Navbar ──────────────────────────
  // Nav links are always accessible in a single horizontal row across all screen sizes.

  // ── 4. Mouse-Follow Spotlight, Subtle 3D Tilt & Cursor Aura ─
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;

  const cursorGlow = document.getElementById('cursor-glow');
  if (cursorGlow && hasFinePointer && !prefersReducedMotion) {
    let mouseX = 0, mouseY = 0, glowFrame = null;
    document.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorGlow.style.opacity = '1';
      if (!glowFrame) {
        glowFrame = requestAnimationFrame(() => {
          cursorGlow.style.left = `${mouseX}px`;
          cursorGlow.style.top = `${mouseY}px`;
          glowFrame = null;
        });
      }
    }, { passive: true });
    document.addEventListener('mouseleave', () => {
      cursorGlow.style.opacity = '0';
    });
  }

  if (hasFinePointer && !prefersReducedMotion) {
    document.querySelectorAll('.bento-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);

        const rotateY = ((x / rect.width) - 0.5) * 4;
        const rotateX = ((y / rect.height) - 0.5) * -4;
        card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // ── 5. Scroll Progress Bar, Back to Top & Active Nav ──────
  const progressBar = document.getElementById('scroll-progress');
  const backToTopBtn = document.getElementById('back-to-top');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const observedSections = document.querySelectorAll('section[id], header[id]');

  function setActiveNav(id) {
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
    });
  }

  if ('IntersectionObserver' in window && observedSections.length) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveNav(entry.target.id);
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    observedSections.forEach(section => navObserver.observe(section));
  }

  let cachedDocHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  window.addEventListener('resize', () => {
    cachedDocHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  }, { passive: true });

  let scrollTicking = false;
  window.addEventListener('scroll', () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      const scrollTop = window.scrollY;
      const ratio = Math.min(1, Math.max(0, scrollTop / cachedDocHeight));

      if (progressBar) {
        progressBar.style.transform = `scaleX(${ratio})`;
      }
      if (backToTopBtn) {
        backToTopBtn.classList.toggle('show', scrollTop > 450);
      }
      if (scrollTop + window.innerHeight >= document.documentElement.scrollHeight - 24) {
        setActiveNav('contact');
      }
      scrollTicking = false;
    });
  }, { passive: true });

  backToTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Smooth scroll for nav anchors
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ── 6. Typewriter Effect ──────────────────────────────────
  const typedEl = document.getElementById('typed-text');
  const phrases = [
    'microservices.',
    'Spring Boot APIs.',
    'Go services.',
    'distributed systems.',
    'event-driven queues.',
    'scalable backends.'
  ];
  let pIdx = 0, cIdx = 0, isDeleting = false;

  function typeLoop() {
    if (!typedEl) return;
    const currentPhrase = phrases[pIdx];

    if (isDeleting) {
      typedEl.textContent = currentPhrase.slice(0, --cIdx);
      if (cIdx === 0) {
        isDeleting = false;
        pIdx = (pIdx + 1) % phrases.length;
      }
      setTimeout(typeLoop, 50);
    } else {
      typedEl.textContent = currentPhrase.slice(0, ++cIdx);
      if (cIdx === currentPhrase.length) {
        isDeleting = true;
        setTimeout(typeLoop, 2000);
        return;
      }
      setTimeout(typeLoop, 80);
    }
  }
  setTimeout(typeLoop, 1000);

  // ── 7. 1-Click Copy with Toast ────────────────────────────
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-msg');
  let toastTimer = null;

  function showToast(text) {
    if (!toast) return;
    if (toastMsg) toastMsg.textContent = text;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2500);
  }

  document.querySelectorAll('.copy-pill-btn[data-copy]').forEach(btn => {
    btn.addEventListener('click', e => {
      const copyVal = btn.dataset.copy;
      if (!copyVal) return;
      e.preventDefault();
      e.stopPropagation();

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(copyVal).then(() => {
          showToast('Email copied to clipboard! ✨');
        }).catch(() => fallbackCopy(copyVal));
      } else {
        fallbackCopy(copyVal);
      }
    });
  });

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Email copied to clipboard! ✨');
    } catch (e) {
      showToast('Could not copy email');
    }
    document.body.removeChild(ta);
  }

  // ── 8. Project Architecture Deep-Dive Modal ───────────────
  const projectDatabase = {
    inspyred: {
      title: 'InspyreD — Security Orchestration Platform',
      subtitle: 'AI-Driven Automated Penetration Testing & Vulnerability Mapping',
      overview: 'InspyreD coordinates Large Language Models (LLMs) with host security binaries to execute autonomous, multi-phase vulnerability assessments with continuous feedback loops.',
      flow: ['User Goal', 'LLM Planner', 'Temporal Engine', 'MCP Tools', 'Postgres Graph'],
      arch: `[User Goal] ──> [LLM Planner] ──> [Temporal Workflow Engine]
                                      │
                  ┌───────────────────┴───────────────────┐
                  ▼                                       ▼
         [Worker: pentest-agent]                 [MCP Protocol: Host Tools]
                  │                                       │
                  ▼                                       ▼
        [Knowledge Graph: Postgres]             [Nmap / Sqlmap / Nuclei]`,
      challenges: [
        '<strong>Durable Workflow Orchestration:</strong> Leveraged Temporal.io to manage long-running multi-hour penetration testing pipelines with state recovery across worker restarts.',
        '<strong>Model Context Protocol (MCP):</strong> Standardized communication layer between LLM agents and operating system tools without arbitrary shell risks.',
        '<strong>Adaptive Knowledge Graph:</strong> Architected relational PostgreSQL models to track attack surface entities (ports, CVEs, endpoints) for autonomous reflection.'
      ],
      tech: ['Go', 'Gin', 'Temporal.io', 'PostgreSQL', 'NATS', 'OpenAI API', 'SvelteKit', 'Docker', 'OpenTelemetry']
    },
    lifeos: {
      title: 'LifeOS — All-in-One Productivity Platform',
      subtitle: 'Unified Personal Operating System with Calendar, Tasks, Finances & AI',
      overview: 'Full-stack productivity ecosystem bringing together calendar events, task boards, habit streaks, expense tracking, document vault, and an embedded AI assistant across web and mobile clients.',
      flow: ['React / Mobile', 'JWT Security Filter', 'Spring Boot API', 'PostgreSQL + AWS'],
      arch: `[React Web / React Native] ──> [Spring Security + JWT Filter]
                                            │
                                            ▼
                                  [Spring Boot REST Services]
                                            │
                                 ┌──────────┴──────────┐
                                 ▼                     ▼
                        [PostgreSQL DB]          [AWS / Firebase]`,
      challenges: [
        '<strong>Stateless JWT Security & RBAC:</strong> Configured custom Spring Security filter chains with refresh token rotation and granular endpoint authorization.',
        '<strong>Unified REST API Design:</strong> Built consistent API schemas consumed concurrently by React SPA web clients and React Native mobile apps.',
        '<strong>Database Indexing:</strong> Structured PostgreSQL schemas with JPA/Hibernate indexing for instant habit streak analytics and financial aggregates.'
      ],
      tech: ['Java', 'Spring Boot', 'Spring Security', 'JWT', 'PostgreSQL', 'React', 'React Native', 'AWS', 'Firebase']
    },
    vynexbank: {
      title: 'VynexBank — Banking Microservices',
      subtitle: 'High-Resilience Distributed Banking Architecture with Service Discovery',
      overview: 'Production-grade distributed banking management platform built on Spring Boot microservices, demonstrating API Gateway routing, Eureka service discovery, and containerized clustering.',
      flow: ['React UI', 'API Gateway', 'Eureka Registry', 'Core Microservices', 'PostgreSQL'],
      arch: `[React Banking Dashboard] ──> [Spring Cloud API Gateway]
                                           │
                     ┌─────────────────────┼─────────────────────┐
                     ▼                     ▼                     ▼
              [Auth Service]         [Account Svc]        [Transaction Svc]
                     │                     │                     │
                     └─────────────────────┴─────────────────────┘
                                           │
                               [Eureka Service Registry]
                                           │
                                 [PostgreSQL Clusters]`,
      challenges: [
        '<strong>Dynamic Discovery:</strong> Configured Netflix Eureka for automated heartbeat health checks, load-balancing, and zero-downtime service registration.',
        '<strong>Gateway Filtering:</strong> Built centralized Spring Cloud API Gateway filters for request rate limiting, correlation tracing, and header validation.',
        '<strong>Containerized Topology:</strong> Packaged all services with Docker Compose using health checks and container dependency chains.'
      ],
      tech: ['Java', 'Spring Boot', 'Spring Cloud', 'Netflix Eureka', 'API Gateway', 'PostgreSQL', 'React', 'Docker Compose']
    },
    vyp: {
      title: 'VYP — Verify Your Provider',
      subtitle: 'Enterprise Healthcare Credentialing & Verification Pipeline',
      overview: 'Enterprise data pipeline screening healthcare provider credentials from SFTP/MongoDB across diverse external REST verification endpoints, powered by an asynchronous RabbitMQ queue engine.',
      flow: ['SFTP / MongoDB', 'Validator Svc', 'RabbitMQ Bus', 'Verifier Workers', 'PDF / XML / CSV'],
      arch: `[SFTP / MongoDB Records] ──> [Validator Service] ──> [RabbitMQ Event Bus]
                                                               │
                                                               ▼
                                                [Task-Generator-Verifier]
                                                 (REST / DB / Scrapers)
                                                               │
                                                               ▼
                                                [Verification Reports]
                                                  (PDF / XML / CSV)`,
      challenges: [
        '<strong>Asynchronous Event Pipeline:</strong> Decoupled high-volume screening batches with RabbitMQ message queues to handle rate-limited third-party endpoints.',
        '<strong>Distributed Execution Locking:</strong> Employed ShedLock across clustered microservice instances to prevent duplicate batch task runs.',
        '<strong>Database Versioning:</strong> Maintained production schema evolutions and rollback scripts cleanly with Liquibase changelogs.'
      ],
      tech: ['Java', 'Spring Boot 2.7', 'RabbitMQ', 'PostgreSQL', 'MongoDB', 'Liquibase', 'ShedLock', 'Docker', 'Jenkins', 'Gradle']
    }
  };

  const modalBackdrop = document.getElementById('project-modal');
  const modalContent = document.getElementById('modal-content');
  const modalClose = document.getElementById('modal-close');

  function openModal(key) {
    const data = projectDatabase[key];
    if (!data || !modalContent || !modalBackdrop) return;

    const techPills = data.tech.map(t => `<span class="tech-pill">${t}</span>`).join('');
    const challengeItems = data.challenges.map(c => `<li>${c}</li>`).join('');
    const flowNodes = (data.flow || []).map((node, idx, arr) => {
      const delay = `${idx * 0.08}s`;
      const connector = idx < arr.length - 1 ? '<span class="arch-connector" aria-hidden="true"></span>' : '';
      return `<span class="arch-node" style="animation-delay:${delay}">${node}</span>${connector}`;
    }).join('');

    modalContent.innerHTML = `
      <div style="margin-bottom: 20px;">
        <span class="project-badge badge-pro" style="margin-bottom:8px;display:inline-block;">Architecture Deep-Dive</span>
        <h2 style="font-size:1.6rem;font-weight:800;letter-spacing:-0.5px;margin-bottom:4px;">${data.title}</h2>
        <p class="modal-subtitle">${data.subtitle}</p>
      </div>

      <div style="font-size:0.92rem;color:var(--text-muted);line-height:1.75;margin-bottom:18px;">
        ${data.overview}
      </div>

      <h4 class="modal-section-heading">
        <i data-lucide="git-branch" class="modal-icon-primary" style="width:16px;height:16px;"></i>
        <span>System Topology Flow</span>
      </h4>
      <div class="arch-pipeline">${flowNodes}</div>
      <pre class="arch-box">${data.arch}</pre>

      <h4 class="modal-section-heading" style="margin-top:20px;">
        <i data-lucide="zap" class="modal-icon-amber" style="width:16px;height:16px;"></i>
        <span>Engineering Challenges &amp; Solutions</span>
      </h4>
      <ul class="timeline-points" style="padding-left:18px;margin-bottom:20px;">
        ${challengeItems}
      </ul>

      <h4 class="modal-section-heading">
        <i data-lucide="layers" class="modal-icon-accent" style="width:16px;height:16px;"></i>
        <span>Tech Stack</span>
      </h4>
      <div class="skill-tag-cloud" style="margin-top:8px;">
        ${techPills}
      </div>
    `;

    if (window.lucide) lucide.createIcons();
    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.btn-architecture').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      const key = btn.dataset.project;
      if (key) openModal(key);
    });
  });

  modalClose?.addEventListener('click', closeModal);

  modalBackdrop?.addEventListener('click', e => {
    if (e.target === modalBackdrop) closeModal();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modalBackdrop?.classList.contains('open')) {
      closeModal();
    }
  });

  // ── 9. Animated Metric Counters ───────────────────────────
  const counterEls = document.querySelectorAll('.stat-val[data-count]');
  if (counterEls.length && 'IntersectionObserver' in window) {
    const countObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count || '0', 10);
        const suffix = el.dataset.suffix || '';
        observer.unobserve(el);

        if (prefersReducedMotion || target <= 0) {
          el.textContent = `${target}${suffix}`;
          return;
        }

        const duration = 900;
        const start = performance.now();
        function step(now) {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = `${Math.round(target * eased)}${suffix}`;
          if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.4 });

    counterEls.forEach(el => countObserver.observe(el));
  }

  // ── 10. Interactive Mini Backend Terminal ─────────────────
  const terminalOutput = document.getElementById('mini-terminal-output');
  const terminalTabs = document.querySelectorAll('.t-tab[data-cmd]');
  const terminalSnippets = {
    whoami: `$ whoami --verbose\nname: "Tapan Bindhani"\nrole: "Backend Software Engineer"\nbase: "Bengaluru, IN"\nfocus: ["Java/Spring", "Go", "Distributed Systems"]`,
    stack: `$ ./stack --core\nlangs:   Java 21, Go, SQL\nruntime: Spring Boot, Temporal.io\nqueues:  RabbitMQ, NATS, Redis\ninfra:   Docker, PostgreSQL, AWS`,
    status: `$ curl -s /api/health\nHTTP/2 200 OK\nstatus:  "AVAILABLE_FOR_ROLES"\nlatency: 12ms | uptime: 99.98%\nrelocate: true`
  };
  let terminalTimer = null;

  function formatTerminalHtml(raw) {
    const escaped = raw
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return escaped
      .split('\n')
      .map(line => {
        if (line.startsWith('$ ')) {
          return `<span class="t-prompt">${line}</span>`;
        }
        if (line.startsWith('HTTP/2 200 OK')) {
          return `<span class="t-ok">${line}</span>`;
        }
        const colonIdx = line.indexOf(':');
        if (colonIdx > 0) {
          const key = line.slice(0, colonIdx + 1);
          const val = line.slice(colonIdx + 1);
          return `<span class="t-key">${key}</span><span class="t-val">${val}</span>`;
        }
        return line;
      })
      .join('\n') + '<span class="t-cursor" aria-hidden="true"></span>';
  }

  function renderTerminalCommand(cmd) {
    if (!terminalOutput) return;
    const text = terminalSnippets[cmd] || terminalSnippets.whoami;
    clearInterval(terminalTimer);

    if (prefersReducedMotion) {
      terminalOutput.innerHTML = formatTerminalHtml(text);
      return;
    }

    let idx = 0;
    terminalOutput.textContent = '';
    terminalTimer = setInterval(() => {
      idx += 3;
      const slice = text.slice(0, idx);
      if (idx >= text.length) {
        clearInterval(terminalTimer);
        terminalOutput.innerHTML = formatTerminalHtml(text);
      } else {
        terminalOutput.textContent = slice;
      }
    }, 16);
  }

  if (terminalOutput) {
    renderTerminalCommand('whoami');
    terminalTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        terminalTabs.forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        renderTerminalCommand(tab.dataset.cmd);
      });
    });
  }

  // ── 11. GSAP Smooth Stagger Animations ────────────────────
  if (window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
    gsap.registerPlugin(ScrollTrigger);

    // Hero entrance
    gsap.from('.hero-headline, .hero-tagline, .hero-type-wrap, .hero-bio, .hero-actions, .hero-social-row', {
      opacity: 0,
      y: 30,
      stagger: 0.09,
      duration: 0.85,
      ease: 'power3.out',
      clearProps: 'all'
    });

    gsap.from('.hero-avatar-wrap', {
      opacity: 0,
      scale: 0.9,
      duration: 1.0,
      ease: 'power3.out',
      delay: 0.15,
      clearProps: 'all'
    });

    // Keep below-the-fold sections immediately visible on mobile/touch so fast flick-scrolling never shows blank cards
    const isDesktopPointer = window.innerWidth >= 960 && hasFinePointer;
    if (isDesktopPointer) {
      document.querySelectorAll('.section-header').forEach(header => {
        gsap.from(header, {
          scrollTrigger: {
            trigger: header,
            start: 'top 94%',
            toggleActions: 'play none none none'
          },
          opacity: 0,
          y: 20,
          duration: 0.55,
          ease: 'power2.out',
          clearProps: 'all'
        });
      });

      document.querySelectorAll('.about-bento-grid, .skills-grid, .projects-grid, .contact-grid').forEach(grid => {
        gsap.from(grid.querySelectorAll('.bento-card'), {
          scrollTrigger: {
            trigger: grid,
            start: 'top 94%',
            toggleActions: 'play none none none'
          },
          opacity: 0,
          y: 22,
          stagger: 0.06,
          duration: 0.55,
          ease: 'power2.out',
          clearProps: 'all'
        });
      });

      gsap.from('.timeline-card', {
        scrollTrigger: {
          trigger: '.timeline-wrap',
          start: 'top 94%',
          toggleActions: 'play none none none'
        },
        opacity: 0,
        x: -24,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'all'
      });
    }
  }

});
