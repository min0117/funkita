/* ==========================================================================
   MAIN — 파도가 밀려들어옴 (로고 모션과 같은 '물' 언어)
   ① 0.0s  아이보리 화면 아래에서 블루 물결이 먼저 밀려옴
   ② 0.15s 그 뒤를 따라 웨이브 원단(캠페인 패턴)이 물결치는 수면을 그리며 화면을 채움
   ③ 1.5s  흰 레터링이 아래부터 물처럼 차오름
   ④ 2.55s 다 차면 노란 별이 회전하며 생김
   클릭하면 바로 완성 화면. 스크롤 연출 없음 (메인은 포스터 한 장)
   ========================================================================== */
(() => {
  "use strict";
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const html = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s) => hero.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOut = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const fill = $(".hero__fill");
  const hl = $(".hero__title .hl");
  const parts = [...hero.querySelectorAll(".hp")];
  const star = parts.find((p) => p.dataset.part === "star");
  const lanes = $(".hero__lanes");
  if (lanes) lanes.style.display = "none";

  // 원단 이미지 (가로 화면은 와이드)
  const pickImg = () => "hero-c";
  /* 사진 배치 : 인물 머리가 화면 위에서 약 20% 지점에 오도록 (원본 3072×2211, 머리 y≈569) */
  const setImg = () => {
    // 전신 + 다이빙대가 보이도록 사진 아래쪽을 화면 아래에 맞추고, 손끝(y≈523)~바닥이 화면 92%에 들어오게
    const W = window.innerWidth, H = window.innerHeight, iw = 3072, ih = 2211, top = 523, cx = .655;
    const land = W > H;
    let sc = Math.max(W / iw, H / ih, (H * .92) / (ih - top));
    let oy = H - ih * sc;
    if (oy + top * sc < H * .03) oy = H * .03 - top * sc;   // 낮은 화면에선 손끝·머리가 잘리지 않게
    const ox = Math.min(0, Math.max(W - iw * sc, W * (land ? .68 : .55) - iw * cx * sc));
    Object.assign(fill.style, { backgroundImage: `url(assets/images/${pickImg()}.jpg?v=hq5)`, backgroundSize: `${iw * sc}px ${ih * sc}px`, backgroundPosition: `${ox}px ${oy}px` });
  };

  setImg();

  // 앞서 밀려오는 블루 물결 레이어
  const sea = document.createElement("div");
  sea.className = "hero__sea";
  fill.parentNode.insertBefore(sea, fill);

  /* 물결 수면 polygon — level: 수면 높이(0=맨 위, 1=맨 아래), amp: 진폭(px), ph: 위상 */
  const wave = (W, H, level, amp, ph, wl, n = 48) => {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * W;
      const y = level * H + amp * Math.sin((x / wl) * Math.PI * 2 + ph) + amp * .35 * Math.sin((x / (wl * .43)) * Math.PI * 2 - ph * 1.7);
      pts.push(`${x.toFixed(1)}px ${y.toFixed(1)}px`);
    }
    pts.push(`${W}px ${H + 2}px`, `0px ${H + 2}px`);
    return `polygon(${pts.join(",")})`;
  };

  let done = false, raf = 0, t0 = 0, starT = 0;
  const T = { sea: [0, 1900], fab: [200, 1900], let: [1500, 1150], star: 2550, end: 3300 };

  const placeFinal = () => {
    cancelAnimationFrame(raf);
    clearTimeout(starT);
    done = true;
    fill.style.clipPath = "none";
    sea.style.clipPath = "none";
    hl.style.clipPath = "none";
    parts.forEach((p) => { p.style.opacity = 1; });
    if (star) star.style.visibility = "";
    html.classList.add("is-intro-done");
    html.classList.remove("is-intro");
  };

  const frame = (now) => {
    if (done) return;
    const t = now - t0;
    const W = window.innerWidth, H = window.innerHeight;
    const wl = Math.max(W * .55, 420);
    // ①② 바다 → 원단 : 수면이 아래에서 위로, 진폭은 점점 잦아듦
    const lv = (start, dur) => {
      const k = clamp((t - start) / dur);
      return { k, level: 1.04 - 1.16 * easeOut(k) };
    };
    const s = lv(...T.sea), f = lv(...T.fab);
    sea.style.clipPath = wave(W, H, s.level, H * .05 * (1 - s.k * .85), t / 260, wl * 1.15);
    fill.style.clipPath = wave(W, H, f.level, H * .045 * (1 - f.k * .9), t / 300 + 1.4, wl);
    // ③ 레터링 : 흰 글씨가 물처럼 차오름 (레터링 박스 기준)
    const lk = clamp((t - T.let[0]) / T.let[1]);
    if (lk > 0) {
      const bw = hl.offsetWidth, bh = hl.offsetHeight;
      hl.style.clipPath = wave(bw, bh, 1.06 - 1.2 * easeInOut(lk), bh * .035 * (1 - lk * .6), t / 180, bw * .45, 36);
    }
    if (t >= T.end) { placeFinal(); return; }
    raf = requestAnimationFrame(frame);
  };

  const intro = () => {
    if (reduce) { placeFinal(); return; }
    html.classList.add("is-intro");
    window.scrollTo(0, 0);
    hl.style.clipPath = "polygon(0 100%, 100% 100%, 100% 100%, 0 100%)";
    parts.forEach((p) => { p.style.opacity = 1; });
    if (star) {
      star.style.visibility = "hidden";
      starT = setTimeout(() => {
        star.style.visibility = "";
        star.animate([
          { transform: "scale(0) rotate(-540deg)", opacity: 0 },
          { transform: "scale(1.35) rotate(20deg)", opacity: 1, offset: .7 },
          { transform: "none", opacity: 1 },
        ], { duration: 750, easing: "cubic-bezier(.22,.8,.2,1)" });
      }, T.star);
    }
    t0 = performance.now();
    raf = requestAnimationFrame(frame);
  };

  window.addEventListener("resize", setImg);
  hero.addEventListener("click", () => { if (!done) placeFinal(); });

  // 원단 이미지를 먼저 불러온 뒤 시작
  let started = false;
  const go = () => { if (!started) { started = true; intro(); } };
  const im = new Image();
  im.onload = im.onerror = go;
  im.src = `assets/images/${pickImg()}.jpg?v=hq5`;
  setTimeout(go, 2500);
})();
