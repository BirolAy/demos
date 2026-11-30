/* =============================================================
   effects.js — the black liquid that follows your cursor
   over the yellow CTA band ("¿Listo para tu próximo corte?")
   ============================================================= */

(function () {
  /* ---------- 1. Liquid cursor ---------- */
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (canHover && !reduceMotion) {
    document.querySelectorAll("[data-liquid]").forEach((band) => {
      const drops = [...band.querySelectorAll(".liquid__goo i")];
      const sizes = [130, 96, 72, 54, 40]; // big head, shrinking tail
      drops.forEach((drop, i) => drop.style.setProperty("--s", sizes[i] + "px"));

      const mouse = { x: 0, y: 0 };
      const points = drops.map(() => ({ x: 0, y: 0 }));
      let inside = false;
      let running = false;
      let scale = 1;
      let scaleTarget = 1;
      let idleFrames = 0;

      function frame() {
        scale += (scaleTarget - scale) * 0.15;
        let moved = 0;
        points.forEach((p, i) => {
          // the first drop chases the mouse; every other drop chases the one in front
          const lead = i === 0 ? mouse : points[i - 1];
          const ease = i === 0 ? 0.2 : 0.32;
          const dx = (lead.x - p.x) * ease;
          const dy = (lead.y - p.y) * ease;
          p.x += dx;
          p.y += dy;
          moved += Math.abs(dx) + Math.abs(dy);
          drops[i].style.transform = `translate3d(${p.x}px, ${p.y}px, 0) scale(${scale})`;
        });
        // keep animating while inside, or until the tail has caught up
        idleFrames = moved < 0.2 ? idleFrames + 1 : 0;
        if (inside || idleFrames < 20) {
          requestAnimationFrame(frame);
        } else {
          running = false;
        }
      }

      // Where the cursor is on the SCREEN, so we can re-aim the blob when the page scrolls
      const client = { x: 0, y: 0 };

      band.addEventListener("pointerenter", (event) => {
        const rect = band.getBoundingClientRect();
        client.x = event.clientX;
        client.y = event.clientY;
        mouse.x = event.clientX - rect.left;
        mouse.y = event.clientY - rect.top;
        points.forEach((p) => Object.assign(p, mouse)); // start where the cursor enters
        inside = true;
        if (!running) {
          running = true;
          requestAnimationFrame(frame);
        }
      });
      band.addEventListener("pointermove", (event) => {
        const rect = band.getBoundingClientRect();
        client.x = event.clientX;
        client.y = event.clientY;
        mouse.x = event.clientX - rect.left;
        mouse.y = event.clientY - rect.top;
        // shrink over buttons so they stay easy to read and click
        scaleTarget = event.target.closest("a, button") ? 0.35 : 1;
      });
      band.addEventListener("pointerleave", () => {
        inside = false;
      });

      // Scrolling moves the box under a still mouse (no pointermove fires), so the blob
      // used to stay behind. Re-aim it at the cursor on every scroll.
      window.addEventListener(
        "scroll",
        () => {
          if (!inside) return;
          const rect = band.getBoundingClientRect();
          mouse.x = client.x - rect.left;
          mouse.y = client.y - rect.top;
          if (!running) {
            running = true;
            requestAnimationFrame(frame);
          }
        },
        { passive: true }
      );
    });
  }
})();
