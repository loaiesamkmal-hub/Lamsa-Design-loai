// ===========================
// Page enter transition
// ===========================
document.documentElement.classList.add("js");
document.body.classList.add("page-enter");

// ===========================
// Mobile menu toggle
// ===========================
const menuBtn = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
        navLinks.classList.toggle("active");
    });
    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => navLinks.classList.remove("active"));
    });
}

// ===========================
// Mark active nav link based on current page
// ===========================
(function setActiveNav() {
    const current = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav-links a").forEach(link => {
        const href = link.getAttribute("href");
        if (href === current || (current === "" && href === "index.html")) {
            link.classList.add("active");
        }
    });
})();

// ===========================
// Nav shrink on scroll
// ===========================
const navBar = document.querySelector(".nav");
if (navBar) {
    const onScrollNav = () => {
        navBar.classList.toggle("scrolled", window.scrollY > 40);
    };
    onScrollNav();
    window.addEventListener("scroll", onScrollNav, { passive: true });
}

// ===========================
// Back to top button
// ===========================
const backToTop = document.createElement("button");
backToTop.className = "back-to-top";
backToTop.setAttribute("aria-label", "الرجوع لأعلى الصفحة");
backToTop.innerHTML = '<i class="fas fa-arrow-up"></i>';
document.body.appendChild(backToTop);
window.addEventListener("scroll", () => {
    backToTop.classList.toggle("show", window.scrollY > 500);
}, { passive: true });
backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

// ===========================
// Auto-stagger reveal groups (before observing)
// ===========================
document.querySelectorAll("[data-reveal-group]").forEach(group => {
    Array.from(group.children).forEach((child, i) => {
        if (!child.classList.contains("reveal") && !child.classList.contains("reveal-scale")) {
            child.classList.add("reveal");
        }
        child.style.setProperty("--reveal-delay", `${Math.min(i * 0.08, 0.4)}s`);
    });
});

// ===========================
// Scroll reveal (IntersectionObserver)
// ===========================
const revealTargets = document.querySelectorAll(".reveal, .reveal-scale, .ink-divider");
if (revealTargets.length) {
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });

    revealTargets.forEach(el => revealObserver.observe(el));
}

// ===========================
// Animated counters (stats)
// ===========================
const counters = document.querySelectorAll(".stat-number[data-count]");
if (counters.length) {
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = parseInt(el.dataset.count, 10) || 0;
            const suffix = el.dataset.suffix || "";
            const duration = 1400;
            const start = performance.now();
            const step = (now) => {
                const progress = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                el.textContent = Math.round(eased * target) + suffix;
                if (progress < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
            counterObserver.unobserve(el);
        });
    }, { threshold: 0.5 });
    counters.forEach(el => counterObserver.observe(el));
}

// ===========================
// Hero blob light parallax
// ===========================
const heroSection = document.querySelector(".hero");
const blobs = document.querySelectorAll(".hero-blob");
if (heroSection && blobs.length) {
    heroSection.addEventListener("mousemove", (e) => {
        const rect = heroSection.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        blobs.forEach((blob, i) => {
            const strength = (i + 1) * 14;
            blob.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
        });
    });
    window.addEventListener("scroll", () => {
        const offset = window.scrollY * 0.15;
        blobs.forEach((blob, i) => {
            blob.style.marginTop = `${offset * (i + 1) * 0.3}px`;
        });
    }, { passive: true });
}

// ===========================
// Works page: filter tabs
// ===========================
const filterTabs = document.querySelectorAll(".filter-tab");
const filterableCards = document.querySelectorAll(".project-card[data-category]");
if (filterTabs.length && filterableCards.length) {
    filterTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            filterTabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            const category = tab.dataset.filter;
            filterableCards.forEach(card => {
                const match = category === "all" || card.dataset.category === category;
                card.classList.toggle("filtered-out", !match);

                // Cards revealed by the scroll observer keep their visible state.
                // When switching categories, make matching cards visible immediately.
                if (match) {
                    card.classList.add("is-visible");
                }
            });

            // Keep the selected category visually at the start of the works list.
            // This avoids making the user manually scroll to see the filtered results.
            const worksGrid = document.querySelector(".project-grid");
            if (worksGrid) {
                const y = worksGrid.getBoundingClientRect().top + window.scrollY - 120;
                window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
            }
        });
    });
}

// ===========================
// Contact form -> WhatsApp with a ready-made message
// The visitor is redirected directly to WhatsApp.
// ===========================
const contactForm = document.getElementById("contactForm");
if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const submitButton = contactForm.querySelector(".btn-submit");
        const services = [];

        document.querySelectorAll('input[name="platform"]:checked').forEach(item => {
            const label = item.nextElementSibling;
            services.push(label ? label.textContent.trim() : item.value);
        });

        const projectSize =
            document.querySelector('input[name="content-type"]:checked')?.nextElementSibling?.textContent.trim() ||
            "غير محدد";

        const name = document.getElementById("name")?.value.trim() || "غير مذكور";
        const email = document.getElementById("email")?.value.trim() || "غير مذكور";
        const brand = document.getElementById("brand")?.value.trim() || "غير مذكور";
        const projectMessage = document.getElementById("message")?.value.trim() || "لا توجد تفاصيل إضافية";

        const selectedPackage = new URLSearchParams(window.location.search).get("package");

        const message =
`السلام عليكم 👋

عايز أطلب خدمة من لمسة تصميم، ودي تفاصيل الطلب:

👤 الاسم: ${name}
📧 الإيميل: ${email}
🏷️ اسم البراند: ${brand}

🎨 نوع الخدمة:
${services.length ? services.map(service => `• ${service}`).join("\n") : "• غير محدد"}

📦 حجم المشروع: ${projectSize}
${selectedPackage ? `⭐ الباقة المختارة: ${selectedPackage}\n` : ""}

📝 تفاصيل المشروع:
${projectMessage}

مستني تواصلكم معايا، شكراً 🌹`;

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = "جاري فتح واتساب...";
        }

        // Direct WhatsApp link — no PHP/server required.
        const whatsappUrl = `https://wa.me/201016659333?text=${encodeURIComponent(message)}`;
        window.location.href = whatsappUrl;
    });
}

// ===========================
// Package buttons -> WhatsApp
// ===========================
document.querySelectorAll(".package-btn").forEach(button => {
    button.addEventListener("click", function () {
        const packageName = this.dataset.package;
        const message =
`السلام عليكم،

أرغب في الاشتراك في:

⭐ ${packageName}

وأرغب في معرفة خطوات البدء.

شكراً لكم 🌹`;

        window.open(
            `https://wa.me/201016659333?text=${encodeURIComponent(message)}`,
            "_blank"
        );
    });
});

// ===========================
// Project modal
// ===========================
const modal = document.getElementById("projectModal");
if (modal) {
    const modalImg = document.getElementById("modalImage");
    const modalTitle = document.getElementById("modalTitle");
    const modalDescription = document.getElementById("modalDescription");

    document.querySelectorAll(".project-card").forEach(card => {
        card.addEventListener("click", () => {
            modalImg.src = card.querySelector("img").src;
            modalTitle.textContent = card.querySelector(".project-label").textContent;
            modalDescription.textContent = card.querySelector(".project-description").textContent;
            modal.classList.add("active");
        });
    });

    const closeBtn = document.querySelector(".close-modal");
    if (closeBtn) {
        closeBtn.onclick = () => modal.classList.remove("active");
    }
    modal.onclick = (e) => {
        if (e.target === modal) modal.classList.remove("active");
    };
}

// ===========================
// Home page: collapsible featured grid (legacy support, optional)
// ===========================
const toggleBtn = document.getElementById("toggleProjects");
const projectGrid = document.querySelector(".project-grid");
if (toggleBtn && projectGrid) {
    toggleBtn.addEventListener("click", () => {
        projectGrid.classList.toggle("hide-projects");
        toggleBtn.innerHTML = projectGrid.classList.contains("hide-projects")
            ? '<i class="fas fa-chevron-down"></i>'
            : '<i class="fas fa-chevron-up"></i>';
    });
}

/* =========================================================
   LAMSA DESIGN — SAFE MOTION INTERACTIONS
========================================================= */
(function(){
  const body=document.body;
  if(!body) return;

  /* animated ribbon injected without touching existing page markup */
  const hero=document.querySelector('.hero');
  if(hero && !document.querySelector('.lamsa-motion-ribbon')){
    const ribbon=document.createElement('div');
    ribbon.className='lamsa-motion-ribbon';
    ribbon.innerHTML='<span>CREATE WITH INTENT <b>✦</b> BUILD A PRESENCE <b>✦</b> LEAVE A MARK <b>✦</b> LAMSA DESIGN <b>✦</b></span><span aria-hidden="true">CREATE WITH INTENT <b>✦</b> BUILD A PRESENCE <b>✦</b> LEAVE A MARK <b>✦</b> LAMSA DESIGN <b>✦</b></span>';
    hero.insertAdjacentElement('afterend',ribbon);
  }

  /* Work index + subtle mouse image motion */
  const workCards=[...document.querySelectorAll('body:has(.page-hero-title) .project-grid .project-card')];
  workCards.forEach((card,index)=>{
    card.setAttribute('data-index',String(index+1).padStart(2,'0'));
    const img=card.querySelector('.project-thumbnail');
    card.addEventListener('pointermove',e=>{
      if(window.matchMedia('(pointer:fine)').matches && img){
        const r=card.getBoundingClientRect();
        const dx=(e.clientX-r.left)/r.width-.5;
        const dy=(e.clientY-r.top)/r.height-.5;
        img.style.transform=`translate(${dx*8}px,${dy*8}px) rotate(${dx*-3}deg) scale(1)`;
      }
    });
    card.addEventListener('pointerleave',()=>{ if(img) img.style.transform=''; });
  });

  /* Contact form progress */
  const form=document.querySelector('#contactForm');
  if(form){
    let bar=form.querySelector('.form-progress span');
    if(!bar){
      const wrap=document.createElement('div');
      wrap.className='form-progress';
      bar=document.createElement('span');
      wrap.appendChild(bar);
      form.prepend(wrap);
    }
    const fields=[...form.querySelectorAll('input,textarea,select')];
    const update=()=>{
      const relevant=fields.filter(f=>f.type!=='hidden');
      const filled=relevant.filter(f=>{
        if(f.type==='checkbox' || f.type==='radio') return relevant.some(x=>x.name===f.name && x.checked);
        return String(f.value||'').trim().length>0;
      }).length;
      const pct=Math.max(8,Math.round((filled/Math.max(relevant.length,1))*100));
      bar.style.width=pct+'%';
    };
    fields.forEach(f=>['input','change','blur'].forEach(ev=>f.addEventListener(ev,update)));
    update();
  }
})();
