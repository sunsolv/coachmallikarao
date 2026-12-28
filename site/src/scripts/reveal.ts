// Lines come clear and highlights are drawn as the page scrolls; drawings are made once, as they come into view.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const lit = [...document.querySelectorAll<HTMLElement>("[data-lit]")];
  let due = false;
  const light = () => {
    due = false;
    const view = innerHeight;
    lit.forEach((l) => l.style.setProperty("--lit", Math.min(1, Math.max(0, ((view - l.getBoundingClientRect().top) / view - 0.18) / 0.22)).toFixed(3)));
  };
  const ask = () => { if (!due) { due = true; requestAnimationFrame(light); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  light();

  const painter = new IntersectionObserver((entries) => entries.filter((e) => e.isIntersecting).forEach((e, i) => {
    painter.unobserve(e.target);
    setTimeout(() => e.target.classList.remove("unseen"), i * 220);
  }), { rootMargin: "0px 0px -18% 0px" });
  document.querySelectorAll("[data-seen]").forEach((e) => { e.classList.add("unseen"); painter.observe(e); });
}
export {};
