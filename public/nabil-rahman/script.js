/**
 * Nabil Rahman Portfolio — Lightweight Production Interactions
 */
const SITE_URL = "https://safelinknow.xyz/nabil-rahman";
const FORMSPREE_ENDPOINT = "https://formspree.io/f/YOUR_FORMSPREE_ID";
const CONTACT_EMAIL = "nabil780295@gmail.com";

(function initPortfolio() {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Sticky Header, Scroll Progress Bar, Active Nav & Back-to-Top */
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

    if (scrollProgress) scrollProgress.style.transform = `scaleX(${progress})`;
    if (header) header.classList.toggle("scrolled", scrollY > 16);
    if (backToTopBtn) backToTopBtn.classList.toggle("is-visible", scrollY > 360);
    if (progressCircle) {
      progressCircle.style.strokeDashoffset = String(ringCircumference * (1 - progress));
    }

    let currentId = "home";
    const offset = scrollY + 140;
    for (const sec of sections) {
      if (sec.offsetTop <= offset) currentId = sec.id;
    }
    for (const link of navLinks) {
      link.classList.toggle("active", link.dataset.section === currentId);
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
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /* 2. Mobile Navigation Drawer */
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
      setDrawerOpen(menuToggle.getAttribute("aria-expanded") !== "true");
    });
    for (const link of mobileLinks) {
      link.addEventListener("click", () => setDrawerOpen(false));
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setDrawerOpen(false);
    });
  }

  /* 3. Calm Scroll Reveal & Stat Counters */
  const revealNodes = Array.from(document.querySelectorAll(".reveal-up, .reveal-slide, .reveal-scale"));
  const counterNodes = Array.from(document.querySelectorAll(".counter[data-target]"));

  function animateCounter(el) {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || "";
    if (prefersReducedMotion || !target) {
      el.textContent = `${target}${suffix}`;
      return;
    }
    const duration = 700;
    const startTime = performance.now();
    function step(now) {
      const elapsed = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      el.textContent = `${Math.round(eased * target)}${suffix}`;
      if (elapsed < 1) window.requestAnimationFrame(step);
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
      { threshold: 0.03, rootMargin: "0px 0px -8px 0px" }
    );
    for (const node of revealNodes) revealObserver.observe(node);

    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.35 }
    );
    for (const counter of counterNodes) counterObserver.observe(counter);
  } else {
    for (const node of revealNodes) node.classList.add("is-visible");
  }

  /* 4. FAQ Accordion */
  const faqTriggers = Array.from(document.querySelectorAll(".faq-trigger"));
  for (const trigger of faqTriggers) {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;

      for (const other of faqTriggers) {
        if (other !== trigger) {
          other.setAttribute("aria-expanded", "false");
          const otherPanel = document.getElementById(other.getAttribute("aria-controls") || "");
          if (otherPanel) otherPanel.classList.remove("open");
        }
      }
      trigger.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.classList.toggle("open", !expanded);
    });
  }

  /* 5. Contact Form (Formspree with Mailto Fallback) */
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
          headers: { Accept: "application/json", "Content-Type": "application/json" },
          body: JSON.stringify({ name: nameVal, email: emailVal, message: messageVal, source: SITE_URL }),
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

  /* 6. Team Member Profile Modal */
  const teamModal = document.getElementById("team-modal");
  const modalPhoto = document.getElementById("team-modal-photo");
  const modalRole = document.getElementById("team-modal-role");
  const modalName = document.getElementById("team-modal-name");
  const modalLocation = document.getElementById("team-modal-location");
  const modalBio = document.getElementById("team-modal-bio");
  const modalSkills = document.getElementById("team-modal-skills");

  function closeTeamModal() {
    if (!teamModal) return;
    teamModal.classList.remove("is-open");
    teamModal.setAttribute("aria-hidden", "true");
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
        teamModal.classList.add("is-open");
        teamModal.setAttribute("aria-hidden", "false");
      });
    }

    for (const el of Array.from(teamModal.querySelectorAll("[data-close-modal]"))) {
      el.addEventListener("click", closeTeamModal);
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && teamModal.classList.contains("is-open")) closeTeamModal();
    });
  }
})();
