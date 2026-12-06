/* Снег поверх страницы (только декабрь-февраль): 20 с ждём, 20 с идёт снег, потом пауза, и по кругу.
   Холст живёт на body и переживает instant-навигацию Material. */
(function () {
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // Только зимой: декабрь, январь, февраль (месяцы 11, 0, 1)
  var month = new Date().getMonth();
  if (month !== 11 && month !== 0 && month !== 1) return;

  var WAIT = 20000; // пауза до снега и между снегопадами, мс
  var RUN = 20000;  // сколько идёт снег, мс
  var MAX = 140;    // максимум снежинок одновременно

  var cv = document.createElement("canvas");
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5";
  document.body.appendChild(cv);

  var ctx = cv.getContext("2d");
  var w, h, flakes = [], snowing = false, raf = 0, last = 0;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    cv.width = w * dpr;
    cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  function spawn() {
    flakes.push({
      x: Math.random() * w,
      y: -8,
      r: 1 + Math.random() * 2.6,
      v: 0.5 + Math.random() * 1.2,
      ph: Math.random() * 6.28,
      sw: 0.3 + Math.random() * 0.8
    });
  }

  function frame(t) {
    var k = Math.min((t - last) / 16.7, 3);
    last = t;
    ctx.clearRect(0, 0, w, h);

    if (snowing && flakes.length < MAX && Math.random() < 0.5) spawn();

    var dark = document.body.getAttribute("data-md-color-scheme") === "slate";
    ctx.fillStyle = dark ? "rgba(255,255,255,0.85)" : "rgba(110,140,190,0.8)";

    for (var i = flakes.length - 1; i >= 0; i--) {
      var f = flakes[i];
      f.y += f.v * k;
      f.ph += 0.02 * k;
      f.x += Math.sin(f.ph) * f.sw * k;
      if (f.y > h + 8) { flakes.splice(i, 1); continue; }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      ctx.fill();
    }

    // после остановки доигрываем: снежинки долетают до низа и холст засыпает
    raf = snowing || flakes.length ? requestAnimationFrame(frame) : 0;
  }

  function kick() {
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  function cycle() {
    setTimeout(function () {
      snowing = true;
      kick();
      setTimeout(function () { snowing = false; cycle(); }, RUN);
    }, WAIT);
  }
  cycle();
})();
