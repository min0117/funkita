/* ==========================================================================
   Campaign Logo Motion — TOO BOLD TO BLEND IN.
   레터링을 12조각으로 나눠(assets/images/logo-parts) 순서대로 등장시킨 뒤
   통통 튀는 바운스 + 별 흔들림(원래 로고 모션)을 3.4초마다 반복. 클릭하면 처음부터 다시.
   마크업 : [data-logo-motion] > .lm__stage > .lm__f[data-part] > img
   ========================================================================== */
(() => {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 조각별 등장 방식 [지연(ms), 키프레임 종류]
  const PLAN = {
    too:  [0,    "drop"],
    b1:   [380,  "pop"],
    o:    [470,  "pop"],
    l:    [560,  "pop"],
    d1:   [650,  "pop"],
    to:   [900,  "swing"],
    b2:   [1120, "rise"],
    len:  [1200, "rise"],
    d2:   [1280, "rise"],
    in:   [1360, "rise"],
    dot:  [1650, "bounce"],
    star: [1850, "spin"],
  };
  const KF = {
    drop: [
      { transform: "translateY(-140%) rotate(-8deg)", opacity: 0 },
      { transform: "translateY(6%) scale(1.06, .9)", opacity: 1, offset: .55 },
      { transform: "translateY(-3%) scale(.97, 1.04)", offset: .75 },
      { transform: "none", opacity: 1 },
    ],
    pop: [
      { transform: "scale(0) rotate(-24deg)", opacity: 0 },
      { transform: "scale(1.18) rotate(6deg)", opacity: 1, offset: .6 },
      { transform: "scale(.95) rotate(-2deg)", offset: .8 },
      { transform: "none", opacity: 1 },
    ],
    swing: [
      { transform: "translateX(-120%) rotate(-30deg)", opacity: 0 },
      { transform: "translateX(8%) rotate(10deg)", opacity: 1, offset: .6 },
      { transform: "translateX(-3%) rotate(-4deg)", offset: .8 },
      { transform: "none", opacity: 1 },
    ],
    rise: [
      { transform: "translateY(120%) scale(.8, 1.2)", opacity: 0 },
      { transform: "translateY(-10%) scale(1.04, .94)", opacity: 1, offset: .6 },
      { transform: "none", opacity: 1 },
    ],
    bounce: [
      { transform: "translateY(-420%)", opacity: 0 },
      { transform: "translateY(0) scale(1.3, .7)", opacity: 1, offset: .45 },
      { transform: "translateY(-120%) scale(.9, 1.1)", offset: .65 },
      { transform: "translateY(0) scale(1.12, .9)", offset: .82 },
      { transform: "none", opacity: 1 },
    ],
    spin: [
      { transform: "scale(0) rotate(-540deg)", opacity: 0 },
      { transform: "scale(1.35) rotate(20deg)", opacity: 1, offset: .7 },
      { transform: "none", opacity: 1 },
    ],
  };
  const DUR = { drop: 900, pop: 620, swing: 760, rise: 700, bounce: 900, spin: 1000 };

  function init(root) {
    const parts = [...root.querySelectorAll("[data-part]")];
    // 글자 이미지 + 패턴 레이어를 함께 움직이도록 감싸기
    const imgs = parts.map((p) => {
      const w = document.createElement("span");
      w.className = "lm__in";
      const im = p.querySelector("img");
      p.insertBefore(w, im); w.appendChild(im);
      return w;
    });
    const stage = root.querySelector(".lm__stage");
    let anims = [];

    /* 로고 뒤에서 터져 나오는 별 · 동그라미 */
    const burstBox = document.createElement("div");
    burstBox.className = "lm__burst";
    root.insertBefore(burstBox, stage);
    /* 파도 — 글자 안으로 물이 차오름. 조각마다 글자 모양으로 잘린 물 레이어를 두고,
       물 레이어는 모두 '스테이지 전체' 좌표를 공유해 하나의 수면처럼 이어짐 */
    const waters = [];
    parts.forEach((p) => {
      if (p.dataset.part === "star") return;               // 별은 노랑 그대로
      const src = p.querySelector("img").getAttribute("src");
      const f = document.createElement("i");
      f.className = "lm__fill";
      f.style.cssText = `-webkit-mask-image:url(${src});mask-image:url(${src})`;
      f.innerHTML = '<i class="lm__water"><i class="lm__wave lm__wave--back"></i><i class="lm__wave lm__wave--front"></i></i>';
      p.querySelector(".lm__in").appendChild(f);
      waters.push({ p, w: f.firstChild });
    });
    const fit = () => {
      const W = stage.offsetWidth, H = stage.offsetHeight;
      waters.forEach(({ p, w }) => Object.assign(w.style, { left: -p.offsetLeft + "px", top: -p.offsetTop + "px", width: W + "px", height: H + "px" }));
    };
    fit();
    window.addEventListener("resize", fit);
    /* 흰 물이 아래에서부터 출렁이며 차올라 글자를 채움 (수면은 하나로 이어짐) */
    const fill = (dur) => waters.map(({ w }) => w.animate([
      { transform: "translateY(102%) rotate(0deg)", easing: "cubic-bezier(.3,.1,.6,.9)" },
      { transform: "translateY(66%) rotate(-2.2deg)", offset: .34, easing: "cubic-bezier(.4,.2,.5,.95)" },
      { transform: "translateY(30%) rotate(1.6deg)", offset: .7, easing: "cubic-bezier(.35,.3,.3,1)" },
      { transform: "translateY(-12%) rotate(0deg)" },
    ], { duration: dur, fill: "both" }));
    /* 별만 — 포인트 컬러로 몇 개만, 크기는 작게 · 크게 섞어서 */
    const COLORS = ["#E8BC50", "#E58CA4", "#FFFFFF", "#64B2C4", "#F4EDE3", "#F2A07B"];
    const burst = (n = 6) => {
      const r = root.getBoundingClientRect();
      const off = Math.random() * Math.PI * 2;
      for (let k = 0; k < n; k++) {
        const el = document.createElement("i");
        el.className = "lm__star";
        el.style.setProperty("--c", COLORS[(k + Math.floor(Math.random() * 6)) % COLORS.length]);
        burstBox.appendChild(el);
        const ang = off + (k / n) * Math.PI * 2 + (Math.random() - .5) * .6;
        const dist = r.width * (.27 + Math.random() * .14);
        const rot = (Math.random() < .5 ? -1 : 1) * (90 + Math.random() * 180);
        const sc = [.45, .7, 1, 1.4, 1.9][Math.floor(Math.random() * 5)];   // 크기 변화
        el.animate([
          { transform: "translate(-50%,-50%) translate(0,0) scale(.1) rotate(0deg)", opacity: 0 },
          { transform: `translate(-50%,-50%) translate(${Math.cos(ang) * dist * .65}px, ${Math.sin(ang) * dist * .5}px) scale(${sc * 1.15}) rotate(${rot * .5}deg)`, opacity: 1, offset: .38 },
          { transform: `translate(-50%,-50%) translate(${Math.cos(ang) * dist * .92}px, ${Math.sin(ang) * dist * .7 + 12}px) scale(${sc * .85}) rotate(${rot * .9}deg)`, opacity: 1, offset: .78 },
          { transform: `translate(-50%,-50%) translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist * .75 + 20}px) scale(${sc * .3}) rotate(${rot}deg)`, opacity: 0 },
        ], { duration: 1400 + Math.random() * 400, delay: k * 40, easing: "cubic-bezier(.16,1,.3,1)" }).onfinish = () => el.remove();
      }
    };
    let timers = [];
    const play = () => {
      root.classList.remove("is-idle", "is-done", "is-full", "is-settled", "is-pop");
      clearTimeout(loopT);
      timers.forEach(clearTimeout); timers = [];
      anims.forEach((a) => a.cancel());
      anims = [];
      if (reduce) { root.classList.add("is-idle", "is-done", "is-full", "is-settled", "is-pop"); return; }
      root.classList.add("is-playing");
      // ① 아무것도 없는 상태에서 흰 글씨가 아래부터 물처럼 차오름
      const FILL = 1450;
      anims.push(...fill(FILL));
      // ② 다 채워지는 순간 : 물이 꼭대기에 닿아 글자가 살짝 눌렸다 펴짐 + 별이 생김 + 작은 별들이 터짐
      const starI = parts.findIndex((p) => p.dataset.part === "star");
      anims.push(imgs[starI].animate(KF.spin, { duration: 700, delay: FILL - 120, easing: "cubic-bezier(.22,.8,.2,1)", fill: "both" }));
      timers.push(setTimeout(() => {
        root.classList.add("is-full");
        stage.animate([{ scale: 1 }, { scale: "1.035 .965", offset: .3 }, { scale: ".99 1.015", offset: .65 }, { scale: 1 }], { duration: 650, easing: "ease-out" });
        burst(7);
        timers.push(setTimeout(() => root.classList.add("is-settled"), 350));
        timers.push(setTimeout(() => root.classList.add("is-pop"), 260));
      }, FILL - 60));
      loopT = setTimeout(() => { root.classList.add("is-idle", "is-done"); root.classList.remove("is-playing"); boing(); }, FILL + 1400);
    };

    /* 원래 로고 모션의 '바운스' — 통통 튀며 커졌다 돌아오고, 블루·핑크 궤도가 감싸고, 작은 물방울 표시가 튐 */
    const sws = [];
    const ticks = [];
    const starImg = root.querySelector('[data-part="star"] img');
    let loopT = null, inView = true;
    const boing = () => {
      if (reduce) return;
      const E = "cubic-bezier(.3,1.4,.5,1)";
      // 글자 조각마다 시간차로 '뽁뽁' 튀어 오름 : TOO → BOLD → TO → BLEND IN. → 별
      const ORDER = ["too", "b1", "o", "l", "d1", "to", "b2", "len", "d2", "in", "dot", "star"];
      ORDER.forEach((k, i) => {
        const el = root.querySelector(`[data-part="${k}"] .lm__in`);
        if (!el) return;
        el.animate([
          { transform: "translateY(0) scale(1)" },
          { transform: "translateY(4%) scale(1.08, .9)", offset: .18 },
          { transform: "translateY(-16%) scale(.95, 1.07)", offset: .45 },
          { transform: "translateY(2%) scale(1.04, .96)", offset: .72 },
          { transform: "translateY(0) scale(1)" },
        ], { duration: 620, delay: i * 55, easing: "ease-out", composite: "add" });
      });
      sws.forEach((sw, i) => sw.animate([
        { strokeDashoffset: 100, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: .35 }, { strokeDashoffset: 0, opacity: 1, offset: .62 }, { strokeDashoffset: -100, opacity: 1 },
      ], { duration: 1700, delay: 40 + i * 90, easing: "cubic-bezier(.22,.8,.2,1)", fill: "both" }));
      ticks.forEach((t, i) => t.animate([
        { opacity: 0, scale: .2 }, { opacity: 1, scale: 1.1, offset: .4 }, { opacity: 0, scale: 1.3 },
      ], { duration: 700, delay: 140 + i * 90, easing: E, fill: "both" }));
      burst(3);
      if (starImg) starImg.animate([{ rotate: "0deg", scale: 1 }, { rotate: "-24deg", scale: 1.25, offset: .35 }, { rotate: "12deg", scale: .95, offset: .7 }, { rotate: "0deg", scale: 1 }], { duration: 900, easing: "ease-out" });
      clearTimeout(loopT);
      loopT = setTimeout(() => { if (inView && !document.hidden) boing(); else loopT = setTimeout(boing, 1500); }, 3800);
    };
    if ("IntersectionObserver" in window) new IntersectionObserver(([en]) => { inView = en.isIntersecting; }, { threshold: .2 }).observe(root);

    // 마우스 위치에 따라 살짝 기울기
    if (!reduce) {
      let tx = 0, ty = 0, x = 0, y = 0, raf = null;
      const loop = () => {
        x += (tx - x) * .08; y += (ty - y) * .08;
        stage.style.transform = `perspective(1100px) rotateY(${x * 9}deg) rotateX(${-y * 7}deg)`;
        parts.forEach((p, i) => p.style.translate = `${x * (6 + (i % 4) * 4)}px ${y * (5 + (i % 3) * 4)}px`);
        raf = Math.abs(tx - x) + Math.abs(ty - y) > .001 ? requestAnimationFrame(loop) : null;
      };
      root.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const r = root.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      root.addEventListener("pointerleave", () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
    }

    root.addEventListener("click", play);
    // 화면에 들어올 때마다 재생 (data-autoplay 가 있으면 바로 재생)
    if (root.hasAttribute("data-autoplay")) play();
    else if ("IntersectionObserver" in window) {
      let seen = false;
      new IntersectionObserver(([en]) => {
        if (en.isIntersecting && !seen) { seen = true; play(); }
        if (!en.isIntersecting) seen = false;
      }, { threshold: .45 }).observe(root);
    } else play();
  }
  document.querySelectorAll("[data-logo-motion]").forEach(init);
})();
