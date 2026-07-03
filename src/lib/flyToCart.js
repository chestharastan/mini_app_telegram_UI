// "Fly to cart" animation: a little thumbnail flies from the tapped product
// into the cart icon in the bottom nav, and the cart icon bounces.
export function flyToCart(sourceEl, imageUrl) {
  // Mobile bottom-nav icon, or the desktop header icon when the tab bar is hidden.
  const candidates = [
    document.getElementById("cart-nav-icon"),
    document.getElementById("cart-nav-icon-desktop"),
  ];
  const target = candidates.find((el) => el && el.getBoundingClientRect().width > 0);
  if (!sourceEl || !target) return;

  const s = sourceEl.getBoundingClientRect();
  const t = target.getBoundingClientRect();
  const size = 46;

  const node = document.createElement("div");
  Object.assign(node.style, {
    position: "fixed",
    left: `${s.left + s.width / 2 - size / 2}px`,
    top: `${s.top + s.height / 2 - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "9999px",
    backgroundColor: "var(--tg-button, #2481cc)",
    backgroundSize: "cover",
    backgroundPosition: "center",
    boxShadow: "0 6px 18px rgba(0,0,0,0.25)",
    zIndex: "60",
    pointerEvents: "none",
    opacity: "1",
    transition:
      "transform 0.62s cubic-bezier(0.18,0.7,0.3,1), opacity 0.62s ease-in",
    transform: "translate(0, 0) scale(1)",
  });
  if (imageUrl) node.style.backgroundImage = `url("${imageUrl}")`;
  document.body.appendChild(node);

  const dx = t.left + t.width / 2 - (s.left + s.width / 2);
  const dy = t.top + t.height / 2 - (s.top + s.height / 2);

  // Next frame: animate toward the cart icon while shrinking + fading.
  requestAnimationFrame(() => {
    node.style.transform = `translate(${dx}px, ${dy}px) scale(0.2)`;
    node.style.opacity = "0.3";
  });

  const cleanup = () => {
    node.remove();
    // Bounce the cart icon as the item "lands".
    target.classList.remove("cart-bump");
    void target.offsetWidth; // force reflow so the animation can replay
    target.classList.add("cart-bump");
  };
  node.addEventListener("transitionend", cleanup, { once: true });
  setTimeout(cleanup, 750); // fallback if transitionend doesn't fire
}
