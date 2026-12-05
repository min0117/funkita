/* ==========================================================================
   Campaign Logo Motion — TOO BOLD TO BLEND IN.
   레터링을 12조각으로 나눠(assets/images/logo-parts) 순서대로 등장시킨 뒤
   물결처럼 흔들리는 대기 동작으로 이어짐. 클릭 / Replay 버튼으로 다시 재생.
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
    const imgs = parts.map((p) => p.querySelector("img"));
    const stage = root.querySelector(".lm__stage");
    let anims = [];

    const play = () => {
      root.classList.remove("is-idle", "is-done");
      anims.forEach((a) => a.cancel());
      anims = [];
      if (reduce) { root.classList.add("is-idle", "is-done"); return; }
      root.classList.add("is-playing");
      // 배경 물결이 화면을 쓸고 지나감
      const wash = root.querySelector(".lm__wash");
      if (wash) anims.push(wash.animate([{ transform: "translateX(-100%)" }, { transform: "translateX(100%)" }], { duration: 1300, easing: "cubic-bezier(.76,0,.24,1)" }));
      parts.forEach((p, i) => {
        const [delay, kind] = PLAN[p.dataset.part] || [0, "pop"];
        anims.push(imgs[i].animate(KF[kind], { duration: DUR[kind], delay: delay + 250, easing: "cubic-bezier(.22,.8,.2,1)", fill: "both" }));
      });
      const last = Math.max(...anims.map((a) => (a.effect.getTiming().delay || 0) + a.effect.getTiming().duration));
      setTimeout(() => { root.classList.add("is-idle", "is-done"); root.classList.remove("is-playing"); }, last);
    };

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
