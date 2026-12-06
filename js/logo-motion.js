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

    /* 화려하게 ① : 글자 조각마다 수영복 패턴 레이어 (조각 모양으로 잘림) */
    const PATS = ["photo-01|62% 78%|320%", "feed-09|62% 58%|260%", "feed-06|55% 86%|280%", "photo-05|80% 92%|340%", "feed-04|62% 72%|260%", "photo-03|48% 72%|340%"];
    const pats = parts.map((p, i) => {
      const src = p.querySelector("img").getAttribute("src");
      const [n, pos, size] = PATS[i % PATS.length].split("|");
      const s = document.createElement("i");
      s.className = "lm__pat";
      s.style.cssText = `-webkit-mask-image:url(${src});mask-image:url(${src});background-image:url(assets/images/${n}.jpg);background-position:${pos};background-size:${size}`;
      if (p.dataset.part !== "star") p.querySelector(".lm__in").appendChild(s);   // 별은 원래 노랑 유지
      return s;
    });
    /* 화려하게 ② : 로고 뒤에서 터져 나오는 패턴 타일 · 별 */
    const burstBox = document.createElement("div");
    burstBox.className = "lm__burst";
    root.insertBefore(burstBox, stage);
    const BURST = ["poster-01", "feed-02", "photo-01", "feed-06", "poster-03", "feed-08", "photo-04", "feed-09", "photo-05", "feed-04"];
    const burst = (n = 10) => {
      const r = root.getBoundingClientRect();
      for (let k = 0; k < n; k++) {
        const star = k % 3 === 2;
        const el = document.createElement(star ? "img" : "i");
        if (star) { el.src = "assets/images/symbol-star.svg"; el.className = "lm__spark"; }
        else { el.className = "lm__chip"; el.style.backgroundImage = `url(assets/images/thumbs/${BURST[(k + Math.floor(Math.random() * 10)) % BURST.length]}.jpg)`; }
        burstBox.appendChild(el);
        const ang = (k / n) * Math.PI * 2 + Math.random() * .5;
        const dist = r.width * (.28 + Math.random() * .16);
        const rot = (Math.random() - .5) * 80;
        el.animate([
          { transform: "translate(-50%,-50%) translate(0,0) scale(.2) rotate(0deg)", opacity: 0 },
          { transform: `translate(-50%,-50%) translate(${Math.cos(ang) * dist * .6}px, ${Math.sin(ang) * dist * .45}px) scale(1) rotate(${rot * .5}deg)`, opacity: 1, offset: .35 },
          { transform: `translate(-50%,-50%) translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist * .75 + 30}px) scale(.85) rotate(${rot}deg)`, opacity: 0 },
        ], { duration: 1500 + Math.random() * 400, delay: k * 18, easing: "cubic-bezier(.16,1,.3,1)" }).onfinish = () => el.remove();
      }
    };
    /* 화려하게 ③ : 패턴이 글자를 훑고 지나감 */
    const flash = (delay = 0) => pats.forEach((s, i) => s.animate([
      { opacity: 0, backgroundPosition: s.style.backgroundPosition }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .7 }, { opacity: 0 },
    ], { duration: 900, delay: delay + i * 45, easing: "ease-out" }));

    const play = () => {
      root.classList.remove("is-idle", "is-done");
      clearTimeout(loopT);
      anims.forEach((a) => a.cancel());
      anims = [];
      if (reduce) { root.classList.add("is-idle", "is-done"); return; }
      root.classList.add("is-playing");
      parts.forEach((p, i) => {
        const [delay, kind] = PLAN[p.dataset.part] || [0, "pop"];
        anims.push(imgs[i].animate(KF[kind], { duration: DUR[kind], delay: delay + 250, easing: "cubic-bezier(.22,.8,.2,1)", fill: "both" }));
      });
      parts.forEach((p, i) => {
        const [delay] = PLAN[p.dataset.part] || [0];
        pats[i].animate([{ opacity: 1 }, { opacity: 1, offset: .55 }, { opacity: 0 }], { duration: 1100, delay: delay + 250, easing: "ease-in", fill: "backwards" });
      });
      const last = Math.max(...anims.map((a) => (a.effect.getTiming().delay || 0) + a.effect.getTiming().duration));
      setTimeout(() => burst(14), last - 200);
      clearTimeout(loopT);
      loopT = setTimeout(() => { root.classList.add("is-idle", "is-done"); root.classList.remove("is-playing"); boing(); }, last);
    };

    /* 원래 로고 모션의 '바운스' — 통통 튀며 커졌다 돌아오고, 블루·핑크 궤도가 감싸고, 작은 물방울 표시가 튐 */
    const sws = [];
    const ticks = [];
    const starImg = root.querySelector('[data-part="star"] img');
    let loopT = null, inView = true;
    const boing = () => {
      if (reduce) return;
      const E = "cubic-bezier(.3,1.4,.5,1)";
      stage.animate([{ scale: 1 }, { scale: "1.12 .94", offset: .22 }, { scale: ".97 1.04", offset: .45 }, { scale: "1.02 .99", offset: .7 }, { scale: 1 }], { duration: 900, easing: "ease-out" });
      sws.forEach((sw, i) => sw.animate([
        { strokeDashoffset: 100, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: .35 }, { strokeDashoffset: 0, opacity: 1, offset: .62 }, { strokeDashoffset: -100, opacity: 1 },
      ], { duration: 1700, delay: 40 + i * 90, easing: "cubic-bezier(.22,.8,.2,1)", fill: "both" }));
      ticks.forEach((t, i) => t.animate([
        { opacity: 0, scale: .2 }, { opacity: 1, scale: 1.1, offset: .4 }, { opacity: 0, scale: 1.3 },
      ], { duration: 700, delay: 140 + i * 90, easing: E, fill: "both" }));
      burst(10);
      flash(60);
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
