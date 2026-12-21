export function afterIntro(run: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const intro = document.querySelector<HTMLElement>(".site-intro");
  const active = intro ? getComputedStyle(intro).display !== "none" : false;
  if (!active) {
    run();
    return () => {};
  }

  const controller = new AbortController();
  let timer = 0;
  let poll = 0;
  const done = () => {
    window.clearTimeout(timer);
    window.clearInterval(poll);
    controller.abort();
    run();
  };
  window.addEventListener("sba:intro-done", done, { once: true, signal: controller.signal });
  timer = window.setTimeout(done, 6500);
  poll = window.setInterval(() => {
    if (!intro || getComputedStyle(intro).display === "none") done();
  }, 180);
  return () => {
    window.clearTimeout(timer);
    window.clearInterval(poll);
    controller.abort();
  };
}
