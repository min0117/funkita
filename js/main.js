/* ==========================================================================
   FUNKITA — TOO BOLD TO BLEND IN.  |  Interaction
   GSAP 3 + ScrollTrigger + Lenis
   - 라이브러리 로드에 실패하거나 '동작 줄이기' 설정이면 모든 콘텐츠를 정적으로 노출
   - v2 : 모션을 절제해 가독성 우선 (회전·바운스·랜덤 효과 제거)
   - 섹션별 모션은 아래 SECTION 블록 단위로 분리되어 있어 개별 수정이 쉽습니다.
   ========================================================================== */
(() => {
  "use strict";

  const html = document.documentElement;
  const body = document.body;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger) && !reduceMotion;
  let lenis = null;

  /* ------------------------------------------------------------------
     공통 UI (GSAP 없이도 동작)
     ------------------------------------------------------------------ */

  // 부드러운 섹션 이동
  function scrollToTarget(target) {
    if (!target) return;
    if (lenis) lenis.scrollTo(target, { duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }
  $$("[data-scroll-to]").forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || !id.startsWith("#")) return;
      e.preventDefault();
      closeMenu();
      scrollToTarget($(id));
    });
  });

  // 인덱스 메뉴
  const menuBtn = $(".header__menu");
  function closeMenu() {
    body.classList.remove("menu-open");
    menuBtn.setAttribute("aria-expanded", "false");
    lenis && lenis.start();
  }
  menuBtn.addEventListener("click", () => {
    const open = !body.classList.contains("menu-open");
    body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    if (lenis) open ? lenis.stop() : lenis.start();
  });

  // 헤더 현재 섹션 표시
  const headerNum = $(".header__num");
  const headerName = $(".header__name");
  function setCurrent(sec) {
    if (!sec) return;
    headerNum.textContent = sec.dataset.num;
    headerName.innerHTML = sec.dataset.title;
    $$(".index-menu a").forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === "#" + (sec.id === "slogan" ? "strategy" : sec.id)));
  }

  // 탭 (경쟁사 / 인터뷰)
  function initTabs(onChange) {
    $$(".tabs").forEach((list) => {
      const tabs = $$("[role=tab]", list);
      tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
          tabs.forEach((t) => {
            const on = t === tab;
            t.classList.toggle("is-active", on);
            t.setAttribute("aria-selected", String(on));
            const panel = document.getElementById(t.getAttribute("aria-controls"));
            panel.hidden = !on;
            panel.classList.toggle("is-active", on);
            if (on && onChange) onChange(panel);
          });
          refreshSoon();
        });
      });
    });
  }

  // 아코디언 (인터뷰)
  $$(".acc__a").forEach((a) => {
    const inner = document.createElement("div");
    inner.className = "acc__inner";
    while (a.firstChild) inner.appendChild(a.firstChild);
    a.appendChild(inner);
  });
  $$("[data-accordion]").forEach((acc) => {
    $$(".acc__q", acc).forEach((q) => {
      q.addEventListener("click", () => {
        const item = q.parentElement;
        const open = !item.classList.contains("is-open");
        $$(".acc", acc).forEach((i) => {
          i.classList.remove("is-open");
          $(".acc__q", i).setAttribute("aria-expanded", "false");
        });
        item.classList.toggle("is-open", open);
        q.setAttribute("aria-expanded", String(open));
        refreshSoon(650);
      });
    });
  });

  // 라이트박스
  const lb = $(".lightbox");
  const lbImg = $("img", lb);
  document.addEventListener("click", (e) => {
    const img = e.target.closest("[data-zoom]");
    if (!img || e.target.closest(".lightbox")) return;
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
    lenis && lenis.stop();
  });
  function closeLightbox() {
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    lenis && !body.classList.contains("menu-open") && lenis.start();
  }
  lb.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeLightbox(); closeMenu(); }
  });

  // 컬러칩 HEX 복사
  const toast = $(".toast");
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-show"), 1600);
  }
  $$(".swatch").forEach((sw) => {
    sw.addEventListener("click", async () => {
      const hex = sw.dataset.hex;
      try { await navigator.clipboard.writeText(hex); showToast(hex + " 복사됨"); }
      catch (err) { showToast(hex); }
    });
  });

  // 스토리 영상 (모바일 프레임) : 화면에 보이면 자동재생, 클릭으로 재생/정지
  $$("[data-story]").forEach((phone) => {
    const v = $("video", phone);
    const bar = $(".phone__bars b", phone);
    let userPaused = false;
    const tick = () => {
      if (v.duration) bar.style.width = (v.currentTime / v.duration) * 100 + "%";
      if (!v.paused) requestAnimationFrame(tick);
    };
    v.addEventListener("play", () => { phone.classList.remove("is-paused"); requestAnimationFrame(tick); });
    v.addEventListener("pause", () => phone.classList.add("is-paused"));
    v.addEventListener("error", () => phone.classList.add("is-paused"));
    phone.classList.add("is-paused");
    $(".phone__toggle", phone).addEventListener("click", () => {
      if (v.paused) { userPaused = false; v.play().catch(() => {}); }
      else { userPaused = true; v.pause(); }
    });
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !userPaused && !reduceMotion) v.play().catch(() => {});
      else if (!en.isIntersecting) v.pause();
    }, { threshold: 0.45 }).observe(phone);
  });

  // 로고 모션 플레이어 : 화면에 보이면 자동 재생, 끝나면 잠시 멈췄다가 반복
  $$("[data-player]").forEach((p) => {
    const v = $("video", p);
    let visible = false, timer;
    const colors = ["#437FB0", "#E58CA4", "#64B2C4"]; // 재생할 때마다 패널 컬러 순환
    let ci = 0;
    const play = () => { v.currentTime = 0; v.play().catch(() => {}); };
    v.addEventListener("play", () => { p.style.backgroundColor = colors[ci++ % colors.length]; });
    v.addEventListener("ended", () => { clearTimeout(timer); if (visible && !reduceMotion) timer = setTimeout(play, 1800); });
    $(".motion__replay", p).addEventListener("click", () => { clearTimeout(timer); play(); });
    new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      clearTimeout(timer);
      if (visible && !reduceMotion) play(); else v.pause();
    }, { threshold: 0.5 }).observe(p);
  });

  // 메인 레터링 : 사진 전환(클릭·자동) + 마우스 기울기·패럴랙스
  (() => {
    const hero = $(".hero");
    const box = $("[data-hero-swap]");
    if (!hero || !box) return;
    const svg = $("svg", box);
    const pics = $$(".hero__pic", box);
    const pics_g = $(".hero__pics", box);
    const num = $(".hero__hint-num");
    let idx = 0, timer = null;
    const show = (n) => {
      idx = (n + pics.length) % pics.length;
      pics.forEach((p, i) => p.classList.toggle("is-on", i === idx));
      if (num) num.textContent = String(idx + 1).padStart(2, "0");
      hero.classList.remove("is-popping"); void hero.offsetWidth; hero.classList.add("is-popping");
    };
    const auto = () => { clearInterval(timer); if (!reduceMotion) timer = setInterval(() => show(idx + 1), 5000); };
    const next = () => { show(idx + 1); auto(); };
    box.addEventListener("click", next);
    $("[data-hero-next]")?.addEventListener("click", next);
    new IntersectionObserver(([en]) => (en.isIntersecting ? auto() : clearInterval(timer)), { threshold: 0.3 }).observe(hero);

    if (reduceMotion) return;
    // 마우스 위치에 따라 레터링이 살짝 기울고, 안쪽 사진은 반대로 움직임
    let tx = 0, ty = 0, x = 0, y = 0, raf = null;
    const loop = () => {
      x += (tx - x) * 0.08; y += (ty - y) * 0.08;
      svg.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 8}deg) translate3d(${x * 14}px, ${y * 10}px, 0)`;
      pics_g.setAttribute("transform", `translate(${-x * 34} ${-y * 34})`);
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(loop) : null;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    hero.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width * 2 - 1;
      ty = (e.clientY - r.top) / r.height * 2 - 1;
      kick();
    });
    hero.addEventListener("pointerleave", () => { tx = 0; ty = 0; kick(); });
  })();

  // 굿즈 돋보기
  $$("[data-loupe]").forEach((fig) => {
    const img = $("img", fig);
    const loupe = $(".loupe", fig);
    const Z = 2.6;
    fig.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = fig.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const half = loupe.offsetWidth / 2;
      loupe.style.left = x + "px";
      loupe.style.top = y + "px";
      loupe.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
      loupe.style.backgroundSize = `${r.width * Z}px ${r.height * Z}px`;
      loupe.style.backgroundPosition = `${-(x * Z - half)}px ${-(y * Z - half)}px`;
      fig.classList.add("is-loupe");
    });
    fig.addEventListener("pointerleave", () => fig.classList.remove("is-loupe"));
  });

  let refreshTimer;
  function refreshSoon(delay = 120) {
    if (!hasGSAP) return;
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(() => ScrollTrigger.refresh(), delay);
  }

  /* ------------------------------------------------------------------
     FALLBACK : GSAP 미사용
     ------------------------------------------------------------------ */
  if (!hasGSAP) {
    html.classList.remove("js");
    html.classList.add("no-gsap");
    initTabs();
    const secs = $$("main > .sec");
    const io = new IntersectionObserver((ens) => {
      ens.forEach((en) => {
        if (!en.isIntersecting) return;
        setCurrent(en.target);
        body.classList.toggle("is-dark", en.target.dataset.theme === "dark");
      });
    }, { rootMargin: "-50% 0px -50% 0px" });
    secs.forEach((s) => io.observe(s));
    const bar = $(".progress__bar");
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      body.classList.toggle("at-top", scrollY < innerHeight * 0.6);
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    body.classList.add("at-top");
    return;
  }

  /* ------------------------------------------------------------------
     GSAP SETUP
     모션 원칙 : 짧은 거리(24–40px) · 부드러운 ease(power2/3.out) · 한 번만 재생
     ------------------------------------------------------------------ */
  gsap.registerPlugin(ScrollTrigger);
  html.classList.add("has-gsap");
  gsap.defaults({ ease: "power3.out", duration: 1 });

  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const mm = gsap.matchMedia();
  const DESKTOP = "(min-width: 768px)";
  const MOBILE = "(max-width: 767px)";
  const once = (trigger, start = "top 86%") => ({ trigger, start, once: true });

  // ---------- 공통 모션 ----------
  // 제목 : 라인 마스크 상승
  $$("[data-split]").forEach((el) => {
    const parts = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = parts.map((p) => `<span class="line"><span class="line__in">${p.trim()}</span></span>`).join("");
    gsap.from($$(".line__in", el), { yPercent: 105, duration: 1.1, stagger: 0.07, ease: "power4.out", scrollTrigger: once(el, "top 90%") });
  });

  // 본문 : 페이드업
  $$("[data-fade]").forEach((el) => {
    gsap.from(el, { y: 28, autoAlpha: 0, scrollTrigger: once(el) });
  });

  // 섹션 시작(chapter) · 블록 제목 : 같은 방식으로 등장
  $$(".chapter").forEach((c) => gsap.from($$(".chapter__num, .chapter__kr, .chapter__lead", c), { y: 20, autoAlpha: 0, stagger: 0.08, scrollTrigger: once(c, "top 88%") }));
  $$(".block__head").forEach((h) => gsap.from(h.children, { y: 20, autoAlpha: 0, stagger: 0.06, duration: 0.8, scrollTrigger: once(h, "top 88%") }));

  // 대표 이미지 : 아래에서 위로 마스크 리빌
  $$("[data-mask]").forEach((fig) => {
    gsap.timeline({ scrollTrigger: once(fig, "top 82%") })
      .fromTo(fig, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power4.inOut" })
      .from($("img", fig), { scale: 1.12, duration: 1.6, ease: "power3.out" }, 0.1);
  });

  // 여러 요소를 순서대로 페이드업
  function stagger(selector, trigger, opts = {}) {
    const els = $$(selector);
    if (!els.length) return;
    gsap.from(els, Object.assign({ y: 32, autoAlpha: 0, stagger: 0.08, duration: 0.9, scrollTrigger: once(trigger || els[0]) }, opts));
  }

  // 속도차 패럴랙스 (무드보드 컬럼 · 피드 목업)
  mm.add(DESKTOP, () => {
    $$("[data-speed]").forEach((el) => {
      const speed = parseFloat(el.dataset.speed) || 1;
      const amp = () => window.innerHeight * 0.3;
      gsap.fromTo(el, { y: () => (speed - 1) * amp() }, {
        y: () => (1 - speed) * amp(), ease: "none",
        scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
      });
    });
  });

  /* ==================================================================
     GLOBAL : 배경 컬러 전환(첫 화면·슬로건·엔딩) / 헤더 / 진행률
     ================================================================== */
  const setBg = (color, dark) => {
    body.classList.toggle("is-dark", !!dark);
  };
  body.classList.add("at-top");

  $$("main > [data-bg]").forEach((el) => {
    const apply = () => setBg(el.dataset.bg, el.dataset.theme === "dark");
    ScrollTrigger.create({
      trigger: el, start: "top 50%", end: "bottom 50%",
      onEnter: apply, onEnterBack: apply,
      onToggle: (self) => self.isActive && setCurrent(el),
    });
  });

  const progressBar = $(".progress__bar");
  ScrollTrigger.create({
    start: 0, end: "max",
    onUpdate: (self) => {
      gsap.set(progressBar, { scaleX: self.progress });
      body.classList.toggle("at-top", self.scroll() < window.innerHeight * 0.6);
    },
  });

  /* ==================================================================
     01 MAIN : 사진이 비치는 레터링 등장
     ================================================================== */
  (() => {
    gsap.timeline({ delay: 0.1 })
      .from(".hero__top > *", { y: -20, autoAlpha: 0, duration: 0.9, stagger: 0.08 })
      .from(".hero__lettering", { scale: 0.88, rotate: -5, autoAlpha: 0, duration: 1.2, ease: "back.out(1.5)" }, 0.3)
      .from(".hero__hint", { y: 12, autoAlpha: 0, duration: 0.6 }, 1.1);
    // 스크롤하면 레터링이 커지며 사라짐
    gsap.to(".hero__stage", { scale: 1.18, autoAlpha: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    html.classList.remove("js");
  })();

  /* ==================================================================
     02 BACKGROUND
     ================================================================== */
  $$("[data-count]").forEach((el) => {
    const end = +el.dataset.count;
    const obj = { v: end > 1000 ? end - 40 : 0 };
    gsap.to(obj, { v: end, duration: 1.4, ease: "power2.out", scrollTrigger: once(el, "top 92%"), onUpdate: () => (el.textContent = Math.round(obj.v)) });
  });
  stagger(".facts li", ".facts");
  stagger("[data-row]", ".rows", { y: 24 });

  // 선정 이유 · 포토그래피 : 가로 스크롤 (데스크톱)
  mm.add(DESKTOP, () => {
    $$("[data-hscroll]").forEach((sec) => {
      const track = $(".hscroll__track", sec);
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const tween = gsap.to(track, {
        x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: sec, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1, refreshPriority: 1 },
      });
      $$(".reason__img img, .shot__in img", sec).forEach((img) => {
        gsap.fromTo(img, { xPercent: -3 }, {
          xPercent: 3, ease: "none",
          scrollTrigger: { trigger: img.parentElement, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
        });
      });
    });
  });

  /* ==================================================================
     03 BRAND RESEARCH
     ================================================================== */
  $$(".ritem").forEach((item) => {
    const li = $(`.research__nav [data-for="${item.id}"]`);
    ScrollTrigger.create({ trigger: item, start: "top 55%", end: "bottom 55%", onToggle: (self) => li && li.classList.toggle("is-on", self.isActive) });
    gsap.from(item.children, { y: 24, autoAlpha: 0, stagger: 0.08, duration: 0.9, scrollTrigger: once(item, "top 82%") });
  });
  stagger(".asset", ".assets__grid", { stagger: 0.1 });

  function panelIn(panel) {
    gsap.fromTo(panel.children, { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.08, overwrite: true });
  }
  initTabs((panel) => panelIn(panel));
  ScrollTrigger.create({ trigger: ".compete__panels", start: "top 82%", once: true, onEnter: () => panelIn($(".cpanel.is-active")) });

  /* ==================================================================
     04 CAMPAIGN STRATEGY
     ================================================================== */
  stagger("[data-check]", ".checks", { y: 24, stagger: 0.1 });
  stagger("#iv-strategy .acc", "#iv-strategy", { y: 20, stagger: 0.04, duration: 0.7 });
  gsap.from(".theme__text", { y: 32, autoAlpha: 0, duration: 1.1, scrollTrigger: once(".theme") });

  // 캠페인 슬로건 : 풀스크린 (pin) — 레터링이 또렷하게 떠오르는 단순한 전환
  gsap.timeline({ scrollTrigger: { trigger: ".slogan", start: "top top", end: "+=90%", pin: ".slogan__pin", scrub: 0.8, anticipatePin: 1, refreshPriority: 1 } })
    .fromTo(".slogan__bg img", { scale: 1.15 }, { scale: 1, ease: "none", duration: 1 }, 0)
    .fromTo(".slogan__lettering", { y: 40, autoAlpha: 0, scale: 0.94 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.45, ease: "power2.out" }, 0.05)
    .fromTo(".slogan__kr", { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.3, ease: "power2.out" }, 0.35)
    .to({}, { duration: 0.3 });

  /* ==================================================================
     05 VISUAL DIRECTION
     ================================================================== */
  gsap.set(".m", { autoAlpha: 0, y: 30 });
  ScrollTrigger.batch(".m", { start: "top 92%", onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08, overwrite: "auto" }) });
  stagger("[data-vrow]", ".vlist", { y: 24, stagger: 0.08 });

  // 캠페인 로고 : 기존 로고 → 슬로건 레터링 크로스페이드
  (() => {
    const steps = $$(".clogo__steps li");
    const build = (st) => gsap.timeline({
      scrollTrigger: Object.assign(st, { onUpdate: (self) => steps.forEach((s, i) => s.classList.toggle("is-on", i === (self.progress > 0.5 ? 1 : 0))) }),
    })
      .to(".clogo__old", { autoAlpha: 0, scale: 0.92, duration: 0.8, ease: "power2.in" })
      .to(".clogo__stage", { backgroundColor: "#437FB0", duration: 0.6, ease: "none" }, 0.5)
      .to(".clogo__grid-lines", { opacity: 1, duration: 0.6, ease: "none" }, 0.5)
      .fromTo(".clogo__new", { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.8, ease: "power2.out" }, 0.7)
      .to({}, { duration: 0.4 });
    mm.add(DESKTOP, () => build({ trigger: ".clogo__pin", start: "center center", end: "+=90%", pin: true, scrub: 0.8, anticipatePin: 1, refreshPriority: 1 }));
    mm.add(MOBILE, () => build({ trigger: ".clogo__stage", start: "top 70%", end: "bottom 40%", scrub: 0.8 }));
  })();
  stagger(".specimen", ".specimens", { y: 32, stagger: 0.12 });
  stagger(".swatch", ".palette", { y: 24, stagger: 0.06, duration: 0.8 });

  /* ==================================================================
     06 PHOTOGRAPHY & KEY VISUAL
     ================================================================== */
  stagger(".patterns__grid i", ".patterns__grid", { y: 24, stagger: 0.05 });
  stagger("[data-obj]", ".kv__grid", { y: 32, stagger: 0.08 });

  /* ==================================================================
     07 POSTER : 한 장씩 순서대로 등장 (데스크톱 pin)
     ================================================================== */
  mm.add(DESKTOP, () => {
    const p = $$(".pst");
    gsap.timeline({ scrollTrigger: { trigger: ".posters", start: "top top", end: "+=150%", pin: true, scrub: 0.8, anticipatePin: 1, refreshPriority: 1 } })
      .from(p, { yPercent: 18, autoAlpha: 0, duration: 1, stagger: 1, ease: "power2.out" })
      .to({}, { duration: 0.6 });
  });
  mm.add(MOBILE, () => stagger(".pst", ".posters__stage", { y: 24, stagger: 0.1 }));

  // 목업 : 프레임 안에서 이미지가 천천히 자리잡음
  $$("[data-scale-reveal]").forEach((fig) => {
    gsap.fromTo($(".mockup__frame img", fig), { scale: 1.1 }, { scale: 1, ease: "none", scrollTrigger: { trigger: fig, start: "top bottom", end: "center 60%", scrub: true } });
    gsap.from($("figcaption", fig), { y: 16, autoAlpha: 0, scrollTrigger: once(fig, "top 70%") });
  });

  /* ==================================================================
     08 SOCIAL
     ================================================================== */
  // 3×3 피드 : 한 칸씩 채워지며 그리드 완성 (스크롤 연동)
  gsap.timeline({ scrollTrigger: { trigger: "[data-feed]", start: "top 78%", end: "center 50%", scrub: 0.6 } })
    .from($$("[data-feed] img"), { autoAlpha: 0, scale: 0.94, stagger: 0.12, ease: "power2.out" });
  stagger(".phone", ".phones", { y: 40, stagger: 0.12 });
  gsap.from(".motion__player", { y: 32, autoAlpha: 0, scrollTrigger: once(".motion__player") });

  /* ==================================================================
     09 DIGITAL : PC 웹 위로 모바일 화면이 올라옴
     ================================================================== */
  mm.add(DESKTOP, () => {
    gsap.timeline({ scrollTrigger: { trigger: ".digital__pin", start: "top top", end: "+=80%", pin: true, scrub: 0.8, anticipatePin: 1, refreshPriority: 1 } })
      .fromTo(".mobile", { yPercent: 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1, ease: "power2.out" })
      .to({}, { duration: 0.3 });
  });
  mm.add(MOBILE, () => gsap.from(".mobile", { y: 40, autoAlpha: 0, scrollTrigger: once(".devices", "top 70%") }));

  /* ==================================================================
     10 OFFLINE
     ================================================================== */
  $$("[data-expand]").forEach((ex) => {
    const media = $(".expand__media", ex);
    gsap.timeline({ scrollTrigger: { trigger: ex, start: "top bottom", end: "top 15%", scrub: true } })
      .fromTo(media, { clipPath: "inset(6% 8% 6% 8% round 6px)" }, { clipPath: "inset(0% 0% 0% 0% round 6px)", ease: "none" })
      .fromTo($("img", media), { scale: 1.1 }, { scale: 1, ease: "none" }, 0);
  });
  stagger(".tagline li", ".tagline", { y: 16, stagger: 0.1 });
  gsap.from(".goods__img", { y: 40, autoAlpha: 0, duration: 1.1, scrollTrigger: once(".goods__img") });

  /* ==================================================================
     11 ENDING
     ================================================================== */
  gsap.timeline({ scrollTrigger: once(".ending__inner", "top 70%") })
    .from(".ending__lettering", { y: 40, autoAlpha: 0, scale: 0.96, duration: 1.2 })
    .from([".ending__kr", ".ending__logo", ".ending__thanks"], { y: 20, autoAlpha: 0, duration: 0.8, stagger: 0.12 }, "-=0.6")
    .from(".credits", { autoAlpha: 0, duration: 0.8 }, "-=0.4");

  /* ------------------------------------------------------------------
     REFRESH
     ------------------------------------------------------------------ */
  ScrollTrigger.sort();
  $$("img[loading=lazy]").forEach((img) => {
    if (!img.complete) img.addEventListener("load", () => refreshSoon(250), { once: true });
  });
  window.addEventListener("load", () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
