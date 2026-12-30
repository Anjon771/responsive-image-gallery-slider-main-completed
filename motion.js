// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // The clay is a list of widths from foot to lip. It grows, falls over and grows again
  const K = [[0, 60, [92, 104, 108, 104, 92, 70, 42, 8]], [0.24, 90, [84, 96, 98, 94, 84, 70, 56, 40]], [0.44, 270, [64, 74, 80, 82, 78, 72, 70, 78]], [0.52, 250, [66, 78, 94, 92, 70, 60, 84, 110]], [0.6, 74, [110, 128, 132, 124, 108, 86, 60, 30]], [0.68, 90, [90, 100, 100, 96, 84, 70, 56, 40]], [0.86, 292, [58, 96, 122, 126, 104, 60, 34, 46]], [1, 292, [58, 96, 122, 126, 104, 60, 34, 46]]];
  const mix = (a, b, t) => a + (b - a) * t;
  function scene(p) {
    let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; let t = part(p, K[i][0], K[i + 1][0]); t = t * t * (3 - 2 * t); const h = mix(K[i][1], K[i + 1][1], t), W = K[i][2].map((v, j) => mix(v, K[i + 1][2][j], t));
    const tip = part(p, 0.44, 0.52) * (1 - part(p, 0.54, 0.6)), sp = 1 - part(p, 0.86, 0.96), wb = (0.4 + tip * 6) * sp, X = (j) => 300 + Math.sin(p * 130 + j * 0.8) * wb * j * 0.6 + tip * j * j * 2.4, Y = (j) => 500 - (h * j) / 7;
    const L = [], R = []; W.forEach((w, j) => { L.push([X(j) - w, Y(j)]); R.unshift([X(j) + w, Y(j)]); });
    const cv = (a) => a.map((q, j) => (j ? `Q${a[j - 1][0]} ${a[j - 1][1]} ${(a[j - 1][0] + q[0]) / 2} ${(a[j - 1][1] + q[1]) / 2}` : "")).join("") + `L${a[a.length - 1].join(" ")}`;
    $("cl").setAttribute("d", `M${L[0].join(" ")}${cv(L)}Q${X(7)} ${Y(7) - 12} ${R[0].join(" ")}${cv(R)}Q300 516 ${L[0].join(" ")}Z`); $("cl").setAttribute("fill", p > 0.88 ? "#fbf8f4" : "#a68a76"); $("hl").setAttribute("d", `M${L[2][0] + 26} ${L[2][1]}Q${L[3][0] + 24} ${L[3][1]} ${L[4][0] + 26} ${L[4][1]}`);
    $("ring").querySelectorAll("ellipse").forEach((e) => e.setAttribute("stroke-dashoffset", -p * 5200)); $("gr").innerHTML = [2, 4, 5].map((j) => `<path d="M${X(j) - W[j] + 8} ${Y(j)}Q${X(j)} ${Y(j) + 16} ${X(j) + W[j] - 8} ${Y(j)}"/>`).join("");
    const o = part(p, 0.88, 0.94), a = part(p, 0.04, 0.14), hy = Y(3.2 + Math.sin(p * 30) * 1.4); $("hL").setAttribute("transform", `translate(${300 - W[3] - 4 - (1 - a + o) * 80} ${hy})`); $("hR").setAttribute("transform", `translate(${300 + W[3] + 4 + (1 - a + o) * 80} ${hy})`); $("hL").style.opacity = $("hR").style.opacity = Math.min(a, 1 - o);
    $("dr").style.opacity = tip; $("stm").setAttribute("transform", `translate(0 ${(1 - part(p, 0.89, 0.945)) * -170})`); $("stm").style.opacity = part(p, 0.89, 0.92);
  }
  const AT = [0, 0.24, 0.5, 0.74]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
