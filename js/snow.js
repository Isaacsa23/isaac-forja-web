/**
 * ISAAC FORJA — Animación ligera de nieve ambiental (<canvas id="snow-canvas">)
 * Respeta prefers-reduced-motion y pausa automáticamente en pestañas inactivas.
 */
(function () {
  "use strict";

  function initSnow() {
    var canvas = document.getElementById("snow-canvas");
    if (!canvas || !canvas.getContext) return;

    var reducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    var ctx = canvas.getContext("2d");
    var width = 0;
    var height = 0;
    var dpr = 1;
    var flakes = [];
    var rafId = null;
    var lastTime = 0;

    function createFlake(randomY) {
      var layer = Math.random();
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -10,
        radius: 1 + layer * 2.1,
        speedY: 16 + layer * 26,
        driftX: (Math.random() - 0.5) * 8,
        swayAmp: 0.25 + Math.random() * 0.55,
        swayFreq: 0.6 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.16 + layer * 0.34,
        coolTint: Math.random() > 0.45
      };
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var targetCount = Math.min(72, Math.max(26, Math.round((width * height) / 22000)));
      if (flakes.length < targetCount) {
        while (flakes.length < targetCount) {
          flakes.push(createFlake(true));
        }
      } else if (flakes.length > targetCount) {
        flakes.length = targetCount;
      }
    }

    function tick(now) {
      if (!lastTime) lastTime = now;
      var dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.phase += f.swayFreq * dt;
        f.y += f.speedY * dt;
        f.x += (f.driftX + Math.sin(f.phase) * 14 * f.swayAmp) * dt;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        else if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fillStyle = f.coolTint
          ? "rgba(220, 238, 255, " + f.alpha + ")"
          : "rgba(237, 232, 220, " + f.alpha + ")";
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(tick);
    }

    function handleVisibility() {
      if (document.hidden) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        lastTime = 0;
      } else if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    rafId = window.requestAnimationFrame(tick);
  }

  window.ISAAC_FORJA = window.ISAAC_FORJA || {};
  window.ISAAC_FORJA.initSnow = initSnow;
})();
