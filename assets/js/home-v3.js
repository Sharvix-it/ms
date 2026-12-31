(() => {
  "use strict";
  const root = document.documentElement;
  root.classList.add("js");
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reduced.matches;
  const motion = $("#motion-toggle");
  const setMotion = value => {
    paused = value;
    root.classList.toggle("motion-paused", value);
    if (motion) {
      motion.setAttribute("aria-pressed", String(value));
      motion.setAttribute("aria-label", value ? "Resume animations" : "Pause animations");
      motion.title = value ? "Resume animations" : "Pause animations";
      motion.firstElementChild.textContent = value ? "▷" : "Ⅱ";
    }
    if (value) {
      $$(".reveal").forEach(el => el.classList.add("visible"));
      $$("[data-count]").forEach(el => el.textContent = el.dataset.count);
      const v = $(".hero-visual");
      if (v) { v.style.setProperty("--tilt-x", "0deg"); v.style.setProperty("--tilt-y", "0deg"); }
    }
  };
  setMotion(paused);
  motion?.addEventListener("click", () => setMotion(!paused));
  reduced.addEventListener?.("change", e => setMotion(e.matches));

  // Navigation and accessible nested service menu.
  const menuToggle = $(".menu-toggle");
  const nav = $("#main-nav");
  const serviceToggle = $(".services-toggle");
  const mega = $("#services-menu");
  const closeServices = () => { mega.hidden = true; serviceToggle.setAttribute("aria-expanded","false"); };
  const closeNav = () => {
    menuToggle.setAttribute("aria-expanded","false");
    menuToggle.setAttribute("aria-label","Open navigation");
    nav.classList.remove("open");
    closeServices();
  };
  menuToggle.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    nav.classList.toggle("open", open);
    if (!open) closeServices();
  });
  serviceToggle.addEventListener("click", () => {
    const open = serviceToggle.getAttribute("aria-expanded") !== "true";
    mega.hidden = !open;
    serviceToggle.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", e => {
    if (!e.target.closest(".service-menu")) closeServices();
    if (!e.target.closest(".header") && nav.classList.contains("open")) closeNav();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (!mega.hidden) { closeServices(); serviceToggle.focus(); }
      else if (nav.classList.contains("open")) { closeNav(); menuToggle.focus(); }
    }
  });
  $$("#main-nav a").forEach(a => a.addEventListener("click", closeNav));
  window.matchMedia("(min-width: 981px)").addEventListener?.("change", e => { if (e.matches) closeNav(); });

  // Staggered entry transitions and truthful existing portfolio counters.
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .08, rootMargin: "0px 0px -24px" });
    $$(".reveal").forEach((el, index) => {
      el.style.setProperty("--delay", (index % 3) * 65 + "ms");
      if (!paused) revealObserver.observe(el);
    });
    const numberObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) if (entry.isIntersecting) {
        const el = entry.target, target = Number(el.dataset.count);
        if (!paused) {
          const start = performance.now();
          const count = now => {
            const progress = Math.min(1, (now - start) / 1000);
            el.textContent = String(Math.round(target * (1 - Math.pow(1-progress, 3))));
            if (progress < 1 && !paused) requestAnimationFrame(count);
            else el.textContent = String(target);
          };
          requestAnimationFrame(count);
        }
        observer.unobserve(el);
      }
    }, { threshold: .5 });
    $$("[data-count]").forEach(el => numberObserver.observe(el));
    const sections = ["home","services","work","about","pricing"];
    const scrollSpy = new IntersectionObserver(entries => {
      const match = entries.filter(entry => entry.isIntersecting).sort((a,b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!match) return;
      $$(".nav-link[href^='#']").forEach(link => {
        const active = link.hash === "#" + match.target.id;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current","location");
        else link.removeAttribute("aria-current");
      });
    }, { rootMargin: "-18% 0px -58% 0px" });
    sections.forEach(id => { const el = document.getElementById(id); if (el) scrollSpy.observe(el); });
  } else {
    $$(".reveal").forEach(el => el.classList.add("visible"));
  }

  // Use compositor-friendly transforms for subtle pointer movement in the hero.
  const visual = $(".hero-visual");
  if (visual && matchMedia("(hover:hover) and (pointer:fine)").matches) {
    visual.addEventListener("pointermove", event => {
      if (paused) return;
      const bounds = visual.getBoundingClientRect();
      visual.style.setProperty("--tilt-x", ((bounds.height/2 - (event.clientY-bounds.top))/bounds.height*4).toFixed(2)+"deg");
      visual.style.setProperty("--tilt-y", (((event.clientX-bounds.left)-bounds.width/2)/bounds.width*5).toFixed(2)+"deg");
    });
    visual.addEventListener("pointerleave", () => {
      visual.style.setProperty("--tilt-x","0deg"); visual.style.setProperty("--tilt-y","0deg");
    });
  }

  // Interactive audience paths. Links go to the actual site's service pages.
  const base = "https://ms.primeznews.com/";
  const assets = "assets/images/home-v3/";
  const audience = {
    local: {kicker:"Business websites & lead generation",title:"Turn local discovery into meaningful enquiries.",desc:"Make it easy for nearby customers to understand your services, trust your business and contact you from your website or social media.",items:["Mobile-first website and service pages","WhatsApp and enquiry journey","Branded posts and local search foundations"],link:"web-design-development.html",cta:"Explore business websites",image:"studio.webp",alt:"Digital design workstation with a monitor and tablet",caption:"Website · Content · Enquiry journey",portfolio:false},
    startup: {kicker:"Product design & MVP",title:"Move from a product idea to a clear digital experience.",desc:"Define the right user journey, explore interface concepts and shape an MVP that makes your product easier to understand and test.",items:["Product discovery and UX direction","Wireframes, user flows and interactive prototypes","A design system ready for developer handover"],link:"product-design.html",cta:"Explore product design",image:"work-fintech.webp",alt:"Portfolio project showing mobile money transfer app interfaces",caption:"Selected portfolio · FinTech app design",portfolio:true},
    product: {kicker:"UI/UX, dashboards & internal tools",title:"Make complex software easier for people to use.",desc:"Improve clarity, information architecture and everyday workflows in your dashboards, apps and web products.",items:["UX review and workflow mapping","Responsive interfaces and component systems","Developer-friendly design deliverables"],link:"dashboard-design.html",cta:"Explore dashboard design",image:"work-services.webp",alt:"Portfolio project showing on-demand mobile app interfaces",caption:"Selected portfolio · Service marketplace design",portfolio:true},
    brand: {kicker:"Brand consistency & ongoing content",title:"Present a professional brand at every touchpoint.",desc:"Connect a consistent visual identity with your website, marketing creatives and company social media pages.",items:["Brand graphics and website design direction","Branded social post designs and content calendars","Page management and engagement support within agreed scope"],link:"social-media-marketing.html",cta:"Explore social media services",image:"work-shopify.webp",alt:"Portfolio project showing the Shaya Shopify website design",caption:"Selected portfolio · E-commerce homepage design",portfolio:true}
  };
  const tabs = $$(".audience-tabs [role=tab]");
  const panel = $("#audience-panel");
  const switchAudience = tab => {
    const data = audience[tab.dataset.audience];
    if (!data) return;
    tabs.forEach(t => { t.setAttribute("aria-selected",String(t===tab)); t.tabIndex=t===tab?0:-1; });
    panel.setAttribute("aria-labelledby", tab.id);
    $("#audience-kicker").textContent=data.kicker;
    $("#audience-title").textContent=data.title;
    $("#audience-desc").textContent=data.desc;
    const list = $("#audience-list");
    list.replaceChildren(...data.items.map(item => { const li=document.createElement("li"); li.textContent=item; return li; }));
    const link=$("#audience-link");link.href=base+data.link;link.firstChild.nodeValue=data.cta+" ";
    const img=$("#audience-image");
    const imageMap=window.__HOME_IMAGES__ || {};
    img.src=imageMap[data.image] || assets+data.image;
    img.alt=data.alt;
    img.classList.toggle("portfolio-media", data.portfolio);
    img.width=data.portfolio?808:1280;img.height=data.portfolio?632:720;
    $("#audience-caption").textContent=data.caption;
    panel.classList.remove("switching");
    if (!paused) requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.add("switching")));
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => switchAudience(tab));
    tab.addEventListener("keydown", event => {
      const keys=["ArrowRight","ArrowLeft","Home","End"];
      if (!keys.includes(event.key)) return;
      event.preventDefault();
      let next=event.key==="Home"?0:event.key==="End"?tabs.length-1:(index+(event.key==="ArrowRight"?1:-1)+tabs.length)%tabs.length;
      switchAudience(tabs[next]);tabs[next].focus();
    });
  });
  const filters=$$(".filter"), cards=$$(".work-card");
  filters.forEach(button => {
    button.addEventListener("click", () => {
      filters.forEach(f => {f.classList.toggle("active",f===button);f.setAttribute("aria-pressed",String(f===button));});
      cards.forEach(card => {
        card.hidden=button.dataset.filter!=="all"&&card.dataset.category!==button.dataset.filter;
        if (!card.hidden) card.classList.add("visible");
      });
    });
  });
  let queued=false;
  const updateProgress=()=>{const max=document.documentElement.scrollHeight-window.innerHeight;$(".scroll-progress").style.width=(max>0?Math.min(100,window.scrollY/max*100):0)+"%";queued=false;};
  window.addEventListener("scroll", ()=>{if (!queued){queued=true;requestAnimationFrame(updateProgress);}}, {passive:true});
  window.addEventListener("resize",updateProgress,{passive:true});
  updateProgress();
  document.querySelector(".footer-bottom>span").textContent = "© " + new Date().getFullYear() + " Mangat Singh.";
})();
