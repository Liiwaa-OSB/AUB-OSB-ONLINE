// Shared behaviour for all program pages. Each block does nothing if the page lacks that component.
(function () {
  // Make the entire program card clickable, but let links behave normally
  document.querySelectorAll(".program-card").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      if (card.dataset.url) window.location.href = card.dataset.url;
    });
  });

  window.addEventListener("scroll", () => {
    document.body.classList.toggle("nav-scrolled", window.scrollY > 100);
  }, { passive: true });

  // Flip cards: tap to flip on touch devices (hover handles the rest)
  const reasonCards = document.querySelectorAll(".reason-card");
  if (reasonCards.length) {
    document.addEventListener("click", (e) => {
      if (!window.matchMedia("(hover: none)").matches) return;
      const clicked = e.target.closest(".reason-card");
      reasonCards.forEach((card) => {
        if (card === clicked) card.classList.toggle("flipped");
        else card.classList.remove("flipped");
      });
    });
  }

  // FAQ accordion: one answer open at a time
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    item.querySelector(".faq-item__question").addEventListener("click", () => {
      const open = !item.classList.contains("open");
      faqItems.forEach((other) => {
        const isOpen = other === item && open;
        other.classList.toggle("open", isOpen);
        other.querySelector(".faq-item__question").setAttribute("aria-expanded", isOpen);
      });
    });
  });

  // Course tabs
  const tabs = document.querySelectorAll(".course-tabs__btn");
  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabs.forEach((other) => other.classList.toggle("active", other === btn));
      document.querySelectorAll(".course-panel").forEach((panel) => {
        panel.classList.toggle("active", panel.id === "panel-" + btn.dataset.tab);
      });
    });
  });

  // Carousels: endless loop that advances every 7 seconds
  document.querySelectorAll(".carousel").forEach((carousel) => {
    const container = carousel.querySelector(".carousel__container");
    const track = carousel.querySelector(".carousel__track");
    const prevBtn = carousel.querySelector(".carousel__btn--prev");
    const nextBtn = carousel.querySelector(".carousel__btn--next");
    if (!container || !track || !prevBtn || !nextBtn) return;

    const slides = Array.from(track.children);
    const count = slides.length;
    if (!count) return;

    // A copy of the whole set on each side lets the track wrap around unnoticed
    const copy = (slide) => {
      const clone = slide.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      return clone;
    };
    track.prepend(...slides.map(copy));
    track.append(...slides.map(copy));

    const step = () => slides[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 0);
    const position = () => Math.round(container.scrollLeft / step());
    const jumpTo = (index) => container.scrollTo({ left: index * step(), behavior: "instant" });

    let current = 0; // slide of the original set shown first

    // Move back into the middle (original) set once a copy is in view
    const recentre = () => {
      const index = position();
      current = ((index % count) + count) % count;
      if (index < count || index >= count * 2) jumpTo(count + current);
    };

    const move = (direction) => {
      recentre();
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
      container.scrollTo({ left: (position() + direction) * step(), behavior });
    };

    // Autoplay, paused while the visitor is using the carousel
    let timer;
    const stop = () => clearInterval(timer);
    const start = () => {
      stop();
      timer = setInterval(() => move(1), 7000);
    };

    prevBtn.addEventListener("click", () => { move(-1); start(); });
    nextBtn.addEventListener("click", () => { move(1); start(); });
    carousel.addEventListener("mouseenter", stop);
    carousel.addEventListener("mouseleave", start);
    container.addEventListener("touchstart", stop, { passive: true });
    container.addEventListener("touchend", start, { passive: true });
    container.addEventListener("touchcancel", start, { passive: true });

    let settle;
    container.addEventListener("scroll", () => {
      clearTimeout(settle);
      settle = setTimeout(recentre, 150);
    }, { passive: true });
    window.addEventListener("resize", () => jumpTo(count + current));

    jumpTo(count);
    start();
  });
})();
