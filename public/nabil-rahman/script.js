/**
 * ============================================================================
 * Nabil Rahman Portfolio — Vanilla JavaScript Interactions
 * ============================================================================
 */

/* REPLACE: Update this URL constant if your published URL changes */
const SITE_URL = "https://safelinknow.xyz/nabil-rahman/";

/* REPLACE: Replace YOUR_FORMSPREE_ID with your real Formspree form endpoint */
const FORMSPREE_ENDPOINT = "https://formspree.io/f/YOUR_FORMSPREE_ID";

const CONTACT_EMAIL = "nabil780295@gmail.com";

(function initPortfolio() {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;

  /* --------------------------------------------------------------------------
     1. Page Intro Loader (< 1.5s)
     -------------------------------------------------------------------------- */
  const loader = document.getElementById("page-loader");
  if (loader) {
    if (prefersReducedMotion) {
      loader.classList.add("is-done");
    } else {
      window.setTimeout(() => {
        loader.classList.add("is-done");
      }, window.innerWidth < 768 ? 450 : 900);
    }
  }

  /* --------------------------------------------------------------------------
     2. Sticky Header, Scroll Progress Bar, Active Nav & Back-to-Top Ring
     -------------------------------------------------------------------------- */
  const header = document.getElementById("site-header");
  const scrollProgress = document.getElementById("scroll-progress");
  const backToTopBtn = document.getElementById("back-to-top");
  const progressCircle = document.getElementById("progress-ring-circle");
  const navLinks = Array.from(document.querySelectorAll(".nav-link[data-section]"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const ringCircumference = 2 * Math.PI * 20;

  let scrollTicking = false;

  function updateScrollUI() {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;

    if (scrollProgress) {
      scrollProgress.style.transform = `scaleX(${progress})`;
    }

    if (header) {
      header.classList.toggle("scrolled", scrollY > 24);
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle("is-visible", scrollY > 360);
    }

    if (progressCircle) {
      progressCircle.style.strokeDashoffset = String(ringCircumference * (1 - progress));
    }

    // Active section highlight
    let currentId = "home";
    const offset = scrollY + 140;
    for (const sec of sections) {
      if (sec.offsetTop <= offset) {
        currentId = sec.id;
      }
    }

    for (const link of navLinks) {
      const isActive = link.dataset.section === currentId;
      link.classList.toggle("active", isActive);
    }
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateScrollUI);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateScrollUI();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  }

  /* --------------------------------------------------------------------------
     3. Mobile Hamburger Drawer
     -------------------------------------------------------------------------- */
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const mobileLinks = Array.from(document.querySelectorAll(".mobile-link"));

  function setDrawerOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    mobileDrawer.classList.toggle("is-open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!isOpen);
    });

    for (const link of mobileLinks) {
      link.addEventListener("click", () => setDrawerOpen(false));
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    });
  }

  /* --------------------------------------------------------------------------
     4. Typing Effect in Hero (Separate from Static H1)
     -------------------------------------------------------------------------- */
  const typingTarget = document.getElementById("typing-text");
  const phrases = [
    "Web App Developer",
    "Android & iOS Developer",
    "Problem Solver",
    "Nabil Rahman",
  ];

  if (typingTarget && !prefersReducedMotion) {
    let phraseIndex = 0;
    let charIndex = phrases[0].length;
    let isDeleting = true;

    function tickTyping() {
      const currentPhrase = phrases[phraseIndex];

      if (isDeleting) {
        charIndex -= 1;
        typingTarget.textContent = currentPhrase.slice(0, charIndex);
        if (charIndex <= 0) {
          isDeleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          window.setTimeout(tickTyping, 320);
          return;
        }
        window.setTimeout(tickTyping, 42);
      } else {
        charIndex += 1;
        typingTarget.textContent = currentPhrase.slice(0, charIndex);
        if (charIndex >= currentPhrase.length) {
          isDeleting = true;
          window.setTimeout(tickTyping, 1750);
          return;
        }
        window.setTimeout(tickTyping, 72);
      }
    }

    window.setTimeout(tickTyping, 1600);
  }

  /* --------------------------------------------------------------------------
     5. Desktop Soft Cursor Glow
     -------------------------------------------------------------------------- */
  const cursorGlow = document.getElementById("cursor-glow");
  if (cursorGlow && !isTouchDevice && !prefersReducedMotion) {
    let mouseX = 0;
    let mouseY = 0;
    let glowRaf = false;

    document.addEventListener(
      "pointermove",
      (event) => {
        if (event.pointerType !== "mouse") return;
        mouseX = event.clientX;
        mouseY = event.clientY;
        cursorGlow.classList.add("is-active");
        if (!glowRaf) {
          glowRaf = true;
          window.requestAnimationFrame(() => {
            cursorGlow.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
            glowRaf = false;
          });
        }
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", () => {
      cursorGlow.classList.remove("is-active");
    });
  }

  /* --------------------------------------------------------------------------
     6. Hero Particle / Star Field Canvas with Gentle Mouse Reaction
     -------------------------------------------------------------------------- */
  const canvas = document.getElementById("hero-particles");
  const heroSection = document.getElementById("home");

  if (canvas && heroSection && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    if (ctx) {
      let width = 0;
      let height = 0;
      let particles = [];
      const pointer = { x: 0, y: 0, active: false };
      let animId = 0;

      function createParticles() {
        const count = window.innerWidth < 768 ? 28 : 52;
        particles = [];
        for (let i = 0; i < count; i += 1) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.28,
            vy: (Math.random() - 0.5) * 0.28,
            r: Math.random() * 1.6 + 0.7,
            alpha: Math.random() * 0.45 + 0.2,
          });
        }
      }

      function resizeCanvas() {
        const rect = heroSection.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = rect.width;
        height = rect.height;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        createParticles();
      }

      resizeCanvas();
      window.addEventListener("resize", resizeCanvas);

      if (!isTouchDevice) {
        heroSection.addEventListener(
          "pointermove",
          (event) => {
            const rect = heroSection.getBoundingClientRect();
            pointer.x = event.clientX - rect.left;
            pointer.y = event.clientY - rect.top;
            pointer.active = true;
          },
          { passive: true }
        );
        heroSection.addEventListener("mouseleave", () => {
          pointer.active = false;
        });
      }

      function renderParticles() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;

          if (pointer.active) {
            const dx = pointer.x - p.x;
            const dy = pointer.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 140 && dist > 1) {
              p.x -= (dx / dist) * 0.35;
              p.y -= (dy / dist) * 0.35;
            }
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(147, 197, 253, ${p.alpha})`;
          ctx.fill();
        }

        animId = window.requestAnimationFrame(renderParticles);
      }

      const heroObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              if (!animId) animId = window.requestAnimationFrame(renderParticles);
            } else if (animId) {
              window.cancelAnimationFrame(animId);
              animId = 0;
            }
          }
        },
        { threshold: 0.05 }
      );
      heroObserver.observe(heroSection);
    }
  }

  /* --------------------------------------------------------------------------
     7. Scroll-Triggered Reveal Animations & Animated Stat Counters
     -------------------------------------------------------------------------- */
  const revealNodes = Array.from(
    document.querySelectorAll(".reveal-up, .reveal-slide, .reveal-scale")
  );
  const counterNodes = Array.from(document.querySelectorAll(".counter[data-target]"));

  function animateCounter(el) {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || "";
    if (prefersReducedMotion || !target) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 1100;
    const startTime = performance.now();

    function step(now) {
      const elapsed = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const current = Math.round(eased * target);
      el.textContent = `${current}${suffix}`;
      if (elapsed < 1) {
        window.requestAnimationFrame(step);
      }
    }

    window.requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.04, rootMargin: "0px 0px -10px 0px" }
    );

    for (const node of revealNodes) {
      revealObserver.observe(node);
    }

    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.45 }
    );

    for (const counter of counterNodes) {
      counterObserver.observe(counter);
    }
  } else {
    for (const node of revealNodes) {
      node.classList.add("is-visible");
    }
  }

  /* --------------------------------------------------------------------------
     8. Project Cards 3D Tilt & Magnetic Buttons (Desktop Only)
     -------------------------------------------------------------------------- */
  if (!isTouchDevice && !prefersReducedMotion) {
    const tiltCards = Array.from(document.querySelectorAll(".tilt-card"));
    for (const card of tiltCards) {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        const rotateX = (-y * 7).toFixed(2);
        const rotateY = (x * 7).toFixed(2);
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      });

      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    }

    const magneticBtns = Array.from(document.querySelectorAll(".magnetic"));
    for (const btn of magneticBtns) {
      btn.addEventListener("pointermove", (event) => {
        const rect = btn.getBoundingClientRect();
        const dx = (event.clientX - (rect.left + rect.width / 2)) * 0.18;
        const dy = (event.clientY - (rect.top + rect.height / 2)) * 0.18;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });

      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    }
  }

  /* --------------------------------------------------------------------------
     9. FAQ Accordion
     -------------------------------------------------------------------------- */
  const faqTriggers = Array.from(document.querySelectorAll(".faq-trigger"));
  for (const trigger of faqTriggers) {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;

      // Close other items for a clean single-open accordion
      for (const other of faqTriggers) {
        if (other !== trigger) {
          other.setAttribute("aria-expanded", "false");
          const otherPanelId = other.getAttribute("aria-controls");
          const otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
          if (otherPanel) otherPanel.classList.remove("open");
        }
      }

      trigger.setAttribute("aria-expanded", String(!expanded));
      if (panel) {
        panel.classList.toggle("open", !expanded);
      }
    });
  }

  /* --------------------------------------------------------------------------
     10. Contact Form (Formspree with Mailto Fallback)
     -------------------------------------------------------------------------- */
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const submitBtn = document.getElementById("submit-btn");

  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const nameVal = (document.getElementById("contact-name")?.value || "").trim();
      const emailVal = (document.getElementById("contact-email")?.value || "").trim();
      const messageVal = (document.getElementById("contact-message")?.value || "").trim();

      if (!nameVal || !emailVal || !messageVal) {
        formStatus.textContent = "Please fill in your name, email, and message.";
        formStatus.className = "form-status is-error";
        return;
      }

      // If user hasn't replaced Formspree ID yet, trigger mailto fallback seamlessly
      if (FORMSPREE_ENDPOINT.includes("YOUR_FORMSPREE_ID")) {
        const subject = encodeURIComponent(`Portfolio Inquiry from ${nameVal}`);
        const body = encodeURIComponent(`Name: ${nameVal}\nEmail: ${emailVal}\nSource: ${SITE_URL}\n\n${messageVal}`);
        formStatus.textContent = "Opening your email client to send the message...";
        formStatus.className = "form-status is-success";
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
        return;
      }

      if (submitBtn) submitBtn.setAttribute("disabled", "true");
      formStatus.textContent = "Sending your message...";
      formStatus.className = "form-status";

      try {
        const response = await fetch(FORMSPREE_ENDPOINT, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: nameVal,
            email: emailVal,
            message: messageVal,
            source: SITE_URL,
          }),
        });

        if (response.ok) {
          contactForm.reset();
          formStatus.textContent = "Thank you! Your message has been sent to Nabil Rahman.";
          formStatus.className = "form-status is-success";
        } else {
          throw new Error("Submission failed");
        }
      } catch (_err) {
        formStatus.textContent = "Could not submit via form right now. Please use the direct email link.";
        formStatus.className = "form-status is-error";
      } finally {
        if (submitBtn) submitBtn.removeAttribute("disabled");
      }
    });
  }
  /* --------------------------------------------------------------------------
     11. Core Team News-Headline Ticker (Hold to Pause + Tap to Open Modal)
     -------------------------------------------------------------------------- */
  const tickerWrapper = document.getElementById("team-ticker-wrapper");
  const teamModal = document.getElementById("team-modal");
  const modalPhoto = document.getElementById("team-modal-photo");
  const modalRole = document.getElementById("team-modal-role");
  const modalName = document.getElementById("team-modal-name");
  const modalLocation = document.getElementById("team-modal-location");
  const modalBio = document.getElementById("team-modal-bio");
  const modalSkills = document.getElementById("team-modal-skills");

  if (tickerWrapper) {
    tickerWrapper.addEventListener("pointerdown", () => {
      tickerWrapper.classList.add("is-paused");
    });
    const resumeTicker = () => {
      if (!teamModal || !teamModal.classList.contains("is-open")) {
        tickerWrapper.classList.remove("is-paused");
      }
    };
    window.addEventListener("pointerup", resumeTicker);
    window.addEventListener("pointercancel", resumeTicker);
  }

  function closeTeamModal() {
    if (!teamModal) return;
    teamModal.classList.remove("is-open");
    teamModal.setAttribute("aria-hidden", "true");
    if (tickerWrapper) tickerWrapper.classList.remove("is-paused");
  }

  if (teamModal) {
    const memberCards = Array.from(document.querySelectorAll(".team-ticker-card"));
    for (const card of memberCards) {
      card.addEventListener("click", () => {
        if (modalPhoto) {
          modalPhoto.src = card.dataset.memberPhoto || "";
          modalPhoto.alt = card.dataset.memberName || "";
        }
        if (modalRole) modalRole.textContent = card.dataset.memberRole || "";
        if (modalName) modalName.textContent = card.dataset.memberName || "";
        if (modalLocation) modalLocation.textContent = card.dataset.memberLocation || "";
        if (modalBio) modalBio.textContent = card.dataset.memberBio || "";
        if (modalSkills) {
          modalSkills.innerHTML = "";
          const skills = (card.dataset.memberSkills || "").split(",").filter(Boolean);
          for (const sk of skills) {
            const span = document.createElement("span");
            span.className = "team-tag";
            span.textContent = sk.trim();
            modalSkills.appendChild(span);
          }
        }
        if (tickerWrapper) tickerWrapper.classList.add("is-paused");
        teamModal.classList.add("is-open");
        teamModal.setAttribute("aria-hidden", "false");
      });
    }

    const closers = Array.from(teamModal.querySelectorAll("[data-close-modal]"));
    for (const el of closers) {
      el.addEventListener("click", closeTeamModal);
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && teamModal.classList.contains("is-open")) {
        closeTeamModal();
      }
    });
  }
})();
