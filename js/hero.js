/* ==========================================================================
   첫 화면 인터랙션
   1) 레터링 조각(.hp) 이 날아와 조립 → 다 모이면 물결처럼 흔들림 (클릭하면 다시)
   2) 마우스를 움직이면 캠페인 사진이 커서를 따라 튀어나왔다 사라짐
   3) 노란 별이 마우스 반대 방향으로 떠다님 (깊이감)
   ========================================================================== */
(() => {
  "use strict";
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lettering = hero.querySelector(".hero__lettering");
  const parts = [...hero.querySelectorAll(".hp")];

  /* 1) 조립 ------------------------------------------------------------- */
  const PLAN = { too: [0, "drop"], b1: [300, "pop"], o: [380, "pop"], l: [460, "pop"], d1: [540, "pop"], to: [780, "swing"], b2: [980, "rise"], len: [1060, "rise"], d2: [1140, "rise"], in: [1220, "rise"], dot: [1500, "bounce"], star: [1700, "spin"] };
  const KF = {
    drop:   [{ transform: "translateY(-160%) rotate(-10deg)" }, { transform: "translateY(6%) scale(1.06,.9)", offset: .55 }, { transform: "translateY(-3%) scale(.97,1.04)", offset: .75 }, { transform: "none" }],
    pop:    [{ transform: "scale(0) rotate(-30deg)" }, { transform: "scale(1.2) rotate(8deg)", offset: .6 }, { transform: "scale(.95) rotate(-2deg)", offset: .8 }, { transform: "none" }],
    swing:  [{ transform: "translateX(-180%) rotate(-40deg)" }, { transform: "translateX(8%) rotate(10deg)", offset: .6 }, { transform: "translateX(-3%) rotate(-4deg)", offset: .8 }, { transform: "none" }],
    rise:   [{ transform: "translateY(160%) scale(.8,1.2)" }, { transform: "translateY(-10%) scale(1.04,.94)", offset: .6 }, { transform: "none" }],
    bounce: [{ transform: "translateY(-600%)" }, { transform: "translateY(0) scale(1.3,.7)", offset: .45 }, { transform: "translateY(-140%) scale(.9,1.1)", offset: .65 }, { transform: "translateY(0) scale(1.12,.9)", offset: .82 }, { transform: "none" }],
    spin:   [{ transform: "scale(0) rotate(-540deg)" }, { transform: "scale(1.35) rotate(20deg)", offset: .7 }, { transform: "none" }],
  };
  const DUR = { drop: 950, pop: 640, swing: 780, rise: 720, bounce: 950, spin: 1050 };
  let anims = [], idleT;

  const assemble = (first) => {
    clearTimeout(idleT);
    hero.classList.remove("is-idle");
    anims.forEach((a) => a.cancel());
    if (reduce) { hero.classList.add("is-idle"); return; }
    const base = first ? 450 : 0;
    anims = parts.map((p) => {
      const [delay, kind] = PLAN[p.dataset.part] || [0, "pop"];
      return p.animate(KF[kind], { duration: DUR[kind], delay: base + delay, easing: "cubic-bezier(.22,.8,.2,1)", fill: "backwards" });
    });
    const end = Math.max(...anims.map((a) => a.effect.getTiming().delay + a.effect.getTiming().duration));
    idleT = setTimeout(() => hero.classList.add("is-idle"), end);
  };
  assemble(true);
  lettering?.addEventListener("click", () => { assemble(false); burst(); });

  /* 2) 커서 이미지 트레일 ------------------------------------------------- */
  const trail = hero.querySelector(".hero__trail");
  const SRC = ["poster-01", "feed-02", "photo-01", "feed-06", "poster-03", "feed-08", "photo-04", "kv-ball", "feed-01", "photo-02", "poster-02", "feed-04"]
    .map((n) => `assets/images/${n}.jpg`);
  SRC.forEach((src) => { const i = new Image(); i.src = src; }); // 미리 불러오기
  let si = 0, lx = null, ly = null;

  const spawn = (x, y, big) => {
    const img = document.createElement("img");
    img.src = SRC[si++ % SRC.length];
    img.alt = "";
    const w = (big ? 200 : 150) + Math.random() * 70;
    img.style.width = w + "px";
    img.style.left = x + "px";
    img.style.top = y + "px";
    trail.appendChild(img);
    const rot = (Math.random() - .5) * 24;
    const a = img.animate([
      { transform: `translate(-50%,-50%) scale(.2) rotate(${rot * 2}deg)`, opacity: 0 },
      { transform: `translate(-50%,-50%) scale(1.06) rotate(${rot}deg)`, opacity: 1, offset: .18 },
      { transform: `translate(-50%,-50%) scale(1) rotate(${rot}deg)`, opacity: 1, offset: .6 },
      { transform: `translate(-50%,-30%) scale(.7) rotate(${rot * 1.6}deg)`, opacity: 0 },
    ], { duration: 1500, easing: "cubic-bezier(.22,.8,.2,1)" });
    a.onfinish = () => img.remove();
    while (trail.children.length > 14) trail.firstChild.remove();
  };
  const burst = () => {
    if (reduce) return;
    const r = hero.getBoundingClientRect();
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      setTimeout(() => spawn(r.width / 2 + Math.cos(ang) * r.width * .3, r.height / 2 + Math.sin(ang) * r.height * .3, true), i * 70);
    }
  };

  /* 3) 별 패럴랙스 -------------------------------------------------------- */
  const stars = [...hero.querySelectorAll(".hero__stars img")];
  const hl = hero.querySelector(".hl");
  let tx = 0, ty = 0, x = 0, y = 0, raf = null;
  const loop = () => {
    x += (tx - x) * .06; y += (ty - y) * .06;
    stars.forEach((s) => { const d = parseFloat(s.style.getPropertyValue("--d")) || 1; s.style.translate = `${-x * 60 * d}px ${-y * 50 * d}px`; });
    // 레터링 기울기 + 안쪽 사진 패럴랙스
    if (hl) { hl.style.transform = `perspective(1200px) rotateY(${x * 9}deg) rotateX(${-y * 7}deg) translate3d(${x * 14}px, ${y * 10}px, 0)`; hl.style.setProperty("--mx", `${-x * 26}px`); hl.style.setProperty("--my", `${-y * 26}px`); }
    raf = Math.abs(tx - x) + Math.abs(ty - y) > .001 ? requestAnimationFrame(loop) : null;
  };

  if (!reduce) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      const px = e.clientX - r.left, py = e.clientY - r.top;
      tx = px / r.width * 2 - 1; ty = py / r.height * 2 - 1;
      if (!raf) raf = requestAnimationFrame(loop);
      if (lx === null) { lx = px; ly = py; return; }
      if (Math.hypot(px - lx, py - ly) > (e.pointerType === "mouse" ? 110 : 70)) { spawn(px, py); lx = px; ly = py; }
    });
    hero.addEventListener("pointerleave", () => { tx = 0; ty = 0; lx = ly = null; if (!raf) raf = requestAnimationFrame(loop); });
  }
})();
