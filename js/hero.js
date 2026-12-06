/* ==========================================================================
   MAIN — BREAK THE PATTERN
   ① 0.0s  채도 낮은 같은 패턴(데이지)이 격자로 정렬되어 나타남
   ② 0.65s 화려한 FUNKITA 패턴 하나가 색을 되찾으며 배열을 벗어남
   ③ 0.9s  그 힘에 밀려 주변 타일이 위치·각도를 바꾸고, 일부는 제 색을 되찾음
   ④ 1.7s  틀이 무너짐 — 대부분 화면 밖으로, 6장만 남아 포스터 구성 위치로
           벗어난 패턴은 캠페인 화보로 펼쳐지고, 하단 워드마크 띠가 올라옴
   ⑤ 2.3s  TOO BOLD TO BLEND IN. 로고가 조각마다 다른 방향에서 잘려 들어오며 완성
   스크롤 : 타이틀↑(빠름) · 워드마크←(느림) · 타일 각자 다른 속도 · 화보 마스크 확장 → 잉크색 다음 섹션
   ========================================================================== */
(() => {
  "use strict";
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const html = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, c = hero) => c.querySelector(s);
  const $$ = (s, c = hero) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (t) => t * t * (3 - 2 * t);
  const IMG = (n) => `url(assets/images/${n}.jpg)`;

  /* 패턴 이미지 : 기본(모두 같은 데이지 패턴) / 튀어나오는 패턴들 [이미지, 위치, 확대] */
  const BASE = ["photo-05", "12% 96%", "330%"];
  const BREAKER = ["photo-01", "62% 78%", "300%"];          // 배열을 벗어나는 웨이브 패턴
  const POPS = [["feed-09", "62% 58%", "260%"], ["feed-06", "55% 86%", "260%"], ["feed-04", "62% 72%", "250%"], ["photo-03", "48% 72%", "320%"], ["feed-08", "78% 80%", "280%"], ["photo-05", "80% 92%", "330%"], ["reason-originality", "45% 55%", "220%"], ["brand-funkita", "45% 55%", "240%"]];

  const tilesBox = $(".hero__tiles");
  const shot = $(".hero__shot");
  const shotImg = $(".hero__shot img");
  const band = $(".hero__band");
  const wordmark = $(".hero__wordmark");
  const title = $(".hero__title");
  const parts = $$(".hp");
  const ink = $(".hero__ink");
  const ui = $(".hero__ui");

  /* ---------------- 레이아웃 (화면 크기별 최종 포스터 구성) ---------------- */
  const layout = () => {
    const W = window.innerWidth, H = window.innerHeight;
    const m = W <= 760, t = !m && W <= 1100;
    const grid = m ? { cols: 4, rows: 6 } : t ? { cols: 6, rows: 5 } : { cols: 8, rows: 4 };
    const pad = m ? .06 : .05, gap = Math.max(6, W * .009);
    const gw = W * (1 - pad * 2), gh = H * (m ? .76 : .74), gx = W * pad, gy = H * (m ? .13 : .14);
    const cw = (gw - gap * (grid.cols - 1)) / grid.cols, ch = (gh - gap * (grid.rows - 1)) / grid.rows;
    const shotR = m ? { x: W * .3, y: H * .1, w: W * .66, h: H * .58 }
               : t ? { x: W * .42, y: H * .07, w: W * .5, h: H * .99 }
                   : { x: W * .43, y: H * .08, w: W * .37, h: H * .98 };   // 아래로 화면 밖까지
    // 남는 6장 [x, y, 너비, 각도, 스크롤 속도] (vw/vh 비율)
    const S = m
      ? [[.03, .58, .18, -8, .5], [.74, .7, .22, 9, 1.1], [.06, .8, .18, 6, .8], [.8, .2, .16, 12, .35], [.62, .9, .16, -6, 1.3], [.58, .03, .13, -12, .6]]
      : [[.86, .24, .1, 7, .5], [.91, .55, .11, -10, .9], [.37, .03, .065, -12, .35], [.02, .63, .085, 9, 1.2], [.8, .76, .12, -5, 1.4], [.41, .83, .075, 14, .75]];
    return { W, H, grid, gap, gx, gy, cw, ch, shotR, S };
  };
  let L = layout();

  /* ---------------- 타일 만들기 ---------------- */
  const tiles = [];
  const build = () => {
    tilesBox.innerHTML = "";
    tiles.length = 0;
    const { cols, rows } = L.grid;
    const bi = Math.floor(rows / 2 - .5) * cols + Math.floor(cols * .62);   // 벗어날 타일 위치
    let pi = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const el = document.createElement("div");
      el.className = "tile";
      const pop = i === bi ? BREAKER : POPS[pi++ % POPS.length];
      el.innerHTML = `<i class="t-base" style="background-image:${IMG(BASE[0])};background-position:${BASE[1]};background-size:${BASE[2]}"></i><i class="t-pop" style="background-image:${IMG(pop[0])};background-position:${pop[1]};background-size:${pop[2]}"></i>`;
      const x = L.gx + c * (L.cw + L.gap), y = L.gy + r * (L.ch + L.gap);
      Object.assign(el.style, { left: x + "px", top: y + "px", width: L.cw + "px", height: L.ch + "px" });
      tilesBox.appendChild(el);
      tiles.push({ el, r, c, i, x, y, cx: x + L.cw / 2, cy: y + L.ch / 2, breaker: i === bi });
    }
    // 남을 6장 : 벗어난 타일과 가까운 순서가 아닌, 화면 곳곳에서 고름
    const others = tiles.filter((t) => !t.breaker);
    const step = Math.floor(others.length / L.S.length);
    others.forEach((t, k) => { t.keep = k % step === 1 && Math.floor(k / step) < L.S.length ? Math.floor(k / step) : -1; });
    others.filter((t) => t.keep >= 0).forEach((t) => {
      const no = document.createElement("span"); no.className = "tile__no"; no.textContent = String(t.keep + 1).padStart(2, "0"); t.el.appendChild(no);
    });
  };

  const finalRect = (k) => { const s = L.S[k]; const w = L.W * s[2]; return { x: L.W * s[0], y: L.H * s[1], w, h: w * 1.3, rot: s[3], speed: s[4] }; };
  const insetOf = (r) => `inset(${r.y}px ${L.W - r.x - r.w}px ${L.H - r.y - r.h}px ${r.x}px)`;

  /* ---------------- 최종 상태 바로 적용 (인트로 생략 · 리사이즈) ---------------- */
  const placeFinal = () => {
    tiles.forEach((t) => {
      t.el.getAnimations().forEach((a) => a.cancel());
      if (t.keep >= 0) {
        const f = finalRect(t.keep);
        Object.assign(t.el.style, { left: f.x + "px", top: f.y + "px", width: f.w + "px", height: f.h + "px", transform: `rotate(${f.rot}deg)`, clipPath: "inset(0)", opacity: 1 });
        t.speed = f.speed;
      } else t.el.style.display = "none";
    });
    [shot, band, wordmark, ...parts.map((p) => p.querySelector("img")), ...parts].forEach((e) => e.getAnimations().forEach((a) => a.cancel()));
    band.style.clipPath = "inset(0)";
    shot.style.clipPath = "none";
    parts.forEach((p) => { p.style.opacity = 1; });
    html.classList.add("is-intro-done");
    html.classList.remove("is-intro");
    done = true;
    onScroll();
  };

  /* ---------------- 인트로 ---------------- */
  let done = false;
  const EO = "cubic-bezier(.16,1,.3,1)";       // 강하게 시작해 부드럽게 멈춤
  const EI = "cubic-bezier(.7,0,.84,0)";        // 점점 빨라지며 빠져나감
  const intro = () => {
    if (reduce) { placeFinal(); return; }
    html.classList.add("is-intro");
    window.scrollTo(0, 0);
    const B = tiles.find((t) => t.breaker);

    // ① 격자 등장 : 위에서부터 한 줄씩 잘려 들어옴
    tiles.forEach((t) => t.el.animate([{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
      { duration: 480, delay: t.r * 70 + t.c * 18, easing: EO, fill: "forwards" }));

    // ② 하나의 패턴이 색을 되찾고 배열을 벗어남
    const bx = L.W * .035, by = -L.H * .05;
    setTimeout(() => B.el.classList.add("is-pop"), 620);
    B.el.style.zIndex = 5;
    B.el.animate([{ transform: "none" }, { transform: `translate(${bx}px, ${by}px) rotate(-9deg) scale(1.22)` }],
      { duration: 700, delay: 650, easing: EO, fill: "forwards" });

    // ③ 밀려나는 주변 타일 (거리에 따라 늦게, 약하게)
    tiles.forEach((t) => {
      if (t.breaker) return;
      const dx = t.cx - B.cx, dy = t.cy - B.cy, d = Math.hypot(dx, dy) || 1;
      const f = Math.exp(-d / (L.W * .28));
      const push = L.W * .07 * f + 10;
      const rot = ((t.i * 37) % 29 - 14) * (.35 + f);
      t.px = dx / d * push; t.py = dy / d * push; t.rot = rot;
      t.el.animate([{ transform: "none" }, { transform: `translate(${t.px}px, ${t.py}px) rotate(${rot}deg)` }],
        { duration: 760, delay: 880 + d * .45, easing: EO, fill: "forwards" });
      if ((t.i % 3 === 0 && f > .25) || t.keep % 2 === 0) setTimeout(() => t.el.classList.add("is-pop"), 950 + d * .45);
    });

    // ④ 틀이 무너짐 : 남는 6장은 포스터 위치로, 나머지는 화면 밖으로
    setTimeout(() => {
      if (done) return;
      tiles.forEach((t) => {
        if (t.breaker) return;
        const cur = `translate(${t.px}px, ${t.py}px) rotate(${t.rot}deg)`;
        if (t.keep >= 0) {
          const f = finalRect(t.keep);
          t.speed = f.speed;
          t.el.getAnimations().forEach((a) => a.cancel());
          t.el.style.clipPath = "inset(0)";
          t.el.animate([
            { left: t.x + t.px + "px", top: t.y + t.py + "px", width: L.cw + "px", height: L.ch + "px", transform: `rotate(${t.rot}deg)` },
            { left: f.x + "px", top: f.y + "px", width: f.w + "px", height: f.h + "px", transform: `rotate(${f.rot}deg)` },
          ], { duration: 900, delay: (t.keep * 40), easing: EO, fill: "forwards" });
        } else {
          const dx = t.cx - L.W / 2, dy = t.cy - L.H / 2, d = Math.hypot(dx, dy) || 1;
          const far = Math.max(L.W, L.H) * 1.1;
          t.el.animate([{ transform: cur, opacity: 1 }, { transform: `translate(${t.px + dx / d * far}px, ${t.py + dy / d * far}px) rotate(${t.rot * 3}deg)`, opacity: 1 }],
            { duration: 650, delay: (1 - d / L.W) * 160, easing: EI, fill: "forwards" });
        }
      });
      // 벗어난 패턴 → 화보로 펼쳐짐 (화보 상자는 최종 위치에 두고, 벗어난 타일 자리부터 잘라서 엶)
      onBox(0);
      const r = B.el.getBoundingClientRect();
      const S = L.shotR;
      const from = `inset(${r.top - S.y}px ${S.x + S.w - r.right}px ${S.y + S.h - r.bottom}px ${r.left - S.x}px)`;
      shot.style.clipPath = from;
      const a = shot.animate([{ clipPath: from }, { clipPath: "inset(0px 0px 0px 0px)" }],
        { duration: 950, easing: EO, fill: "forwards" });
      shotImg.animate([{ transform: "scale(1.35)" }, { transform: "scale(1.06)" }], { duration: 1300, easing: EO, fill: "forwards" });
      B.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, delay: 120, fill: "forwards" });
      a.onfinish = () => { shot.style.clipPath = "none"; a.cancel(); onBox(0); };
      // 워드마크 띠
      band.animate([{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 800, delay: 200, easing: EO, fill: "forwards" });
      wordmark.animate([{ transform: "translateX(38%)" }, { transform: "translateX(0)" }], { duration: 1200, delay: 200, easing: EO, fill: "forwards" });
    }, 1700);

    // ⑤ 캠페인 로고 : 조각마다 다른 방향에서 잘려 들어옴 (기울어진 틀 → 제자리)
    const DIRS = [["inset(0 100% 0 0)", "-16%", "0", -10], ["inset(100% 0 0 0)", "0", "22%", 8], ["inset(0 0 100% 0)", "0", "-22%", -8], ["inset(0 0 0 100%)", "16%", "0", 10]];
    parts.forEach((p, i) => {
      const [clip, tx, ty, sk] = DIRS[i % 4];
      const star = p.dataset.part === "star";
      p.style.opacity = 1;
      p.animate(star
        ? [{ transform: "rotate(-120deg) scale(.3)", clipPath: "inset(0)" , opacity: 0 }, { transform: "rotate(14deg) scale(1.15)", opacity: 1, offset: .7 }, { transform: "none", clipPath: "inset(0)", opacity: 1 }]
        : [{ clipPath: clip, transform: `translate(${tx}, ${ty}) skewX(${sk}deg)` }, { clipPath: "inset(0 0 0 0)", transform: "none" }],
        { duration: star ? 650 : 560, delay: 2300 + (star ? 700 : i * 55), easing: EO, fill: "backwards" });
    });

    setTimeout(() => { if (done) return; html.classList.add("is-intro-done"); html.classList.remove("is-intro"); done = true; onScroll(); }, 3450);
  };

  /* 화보 상자 : e=0 최종 포스터 위치 → e=1 화면 전체 */
  const onBox = (e) => {
    const r = L.shotR;
    const x = r.x * (1 - e), y = r.y * (1 - e), w = r.w + (L.W - r.w) * e, h = r.h + (L.H - r.h) * e;
    Object.assign(shot.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" });
  };

  /* ---------------- 스크롤 ---------------- */
  const onScroll = () => {
    if (!done) return;
    const top = hero.getBoundingClientRect().top;
    const p = clamp(-top / Math.max(1, hero.offsetHeight - L.H));
    // 타이틀 : 빠르게 위로 빠짐
    title.style.transform = `translate3d(0, ${-p * 1.25 * L.H}px, 0) rotate(${-p * 5}deg)`;
    // 워드마크 띠 : 느리게 옆으로
    band.style.transform = `translate3d(0, ${p * .25 * L.H}px, 0)`;
    wordmark.style.translate = `${-p * 35}vw 0`;
    // 타일 : 각자 다른 속도로 위로
    tiles.forEach((t) => { if (t.keep >= 0) t.el.style.translate = `0 ${-p * (t.speed || 1) * L.H}px`; });
    // 화보 : 마스크가 열리며 전체 화면으로
    onBox(smooth(clamp(p / .55)));
    shotImg.style.translate = `0 ${-p * 6}%`;
    // UI 흐려짐
    ui.style.setProperty("--ui", (1 - clamp(p * 5)).toFixed(3));
    ui.style.opacity = (1 - clamp(p * 5)).toFixed(3);
    // 잉크색 막이 아래에서 올라와 다음 섹션(01 캠페인 로고)과 이어짐
    const k = smooth(clamp((p - .62) / .33));
    ink.style.clipPath = `inset(${(1 - k) * 100}% 0 0 0)`;
  };
  let ticking = false;
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); } }, { passive: true });
  let rt;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => { const old = L; L = layout(); if (old.grid.cols !== L.grid.cols) build(); if (done) placeFinal(); }, 150);
  });

  /* ---------------- 시작 : 핵심 이미지만 먼저 불러오고 인트로 ---------------- */
  build();
  const need = [BASE[0], BREAKER[0], ...POPS.map((p) => p[0]), "photo-01"].filter((v, i, a) => a.indexOf(v) === i);
  let left = need.length, started = false;
  const go = () => { if (started) return; started = true; intro(); };
  need.forEach((n) => { const im = new Image(); im.onload = im.onerror = () => { if (--left === 0) go(); }; im.src = `assets/images/${n}.jpg`; });
  setTimeout(go, 2500);
  // 인트로 중 클릭하면 바로 완성 화면으로
  hero.addEventListener("click", () => { if (!done && started) placeFinal(); });
})();
