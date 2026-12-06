/* ==========================================================================
   MAIN — THE ODD ONE OUT
   ① 0.0s  똑같은 무채색 데이지 패턴 레인이 위에서부터 줄지어 내려옴 (= 섞여 있는 상태)
   ② 0.8s  레인 하나가 원래 색(웨이브 패턴)을 되찾고 줄을 이탈해 위로 튀어나감
           주변 레인은 그 힘에 밀려 살짝 출렁임
   ③ 1.45s 나머지 레인은 아래로 빠지고, 오른쪽 3개는 각자의 패턴 스와치로 색을 되찾음
           이탈한 패턴은 줌아웃되며 그 패턴을 입은 캠페인 화보로 펼쳐짐
   ④ 2.0s  TOO BOLD TO BLEND IN. 조각이 화면 밖에서 각자 다른 방향으로 날아 들어옴
   스크롤 : 레터링 조각이 화면 경계를 넘어 흩어짐 → 화보가 전체 화면으로 → 블루 레인이 차오름
   모바일 : 포스터 한 장으로 고정 (스크롤 연출 없음)
   ========================================================================== */
(() => {
  "use strict";
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const html = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s) => hero.querySelector(s);
  const $$ = (s) => [...hero.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (t) => t * t * (3 - 2 * t);
  const IMG = (n) => `url(assets/images/${n}.jpg)`;
  const EO = "cubic-bezier(.16,1,.3,1)";
  const EI = "cubic-bezier(.7,0,.84,0)";

  /* 패턴 [이미지, 위치, 크기(레인 높이 기준)] */
  const BASE = ["fabric-daisy", "50% 50%", "auto 100%"];                 // 모두 같은 데이지 → 무채색
  const BREAK = ["fabric-wave", "40% 50%", "auto 100%"];                // 줄을 이탈하는 웨이브
  /* 스와치 [이미지, 위치, 보여줄 원본 높이 비율, 이름] — 원본보다 크게 확대하지 않도록 px 로 계산 */
  const SW = [["fabric-pixel", "50% 45%", .55, "Pixel"], ["fabric-wave", "40% 50%", .55, "Wave"], ["fabric-daisy", "45% 40%", .55, "Daisy"]];

  const lanesBox = $(".hero__lanes");
  const shot = $(".hero__shot");
  const shotImg = $(".hero__shot img");
  const title = $(".hero__title");
  const parts = $$(".hp");
  const ui = $(".hero__ui");
  const next = $(".hero__next");

  /* 스크롤로 흩어질 때 조각별 방향 [x(W), y(H), 회전, 시작 지연] — 화면 밖까지 */
  const FLY = {
    too: [-.55, -.75, -18, 0], star: [.55, -.9, 220, .03], b1: [-.9, .05, -30, .05], o: [-.25, -1.05, 24, .02],
    l: [.08, -1.1, -14, .07], d1: [.7, -.6, 28, .04], to: [-.7, .35, -40, .09], b2: [-.6, .9, 22, .06],
    len: [-.15, 1.0, -12, .1], d2: [.35, 1.05, 30, .08], in: [.85, .55, -24, .05], dot: [1.1, .7, 90, .01],
  };

  /* ---------------- 레이아웃 ---------------- */
  const layout = () => {
    const W = window.innerWidth, H = window.innerHeight;
    const m = W <= 760 || (W <= 1100 && H > W * 1.1);       // 휴대폰 · 세로 태블릿 → 고정 포스터
    const t = !m && W <= 1100;
    const n = m ? 6 : t ? 8 : 10;
    const lw = W / n;
    const shotR = m ? { x: W * .36, y: 0, w: W * .64, h: H * .6 }
                : t ? { x: W * .44, y: 0, w: W * .4, h: H }
                    : { x: W * .5, y: 0, w: W * .34, h: H };
    const sw = m
      ? [0, 1, 2].map((i) => ({ x: 0, y: H * .2 * i, w: W * .36, h: H * .2 }))
      : [0, 1, 2].map((i) => { const x0 = shotR.x + shotR.w; return { x: x0, y: H / 3 * i, w: W - x0, h: H / 3 }; });
    const breaker = m ? 3 : t ? 4 : 6;
    const swLanes = m ? [0, 1, 2] : [n - 3, n - 2, n - 1];
    return { W, H, m, t, n, lw, shotR, sw, breaker, swLanes };
  };
  let L = layout();
  hero.classList.toggle("is-static", L.m);

  /* ---------------- 레인 만들기 ---------------- */
  let lanes = [];
  const build = () => {
    lanesBox.innerHTML = "";
    lanes = [];
    for (let i = 0; i < L.n; i++) {
      const el = document.createElement("div");
      el.className = "lane";
      const k = L.swLanes.indexOf(i);
      const pop = i === L.breaker ? BREAK : k >= 0 ? SW[k] : null;
      el.innerHTML = `<i class="l-base" style="background-image:${IMG(BASE[0])};background-position:${BASE[1]};background-size:${BASE[2]}"></i><i class="l-tint"></i>`
        + (pop ? `<i class="l-pop" style="background-image:${IMG(pop[0])};background-position:${pop[1]};background-size:${k >= 0 ? `auto ${(L.sw[k].h / pop[2]).toFixed(0)}px` : pop[2]}"></i>` : "")
        + (k >= 0 ? `<span class="lane__tag"><b>0${k + 1}</b>${SW[k][3]}</span>` : "");
      lanesBox.appendChild(el);
      lanes.push({ el, i, sw: k, breaker: i === L.breaker });
    }
    // 마지막에 차오르는 블루 레인 (다음 섹션으로 이어짐)
    next.style.clipPath = "polygon(0 100%, 100% 100%, 100% 100%, 0 100%)";
  };
  const laneRect = (i) => ({ x: i * L.lw, y: 0, w: L.lw, h: L.H });
  const setRect = (el, r) => Object.assign(el.style, { left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px" });

  /* ---------------- 최종 포스터 상태 ---------------- */
  let done = false;
  const placeFinal = () => {
    lanes.forEach((l) => {
      l.el.getAnimations().forEach((a) => a.cancel());
      l.el.style.transform = "";
      if (l.sw >= 0) { setRect(l.el, L.sw[l.sw]); l.el.style.clipPath = "inset(0)"; l.el.classList.add("is-pop", "is-swatch"); l.el.style.display = ""; }
      else l.el.style.display = "none";
    });
    [shot, shotImg, ...parts].forEach((e) => e.getAnimations().forEach((a) => a.cancel()));
    setRect(shot, L.shotR);
    shot.style.clipPath = "inset(0)";
    parts.forEach((p) => { p.style.opacity = 1; });
    html.classList.add("is-intro-done");
    html.classList.remove("is-intro");
    done = true;
    onScroll();
  };

  /* ---------------- 인트로 ---------------- */
  const intro = () => {
    if (reduce) { placeFinal(); return; }
    html.classList.add("is-intro");
    window.scrollTo(0, 0);
    lanes.forEach((l) => setRect(l.el, laneRect(l.i)));
    const B = lanes.find((l) => l.breaker);

    // ① 레인이 위에서부터 줄지어 내려옴
    lanes.forEach((l) => l.el.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)" }],
      { duration: 640, delay: l.i * 45, easing: EO, fill: "forwards" }));

    // ② 하나만 색을 되찾고 줄을 이탈 — 주변 레인은 밀려서 출렁임
    const lift = -L.H * .09;
    setTimeout(() => B.el.classList.add("is-pop"), 780);
    B.el.style.zIndex = 4;
    B.el.animate([{ transform: "none" }, { transform: `translateY(${lift}px)` }], { duration: 620, delay: 800, easing: EO, fill: "forwards" });
    lanes.forEach((l) => {
      if (l.breaker) return;
      const d = Math.abs(l.i - L.breaker);
      l.dy = (d % 2 ? 1 : -.4) * L.H * .035 / d;
      l.el.animate([{ transform: "none" }, { transform: `translateY(${l.dy}px)` }], { duration: 700, delay: 880 + d * 50, easing: EO, fill: "forwards" });
    });

    // ③ 틀이 정리됨 : 나머지는 아래로 빠지고, 3개는 스와치로, 이탈한 패턴은 화보로
    setTimeout(() => {
      if (done) return;
      lanes.forEach((l) => {
        if (l.breaker) return;
        const cur = `translateY(${l.dy || 0}px)`;
        l.el.getAnimations().forEach((a) => a.cancel());
        l.el.style.clipPath = "inset(0)";
        if (l.sw >= 0) {
          const f = L.sw[l.sw], r = laneRect(l.i);
          l.el.classList.add("is-swatch");
          l.el.animate([
            { left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + "px", transform: cur },
            { left: f.x + "px", top: f.y + "px", width: f.w + "px", height: f.h + "px", transform: "none" },
          ], { duration: 900, delay: 120 + l.sw * 70, easing: EO, fill: "forwards" });
          setTimeout(() => l.el.classList.add("is-pop"), 260 + l.sw * 110);
        } else {
          l.el.animate([{ transform: cur }, { transform: `translateY(${L.H * 1.05}px)` }],
            { duration: 620, delay: l.i * 38, easing: EI, fill: "forwards" });
        }
      });
      // 이탈한 패턴 자리에서 화보가 열림 (패턴 → 그 패턴을 입은 사람으로 줌아웃)
      setRect(shot, L.shotR);
      const r = laneRect(L.breaker), S = L.shotR;
      const top = Math.max(0, r.y + lift - S.y), bot = Math.max(0, S.y + S.h - (r.y + r.h + lift));
      const from = `inset(${top}px ${S.x + S.w - (r.x + r.w)}px ${bot}px ${r.x - S.x}px)`;
      const a = shot.animate([{ clipPath: from }, { clipPath: "inset(0px 0px 0px 0px)" }], { duration: 1000, easing: EO, fill: "forwards" });
      shotImg.animate([{ transform: "scale(2.4)" }, { transform: "scale(1)" }], { duration: 1500, easing: EO });
      B.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: 140, fill: "forwards" });
      a.onfinish = () => { shot.style.clipPath = "inset(0)"; a.cancel(); };
    }, 1450);

    // ④ 레터링 : 조각마다 화면 밖 다른 방향에서 날아 들어옴
    parts.forEach((p, i) => {
      const f = FLY[p.dataset.part] || [0, 1, 0, 0];
      const star = p.dataset.part === "star";
      p.style.opacity = 1;
      p.animate([
        { transform: `translate(${f[0] * L.W * .9}px, ${f[1] * L.H * .9}px) rotate(${f[2] * (star ? 1 : 1.6)}deg)` },
        { transform: `translate(${-f[0] * 10}px, ${-f[1] * 10}px) rotate(${-f[2] * .08}deg)`, offset: .72 },
        { transform: "none" },
      ], { duration: star ? 1000 : 820, delay: 2000 + (star ? 520 : i * 48), easing: EO, fill: "backwards" });
    });

    setTimeout(() => { if (!done) placeFinal(); }, 3300);
  };

  /* ---------------- 스크롤 ---------------- */
  const onScroll = () => {
    if (!done) return;
    if (L.m) { parts.forEach((p) => { p.style.translate = ""; p.style.rotate = ""; }); return; }
    const top = hero.getBoundingClientRect().top;
    const p = clamp(-top / Math.max(1, hero.offsetHeight - L.H));
    // 레터링 조각 : 각자 다른 방향 · 속도로 화면 경계를 넘어감 (점점 빨라짐)
    parts.forEach((el) => {
      const f = FLY[el.dataset.part] || [0, 1, 0, 0];
      const k = Math.pow(clamp((p - f[3]) / .36), 2);
      el.style.translate = `${(f[0] * L.W * 1.1 * k).toFixed(1)}px ${(f[1] * L.H * 1.1 * k).toFixed(1)}px`;
      el.style.rotate = `${(f[2] * k).toFixed(2)}deg`;
    });
    // 스와치 레인 : 수영 레인처럼 서로 반대 방향으로 흐름
    lanes.forEach((l) => { if (l.sw >= 0) l.el.style.translate = `${(Math.pow(clamp(p / .5), 1.6) * L.W * (.2 + l.sw * .06)).toFixed(1)}px 0`; });
    // 화보 : 화면 가운데로 이동하며 넓어짐 (원본 해상도를 넘지 않는 폭까지만 → 화질 유지)
    const e = smooth(clamp((p - .04) / .5));
    const S = L.shotR;
    const tw = Math.max(S.w, Math.min(L.W * .94, 896 * 1.08 * Math.max(1, L.H / 1312 / .9)));
    setRect(shot, { x: S.x + ((L.W - tw) / 2 - S.x) * e, y: 0, w: S.w + (tw - S.w) * e, h: L.H });
    shotImg.style.translate = `0 ${(-p * 4).toFixed(2)}%`;
    ui.style.opacity = (1 - clamp(p * 6)).toFixed(3);
    shot.style.setProperty("--cap", clamp((p - .5) * 8).toFixed(3));
    // 블루 레인이 하나씩 차오름 → 다음 섹션 배경과 같은 색으로 이어짐
    const pts = ["0 100%"];
    for (let i = 0; i < L.n; i++) {
      const k = smooth(clamp((p - .64 - i * .016) / .2));
      const y = (100 - k * 100).toFixed(2);
      pts.push(`${(i / L.n * 100).toFixed(3)}% ${y}%`, `${((i + 1) / L.n * 100).toFixed(3)}% ${y}%`);
    }
    pts.push("100% 100%");
    next.style.clipPath = `polygon(${pts.join(",")})`;
  };
  let ticking = false;
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); } }, { passive: true });
  let rt;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      const old = L; L = layout();
      hero.classList.toggle("is-static", L.m);
      build();
      if (done) placeFinal();
    }, 150);
  });

  /* ---------------- 시작 : 필요한 이미지만 먼저 불러온 뒤 인트로 ---------------- */
  build();
  const need = [BASE[0], BREAK[0], ...SW.map((s) => s[0])].filter((v, i, a) => a.indexOf(v) === i);
  let left = need.length, started = false;
  const go = () => { if (started) return; started = true; intro(); };
  need.forEach((n) => { const im = new Image(); im.onload = im.onerror = () => { if (--left === 0) go(); }; im.src = `assets/images/${n}.jpg`; });
  setTimeout(go, 2500);
  hero.addEventListener("click", () => { if (!done && started) placeFinal(); });
})();
