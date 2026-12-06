/* ==========================================================================
   FUNKITA — TOO BOLD TO BLEND IN.  |  Interaction (외부 라이브러리 없음)
   ─ 스크롤 엔진 : [data-progress] 요소에 --p(0→1) 값을 매 프레임 넣어 줌
       sticky  : 요소가 화면에 고정된 동안 0→1 (높이가 100vh 보다 긴 래퍼)
       through : 화면 아래에서 들어와 위로 나갈 때까지 0→1
       exit    : 화면 맨 위에서부터 사라질 때까지 0→1 (첫 화면)
   ─ [data-speed]   : 패럴랙스 (값이 클수록 많이 움직임, 음수는 반대 방향)
   ─ [data-hscroll] : 세로 스크롤 → 가로 이동 (모바일은 스와이프)
   ─ [data-reveal] / [data-words] : 화면에 들어오면 .is-in (마스크·라인 등장)
   ========================================================================== */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const html = document.documentElement;
  const body = document.body;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mobile = () => window.innerWidth <= 760;

  /* ------------------------------------------------------------------
     1. 단어 쪼개기 (제목이 한 단어씩 올라옴)
     ------------------------------------------------------------------ */
  function splitWords(el, cls = "w", wrapInner = true) {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span");
            w.className = cls;
            if (wrapInner) {
              const s = document.createElement("span");
              s.textContent = part;
              s.style.setProperty("--i", i);
              w.appendChild(s);
            } else w.textContent = part;
            i++;
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
      });
    };
    walk(el);
    return i;
  }
  $$("[data-words]").forEach((el) => splitWords(el));
  const scrub = $$("[data-scrub-words]").map((el) => { splitWords(el, "sw", false); return { el, words: $$(".sw", el) }; });

  /* ------------------------------------------------------------------
     2. 등장 (IntersectionObserver)
     ------------------------------------------------------------------ */
  // 같은 부모 안의 [data-reveal] 형제끼리 순서대로 지연
  $$("[data-reveal]").forEach((el) => {
    const sibs = [...el.parentElement.children].filter((c) => c.hasAttribute("data-reveal"));
    const idx = sibs.indexOf(el);
    if (idx > 0) el.style.setProperty("--d", (idx % 6) * 90 + "ms");
  });
  const onReveal = (el) => {
    el.classList.add("is-in");
    $$("[data-count]", el).forEach(countUp);
    if (el.hasAttribute("data-count")) countUp(el);
  };
  const revealTargets = $$("[data-reveal], [data-words], [data-feed]");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((ens) => ens.forEach((en) => {
      if (en.isIntersecting) { onReveal(en.target); io.unobserve(en.target); }
    }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    // clip-path 로 거의 다 가려진 마스크 요소는 threshold 0 으로 따로 관찰
    const ioMask = new IntersectionObserver((ens) => ens.forEach((en) => {
      if (en.isIntersecting) { onReveal(en.target); ioMask.unobserve(en.target); }
    }), { threshold: 0, rootMargin: "0px 0px -8% 0px" });
    revealTargets.forEach((el) => (el.dataset.reveal === "mask" ? ioMask : io).observe(el));
  } else revealTargets.forEach(onReveal);

  function countUp(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = "1";
    const end = parseInt(el.dataset.count, 10);
    if (reduce || !end) return;
    const start = end > 1000 ? end - 60 : 0;
    const t0 = performance.now();
    const step = (t) => {
      const k = clamp((t - t0) / 1400);
      el.textContent = Math.round(start + (end - start) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ------------------------------------------------------------------
     3. 스크롤 엔진 — progress / parallax / horizontal
     ------------------------------------------------------------------ */
  const progressEls = $$("[data-progress]");
  const speedEls = $$("[data-speed]");
  const hscrolls = $$("[data-hscroll]").map((el) => ({ el, track: $(".hscroll__track", el), dist: 0 }));
  const progressBar = $(".progress__bar");
  const clogoSteps = $$(".clogo__steps li");
  let vh = window.innerHeight;

  function measure() {
    vh = window.innerHeight;
    hscrolls.forEach((h) => {
      if (mobile() || reduce) { h.el.style.height = ""; h.dist = 0; h.track.style.transform = ""; return; }
      h.dist = Math.max(0, h.track.scrollWidth - window.innerWidth);
      h.el.style.height = h.dist + vh + "px";
    });
  }

  function progressOf(el, mode) {
    const r = el.getBoundingClientRect();
    if (mode === "sticky") return clamp(-r.top / Math.max(1, r.height - vh));
    if (mode === "exit") return clamp(-r.top / Math.max(1, r.height));
    return clamp((vh - r.top) / (vh + r.height)); // through
  }

  function update() {
    ticking = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - vh;
    progressBar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    body.classList.toggle("at-top", y < Math.max(vh * 0.6, ($(".hero")?.offsetHeight || 0) - vh * 1.25));

    if (reduce) return;

    progressEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return; // 멀리 있으면 건너뜀
      const p = progressOf(el, el.dataset.progress);
      el.style.setProperty("--p", p.toFixed(4));
      if (el.classList.contains("clogo")) {
        const on = clamp((p - 0.22) * 2.2) > 0.5 ? 1 : 0;
        clogoSteps.forEach((li, i) => li.classList.toggle("is-on", i === on));
      }
    });

    scrub.forEach(({ el, words }) => {
      const wrap = el.closest("[data-progress]");
      const p = progressOf(wrap, "sticky");
      const n = Math.round(clamp(p * 1.25) * words.length);
      words.forEach((w, i) => w.classList.toggle("on", i < n));
    });

    const k = mobile() ? 0.5 : 1;
    speedEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const off = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.speed) * k;
      el.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`;
    });

    hscrolls.forEach((h) => {
      if (!h.dist) return;
      const p = progressOf(h.el, "sticky");
      h.track.style.transform = `translate3d(${(-p * h.dist).toFixed(1)}px, 0, 0)`;
    });
  }

  let ticking = false;
  const requestUpdate = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener("scroll", requestUpdate, { passive: true });
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { measure(); update(); }, 120); });
  // 이미지가 늦게 로드되면 가로 스크롤 길이를 다시 잼
  hscrolls.forEach((h) => $$("img", h.el).forEach((img) => { img.loading = "eager"; img.addEventListener("load", () => { measure(); requestUpdate(); }); }));
  window.addEventListener("load", () => { measure(); update(); });

  if (reduce) {
    progressEls.forEach((el) => el.style.setProperty("--p", el.dataset.progress === "exit" ? 0 : 1));
    clogoSteps.forEach((li, i) => li.classList.toggle("is-on", i === 1));
    scrub.forEach(({ words }) => words.forEach((w) => w.classList.add("on")));
  }
  measure();
  update();

  /* ------------------------------------------------------------------
     4. 헤더 — 현재 챕터 / 인덱스 메뉴
     ------------------------------------------------------------------ */
  const curNum = $(".header__num");
  const curName = $(".header__name");
  const menuLinks = $$(".index-menu a");
  const setCurrent = (sec) => {
    curNum.textContent = sec.dataset.num;
    curName.textContent = sec.dataset.title;
    const id = sec.id === "slogan" ? "planning" : sec.id;
    menuLinks.forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === "#" + id));
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((ens) => ens.forEach((en) => en.isIntersecting && setCurrent(en.target)), { rootMargin: "-50% 0px -50% 0px" });
    $$("main > .room").forEach((s) => io.observe(s));
  }

  const menuBtn = $(".header__menu");
  const toggleMenu = (open) => {
    body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  };
  menuBtn.addEventListener("click", () => toggleMenu(!body.classList.contains("menu-open")));
  menuLinks.forEach((a) => a.addEventListener("click", () => toggleMenu(false)));


  /* ------------------------------------------------------------------
     글자 롤 호버 — 마우스를 올리면 글자가 한 자씩 위로 굴러 바뀜
     대상 : 인덱스 버튼 · 인덱스 메뉴 · Back to top
     ------------------------------------------------------------------ */
  (() => {
    const targets = [$(".header__menu > span"), ...$$(".index-menu a"), $(".to-top")].filter(Boolean);
    targets.forEach((el) => {
      // 텍스트 노드만 글자 단위로 쪼갬 (<b> 번호 등은 그대로 둠)
      [...el.childNodes].forEach((n) => {
        if (n.nodeType !== 3 || !n.textContent.trim()) return;
        const frag = document.createDocumentFragment();
        const wrap = document.createElement("span");
        wrap.className = "roll";
        wrap.setAttribute("aria-label", n.textContent.trim());
        [...n.textContent].forEach((ch, i) => {
          const c = document.createElement("span");
          c.className = "roll__c";
          c.setAttribute("aria-hidden", "true");
          c.style.setProperty("--i", i);
          c.dataset.ch = ch === " " ? "\u00a0" : ch;
          c.textContent = ch === " " ? "\u00a0" : ch;
          wrap.appendChild(c);
        });
        frag.appendChild(wrap);
        n.replaceWith(frag);
      });
    });
  })();

  /* ------------------------------------------------------------------
     5. 첫 화면 레터링 — 마우스 기울기 + 사진 패럴랙스
     ------------------------------------------------------------------ */
  (() => {
    const hero = $(".hero");
    const svg = $(".hero__lettering svg");
    const pics = $(".hero__pics");
    if (!hero || !svg || reduce) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = null;
    const loop = () => {
      x += (tx - x) * 0.08; y += (ty - y) * 0.08;
      svg.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 8}deg) translate3d(${x * 14}px, ${y * 10}px, 0)`;
      pics.setAttribute("transform", `translate(${-x * 34} ${-y * 34})`);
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

  /* ------------------------------------------------------------------
     6. 탭 (경쟁사 · 인터뷰 · 무드보드)
     ------------------------------------------------------------------ */
  $$("[role=tablist]").forEach((list) => {
    const tabs = $$("[role=tab]", list);
    tabs.forEach((tab) => tab.addEventListener("click", () => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", String(on));
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        panel.hidden = !on;
        panel.classList.toggle("is-active", on);
      });
      measure(); requestUpdate();
    }));
  });

  /* 아코디언 */
  $$("[data-accordion]").forEach((acc) => {
    $$(".acc__q", acc).forEach((q) => q.addEventListener("click", () => {
      const item = q.parentElement;
      const open = !item.classList.contains("is-open");
      item.classList.toggle("is-open", open);
      q.setAttribute("aria-expanded", String(open));
      setTimeout(() => { measure(); requestUpdate(); }, 650);
    }));
  });

  /* 브랜드 정의 — 현재 항목 표시 */
  if ("IntersectionObserver" in window) {
    const links = $$(".identity__nav a");
    const io = new IntersectionObserver((ens) => ens.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("is-on", a.dataset.for === en.target.id));
    }), { rootMargin: "-40% 0px -55% 0px" });
    $$(".entry").forEach((e) => io.observe(e));
  }

  /* ------------------------------------------------------------------
     7. 컬러 복사 / 토스트
     ------------------------------------------------------------------ */
  const toast = $(".toast");
  let toastT;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("is-show");
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove("is-show"), 1600);
  };
  $$(".swatch").forEach((sw) => sw.addEventListener("click", () => {
    const hex = sw.dataset.hex;
    const done = () => showToast(`${hex} 복사됨`);
    if (navigator.clipboard) navigator.clipboard.writeText(hex).then(done, done); else done();
  }));

  /* ------------------------------------------------------------------
     8. 영상 — 스토리 / 로고 모션 (보일 때만 재생)
     ------------------------------------------------------------------ */
  $$("[data-story]").forEach((phone) => {
    const v = $("video", phone);
    const bar = $(".phone__bars b", phone);
    let userPaused = false;
    v.addEventListener("timeupdate", () => v.duration && bar.style.setProperty("--t", v.currentTime / v.duration));
    $(".phone__toggle", phone).addEventListener("click", () => {
      if (v.paused) { userPaused = false; v.play().catch(() => {}); } else { userPaused = true; v.pause(); }
    });
    v.addEventListener("play", () => phone.classList.remove("is-paused"));
    v.addEventListener("pause", () => phone.classList.add("is-paused"));
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => {
        if (en.isIntersecting && !userPaused && !reduce) v.play().catch(() => phone.classList.add("is-paused"));
        else v.pause();
      }, { threshold: 0.4 }).observe(phone);
    }
  });

  $$("[data-player]").forEach((p) => {
    const v = $("video", p);
    const replay = () => { p.classList.remove("is-ended"); v.currentTime = 0; v.play().catch(() => {}); };
    $(".motion__replay", p).addEventListener("click", replay);
    v.addEventListener("ended", () => p.classList.add("is-ended"));
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => { if (en.isIntersecting && !reduce) replay(); }, { threshold: 0.5 }).observe(p);
    }
  });

  /* ------------------------------------------------------------------
     9. 굿즈 돋보기 / 라이트박스
     ------------------------------------------------------------------ */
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

  const lb = $(".lightbox");
  const lbImg = $("img", lb);
  const closeLb = () => { lb.classList.remove("is-open"); lb.setAttribute("aria-hidden", "true"); };
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-zoom]");
    if (!t) return;
    const src = t.tagName === "IMG" ? (t.currentSrc || t.src) : $("img", t)?.src;
    if (!src) return;
    lbImg.src = src;
    lbImg.alt = t.alt || "";
    lb.classList.add("is-open");
    lb.setAttribute("aria-hidden", "false");
  });
  lb.addEventListener("click", (e) => { if (e.target !== lbImg) closeLb(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    closeLb();
    toggleMenu(false);
  });
})();
