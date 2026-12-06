/* ==========================================================================
   첫 화면 — "Dive into the pool"
   1) 로딩 : 이미지를 불러오며 000 → 100, 끝나면 화면이 위아래로 열림
   2) 3D 필드 : 캠페인 이미지(WORKS)가 깊이 다른 위치에서 계속 다가옴
      마우스 = 시점 회전 / 스크롤 = 속도가 빨라지며 이미지 사이로 다이브
   3) 레터링 : 흰색 조각 12개가 날아와 조립 → 물결처럼 흔들림 · 클릭하면 다시
   ========================================================================== */
(() => {
  "use strict";
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = () => window.innerWidth <= 760;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* 이미지 목록 [파일명, 가로/세로 비율] — assets/images/thumbs 의 작은 이미지 사용 */
  const WORKS = [["poster-01",.752],["poster-02",.752],["poster-03",.752],["feed-01",.719],["feed-02",.719],["feed-03",.719],["feed-04",.719],["feed-05",.719],["feed-06",.719],["feed-07",.719],["feed-08",.719],["feed-09",.719],["photo-01",.683],["photo-02",1.765],["photo-03",1.765],["photo-04",1.591],["photo-05",.84],["kv-drum",1.2],["kv-ball",1],["kv-megaphone",1],["kv-sunglasses",1.094],["kv-sticks",1],["kv-drum-close",.979],["pkg-set",1.333],["pkg-towel",.8],["pkg-bottle",.8],["pkg-cap-keyring",1.25],["mockup-shoppingbag",.8],["mockup-billboard",1.5],["mockup-busstop",1.5],["mockup-shopwindow",1.5],["mockup-pool",1.5],["offline-popup",1.772],["offline-goods",1.338],["offline-photobooth",1.78],["offline-event",1.5],["story-01",.56],["story-02",.56],["story-03",.56],["web-pc",1.78]];

  /* ---------------- 3D 필드 만들기 ---------------- */
  const field = hero.querySelector(".hero__field");
  const DEPTH = 5200, NEAR = 600;          // 가장 먼 곳 / 가장 가까운 곳 (px)
  // 섞어서 배치 (같은 종류가 붙지 않도록)
  // 정돈 : 대표 이미지 18장만 사용
  const PICK = ["poster-01","feed-02","photo-01","pkg-set","mockup-billboard","poster-02","feed-08","photo-04","offline-popup","feed-05","kv-ball","poster-03","photo-02","mockup-shoppingbag","feed-01","pkg-towel","offline-event","story-02"];
  const list = PICK.map((n) => WORKS.find((w) => w[0] === n)).filter(Boolean);
  const cards = list.map(([name, ratio], i) => {
    const el = document.createElement("figure");
    el.className = "card";
    const img = document.createElement("img");
    img.src = `assets/images/thumbs/${name}.jpg`;
    img.alt = "";
    img.decoding = "async";
    el.appendChild(img);
    field.appendChild(el);
    // 화면 가운데(레터링 자리)를 살짝 비워 두고 둘레에 배치
    const ang = i * 2.39996;                      // 황금각으로 고르게 퍼뜨림
    const rad = .62 + ((i * 37) % 100) / 100 * .38;   // 가운데(레터링 자리)는 비움
    const base = ratio >= 1 ? 260 : 190;
    return { el, ratio, w: base * (.8 + ((i * 53) % 40) / 100), ax: Math.cos(ang) * rad, ay: Math.sin(ang) * rad, z: -DEPTH + (i / list.length) * (DEPTH + NEAR) };
  });
  const layout = () => {
    const W = window.innerWidth, H = window.innerHeight, k = mobile() ? .55 : 1;
    cards.forEach((c) => {
      c.x = c.ax * W * .62; c.y = c.ay * H * .62;
      c.el.style.width = c.w * k + "px";
      c.el.style.height = (c.w * k) / c.ratio + "px";
      c.el.style.marginLeft = -(c.w * k) / 2 + "px";
      c.el.style.marginTop = -(c.w * k) / c.ratio / 2 + "px";
    });
  };
  layout();
  window.addEventListener("resize", layout);

  /* ---------------- 루프 : 이동 · 마우스 · 스크롤 ---------------- */
  const hl = hero.querySelector(".hl");
  const stars = [...hero.querySelectorAll(".hero__stars img")];
  let tx = 0, ty = 0, mx = 0, my = 0, visible = true, last = performance.now();
  let px = -9999, py = -9999;                       // 마우스 화면 좌표
  let autoT = 0, autoIdx = -1;                      // 마우스가 없을 때 하나씩 저절로 살아남
  const hasMouse = window.matchMedia("(hover: hover)").matches;

  const frame = (now) => {
    const dt = Math.min(50, now - last); last = now;
    if (visible) {
      const p = parseFloat(getComputedStyle(hero).getPropertyValue("--p")) || 0;
      mx += (tx - mx) * .05; my += (ty - my) * .05;
      const speed = (reduce ? 0 : .045) + p * p * 3.2;   // px/ms
      field.style.transform = `rotateY(${mx * 6}deg) rotateX(${-my * 5}deg)`;
      cards.forEach((c) => {
        c.z += speed * dt;
        if (c.z > NEAR) c.z -= DEPTH + NEAR;
        const near = clamp((NEAR - c.z) / 500);         // 너무 가까우면 사라짐
        const far = clamp((c.z + DEPTH) / 1400);        // 멀리서 서서히 나타남
        c.el.style.opacity = (near * far * .9).toFixed(3);
        c.el.style.transform = `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px, ${c.z.toFixed(1)}px)`;
      });
      // TOO BOLD TO BLEND IN : 물빛에 섞여 있던 이미지가 마우스 가까이에서 제 색으로 살아남
      if (hasMouse) {
        cards.forEach((c) => {
          const r = c.el.getBoundingClientRect();
          const d = Math.hypot(r.left + r.width / 2 - px, r.top + r.height / 2 - py);
          c.el.classList.toggle("is-bold", d < Math.max(160, r.width * .75));
        });
      } else if (now - autoT > 1400) {
        autoT = now;
        if (autoIdx >= 0) cards[autoIdx].el.classList.remove("is-bold");
        const vis = cards.map((c, i) => [i, parseFloat(c.el.style.opacity)]).filter((x) => x[1] > .5);
        if (vis.length) { autoIdx = vis[Math.floor(Math.random() * vis.length)][0]; cards[autoIdx].el.classList.add("is-bold"); }
      }
      // 팝업 스토어 입구 : 다이브 후반에 멀리서 다가와 화면을 채움
      if (portal) {
        const q = clamp((p - .18) / .62);
        const e = q * q * (3 - 2 * q);
        portal.style.setProperty("--q", e.toFixed(4));
        portal.style.opacity = clamp((p - .14) * 6).toFixed(3);
      }
      stars.forEach((s) => { const d = parseFloat(s.style.getPropertyValue("--d")) || 1; s.style.translate = `${-mx * 60 * d}px ${-my * 50 * d}px`; });
      if (hl) hl.style.transform = `perspective(1200px) rotateY(${mx * 5}deg) rotateX(${-my * 4}deg)`;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  if ("IntersectionObserver" in window) new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(hero);

  const portal = hero.querySelector(".hero__portal");
  hero.addEventListener("pointermove", (e) => {
    px = e.clientX; py = e.clientY;
    const r = hero.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width * 2 - 1;
    ty = (e.clientY - r.top) / window.innerHeight * 2 - 1;
  });
  hero.addEventListener("pointerleave", () => { tx = 0; ty = 0; px = py = -9999; });
  if (!reduce && window.DeviceOrientationEvent) {
    window.addEventListener("deviceorientation", (e) => {
      if (e.gamma == null) return;
      tx = clamp(e.gamma / 30, -1, 1); ty = clamp((e.beta - 45) / 30, -1, 1);
    });
  }

  /* ---------------- 레터링 조립 ---------------- */
  const parts = [...hero.querySelectorAll(".hp")];
  const PLAN = { too: [0, "drop"], b1: [300, "pop"], o: [380, "pop"], l: [460, "pop"], d1: [540, "pop"], to: [780, "swing"], b2: [980, "rise"], len: [1060, "rise"], d2: [1140, "rise"], in: [1220, "rise"], dot: [1500, "bounce"], star: [1700, "spin"] };
  const KF = {
    drop:   [{ transform: "translateY(-160%) rotate(-10deg)", opacity: 0 }, { transform: "translateY(6%) scale(1.06,.9)", opacity: 1, offset: .55 }, { transform: "translateY(-3%) scale(.97,1.04)", offset: .75 }, { transform: "none", opacity: 1 }],
    pop:    [{ transform: "scale(0) rotate(-30deg)", opacity: 0 }, { transform: "scale(1.2) rotate(8deg)", opacity: 1, offset: .6 }, { transform: "scale(.95) rotate(-2deg)", offset: .8 }, { transform: "none", opacity: 1 }],
    swing:  [{ transform: "translateX(-180%) rotate(-40deg)", opacity: 0 }, { transform: "translateX(8%) rotate(10deg)", opacity: 1, offset: .6 }, { transform: "translateX(-3%) rotate(-4deg)", offset: .8 }, { transform: "none", opacity: 1 }],
    rise:   [{ transform: "translateY(160%) scale(.8,1.2)", opacity: 0 }, { transform: "translateY(-10%) scale(1.04,.94)", opacity: 1, offset: .6 }, { transform: "none", opacity: 1 }],
    bounce: [{ transform: "translateY(-600%)", opacity: 0 }, { transform: "translateY(0) scale(1.3,.7)", opacity: 1, offset: .45 }, { transform: "translateY(-140%) scale(.9,1.1)", offset: .65 }, { transform: "translateY(0) scale(1.12,.9)", offset: .82 }, { transform: "none", opacity: 1 }],
    spin:   [{ transform: "scale(0) rotate(-540deg)", opacity: 0 }, { transform: "scale(1.35) rotate(20deg)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }],
  };
  const DUR = { drop: 950, pop: 640, swing: 780, rise: 720, bounce: 950, spin: 1050 };
  let anims = [], idleT;
  const assemble = (delay0 = 0) => {
    clearTimeout(idleT);
    hero.classList.remove("is-idle");
    anims.forEach((a) => a.cancel());
    if (reduce) { hero.classList.add("is-idle"); return; }
    anims = parts.map((p) => {
      const [d, kind] = PLAN[p.dataset.part] || [0, "pop"];
      return p.animate(KF[kind], { duration: DUR[kind], delay: delay0 + d, easing: "cubic-bezier(.22,.8,.2,1)", fill: "backwards" });
    });
    const end = Math.max(...anims.map((a) => a.effect.getTiming().delay + a.effect.getTiming().duration));
    idleT = setTimeout(() => hero.classList.add("is-idle"), end);
  };
  hero.querySelector(".hero__lettering")?.addEventListener("click", () => assemble(0));

  /* ---------------- 로딩 화면 ---------------- */
  const loader = document.querySelector(".loader");
  const countEl = loader?.querySelector(".loader__count span");
  const imgs = [...field.querySelectorAll("img"), ...hero.querySelectorAll(".hp img")];
  let loaded = 0, shown = 0, done = false;
  const t0 = performance.now();
  const MIN = reduce ? 0 : 1300;              // 최소 노출 시간
  const tick = () => {
    if (done) return;
    const target = Math.min(loaded / imgs.length, (performance.now() - t0) / MIN);
    shown += (target * 100 - shown) * .12;
    if (countEl) countEl.textContent = String(Math.round(shown)).padStart(3, "0");
    if (target >= 1 && shown > 99.4) return finish();
    requestAnimationFrame(tick);
  };
  const finish = () => {
    if (done) return; done = true;
    if (countEl) countEl.textContent = "100";
    document.documentElement.classList.add("is-loaded");
    assemble(reduce ? 0 : 500);
    setTimeout(() => loader?.remove(), 1600);
  };
  imgs.forEach((img) => {
    if (img.complete) loaded++;
    else { img.addEventListener("load", () => loaded++, { once: true }); img.addEventListener("error", () => loaded++, { once: true }); }
  });
  if (!loader) finish(); else { requestAnimationFrame(tick); setTimeout(finish, 6000); } // 6초가 지나면 그냥 열기
})();
