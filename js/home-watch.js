/* User-uploaded Test Page - 3D Design: markup and scroll-driven watch behavior, app-scoped. */
window.WAQTWatchMarkup = "<section class=\"waqt-3d-watch-section\" dir=\"ltr\">\n<div class=\"waqt-watch-scene\">\n<div class=\"waqt-watch-shadow\"></div>\n<div class=\"waqt-watch\">\n<!-- =============================================\n           METAL BRACELET LINKS\n           ============================================= -->\n<div class=\"waqt-bracelet waqt-bracelet-top\">\n<div class=\"waqt-link\"></div>\n<div class=\"waqt-link\"></div>\n<div class=\"waqt-link\"></div>\n<div class=\"waqt-link\"></div>\n<div class=\"waqt-link\"></div>\n<div class=\"waqt-link\"></div>\n<div class=\"waqt-link\"></div>\n</div>\n<div class=\"waqt-bracelet waqt-bracelet-bottom\">\n<div class=\"waqt-link\"></div>\n<div class=\"waqt-link\"></div>\n<div class=\"waqt-link\"></div>\n<div class=\"waqt-link\"></div>\n<div class=\"waqt-link\"></div>\n<div class=\"waqt-link\"></div>\n<div class=\"waqt-link\"></div>\n</div>\n<!-- CASE -->\n<div class=\"waqt-watch-case\"></div>\n<!-- BEZEL -->\n<div class=\"waqt-watch-bezel\"></div>\n<!-- DIAL -->\n<div class=\"waqt-watch-dial\">\n<!-- MARKERS -->\n<span class=\"waqt-marker\"></span>\n<span class=\"waqt-marker\"></span>\n<span class=\"waqt-marker\"></span>\n<span class=\"waqt-marker\"></span>\n<span class=\"waqt-marker\"></span>\n<span class=\"waqt-marker\"></span>\n<span class=\"waqt-marker\"></span>\n<span class=\"waqt-marker\"></span>\n<span class=\"waqt-marker\"></span>\n<span class=\"waqt-marker\"></span>\n<span class=\"waqt-marker\"></span>\n<span class=\"waqt-marker\"></span>\n<!-- BRAND -->\n<div class=\"waqt-watch-logo\">\n          WAQT\n        </div>\n<div class=\"waqt-watch-subtitle\">\n          TIME • STYLE • DETAIL\n        </div>\n<!-- HANDS -->\n<div class=\"waqt-hand waqt-hour\"></div>\n<div class=\"waqt-hand waqt-minute\"></div>\n<div class=\"waqt-hand waqt-second\"></div>\n<!-- CENTER -->\n<div class=\"waqt-center-pin\"></div>\n</div>\n<!-- GLASS -->\n<div class=\"waqt-watch-glass\"></div>\n<!-- CROWN -->\n<div class=\"waqt-crown\"></div>\n</div>\n</div>\n</section>";
window.initWAQTWatch = function(root = document) {
  const section = root.querySelector(".waqt-3d-watch-section");

  if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const watch = section.querySelector(".waqt-watch");
  const shadow = section.querySelector(".waqt-watch-shadow");
  const hour = section.querySelector(".waqt-hour");
  const minute = section.querySelector(".waqt-minute");
  const second = section.querySelector(".waqt-second");

  if (!watch || !shadow || !hour || !minute || !second) return;

  /* =====================================================
     SCROLL ENGINE
     ===================================================== */

  let targetScroll = window.scrollY;
  let currentScroll = window.scrollY;
  let lastScroll = window.scrollY;
  let scrollVelocity = 0;
  let handRotation = 0;
  let ticking = false;

  /* =====================================================
     LIMITS
     ===================================================== */

  /*
    The watch is intentionally NOT allowed
    to rotate 360 degrees.

    Maximum horizontal rotation:
    -18deg → +42deg

    Total visible movement = 60 degrees.

    This keeps the dial facing the user
    and prevents the back of the watch
    from becoming visible.
  */

  const MIN_Y_ROTATION = -18;
  const MAX_Y_ROTATION = 42;

  /*
    How quickly the watch reaches
    its maximum rotation while scrolling.
  */

  const BODY_ROTATION_SPEED = 0.10;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  /* =====================================================
     SCROLL LISTENER
     ===================================================== */

  function updateScroll() {
    targetScroll = window.scrollY;

    if (!ticking) {
      window.requestAnimationFrame(animate);
      ticking = true;
    }
  }

  /* =====================================================
     MAIN ANIMATION
     ===================================================== */

  function animate() {
    /*
      Smooth interpolation.
    */

    currentScroll += (targetScroll - currentScroll) * 0.085;

    /*
      Calculate scroll velocity.
    */

    const scrollDelta = currentScroll - lastScroll;

    scrollVelocity += (scrollDelta - scrollVelocity) * 0.18;

    lastScroll = currentScroll;

    /* ===================================================
       LIMITED BODY ROTATION
       =================================================== */

    /*
      Instead of:

      rotateY(scroll * 0.28)

      which eventually makes a full 360° rotation,

      we clamp the angle.

      No matter how far the visitor scrolls,
      the watch will NEVER rotate past MAX_Y_ROTATION.
    */

    const bodyYRotation = clamp(
      MIN_Y_ROTATION + currentScroll * BODY_ROTATION_SPEED,

      MIN_Y_ROTATION,

      MAX_Y_ROTATION
    );

    /*
      Small X movement.

      Also limited so the watch
      never flips backward.
    */

    const bodyXTilt = clamp(
      12 + Math.sin(currentScroll * 0.003) * 8,

      5,

      20
    );

    /*
      Very subtle Z movement.
    */

    const bodyZRotation = clamp(
      -4 + Math.sin(currentScroll * 0.002) * 2,

      -7,

      -1
    );

    /*
      Floating movement.
    */

    const float = Math.sin(currentScroll * 0.006) * 7;

    /* ===================================================
       APPLY BODY TRANSFORM
       =================================================== */

    watch.style.transform = `

      translateY(${float}px)

      rotateX(${bodyXTilt}deg)

      rotateY(${bodyYRotation}deg)

      rotateZ(${bodyZRotation}deg)

    `;

    /* ===================================================
       SCROLL REACTIVE HANDS
       =================================================== */

    /*
      Accumulated rotation.

      Faster scrolling =
      faster hand movement.
    */

    handRotation += scrollVelocity * 5.5;

    /*
      Continuous second-hand movement.
    */

    const time = performance.now();

    const microMotion = (time * 0.006) % 360;

    /* Hour */

    hour.style.transform = `

      translate(-50%, -100%)

      rotate(
        ${35 + handRotation * 0.10}deg
      )

    `;

    /* Minute */

    minute.style.transform = `

      translate(-50%, -100%)

      rotate(
        ${125 + handRotation * 0.42}deg
      )

    `;

    /* Second */

    second.style.transform = `

      translate(-50%, -100%)

      rotate(
        ${205 + handRotation * 1.15 + microMotion}deg
      )

    `;

    /* ===================================================
       SHADOW
       =================================================== */

    const shadowScale = 1 + Math.abs(Math.sin(currentScroll * 0.003)) * .12;

    shadow.style.transform = `

      translateX(-50%)

      scale(${shadowScale})

      rotateX(70deg)

    `;

    /* ===================================================
       CONTINUE ANIMATION
       =================================================== */

    ticking = false;

    if (Math.abs(targetScroll - currentScroll) > 0.1 || Math.abs(scrollVelocity) > 0.05) {
      window.requestAnimationFrame(animate);
      ticking = true;
    }
  }

  /* =====================================================
     EVENT
     ===================================================== */

  window.addEventListener("scroll", updateScroll, { passive: true });

  /* Initial render */

  animate();
};
