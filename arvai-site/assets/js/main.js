// ===== Storage helpers =====
const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : d;
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  }
};

const fmt = n => n.toLocaleString("en-US").replace(/,/g, "’") + "₮";

// ===== Today's date + live clock (Mongolian) =====
(function () {
  const days = ["Ням", "Даваа", "Мягмар", "Лхагва", "Пүрэв", "Баасан", "Бямба"];
  const el = document.getElementById("today");
  const clk = document.getElementById("clock");

  function tick() {
    const d = new Date();
    const p = x => String(x).padStart(2, "0");
    if (el) {
      el.textContent = `${d.getFullYear()} оны ${d.getMonth() + 1}-р сарын ${d.getDate()}, ${days[d.getDay()]} гараг`;
    }
    if (clk) {
      clk.textContent = `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
    }
  }

  tick();
  setInterval(tick, 1000);

  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();

// ===== Mobile menu =====
const mt = document.getElementById("menuToggle");
if (mt) {
  mt.addEventListener("click", () => {
    document.getElementById("mainmenu").classList.toggle("open");
  });
}

// ===== Cart =====
const cart = {
  all() {
    return store.get("arvai_cart", []);
  },
  add(id, size) {
    const c = this.all();
    const f = c.find(x => x.id === id && x.size === (size || "M"));
    if (f) {
      f.qty++;
    } else {
      c.push({ id, qty: 1, size: size || "M" });
    }
    store.set("arvai_cart", c);
    this.badge();
  },
  badge() {
    const n = this.all().reduce((s, x) => s + x.qty, 0);
    const b = document.getElementById("cartCount");
    if (b) b.textContent = n;
  }
};

cart.badge();

function toast(msg) {
  const t = document.createElement("div");
  t.textContent = msg;
  t.style.cssText = "position:fixed;left:50%;bottom:30px;transform:translateX(-50%);background:#e9d6aa;color:#000;padding:10px 20px;border-radius:30px;font-weight:600;z-index:999;box-shadow:0 8px 24px #000a";
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 1800);
}

document.addEventListener("click", e => {
  const b = e.target.closest("[data-add]");
  if (b) {
    cart.add(+b.dataset.add);
    toast("Сагсанд нэмэгдлээ ✓");
  }
});

// ===== Auth state in header =====
(function () {
  const u = store.get("arvai_session", null);
  const n = document.getElementById("userName");
  if (u && n) n.textContent = u.name;
})();

// ===== Scroll reveal =====
const io = new IntersectionObserver(es => {
  es.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add("in");
      io.unobserve(e.target);
    }
  });
}, { threshold: .12 });

document.querySelectorAll(".reveal").forEach(el => io.observe(el));

// ===== Counters =====
const co = new IntersectionObserver(es => {
  es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const end = +el.dataset.count;
    const t0 = performance.now();
    const dur = 1600;

    (function step(t) {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.floor(end * (1 - Math.pow(1 - k, 3))).toLocaleString("en-US") + (k === 1 && end >= 100 ? "+" : "");
      if (k < 1) requestAnimationFrame(step);
    })(t0);

    co.unobserve(el);
  });
}, { threshold: .5 });

document.querySelectorAll("[data-count]").forEach(el => co.observe(el));

// ===== Typing effect on hero =====
(function () {
  const el = document.getElementById("typed");
  if (!el) return;

  const words = ["өдөр тутмын хувцас оёдог", "анхааралтай бүтээдэг", "монгол цаг уурт зориулдаг"];
  let w = 0;
  let i = 0;
  let del = false;
  el.classList.add("cursor");

  (function loop() {
    const s = words[w];
    el.textContent = s.slice(0, i);

    if (!del && i === s.length) {
      del = true;
      return setTimeout(loop, 1400);
    }
    if (del && i === 0) {
      del = false;
      w = (w + 1) % words.length;
    }

    i += del ? -1 : 1;
    setTimeout(loop, del ? 35 : 80);
  })();
})();

// ===== Falling snow (light, decorative) =====
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  setInterval(() => {
    if (document.querySelectorAll(".snow").length > 25) return;
    const s = document.createElement("div");
    s.className = "snow";
    s.textContent = "✻";
    s.style.left = Math.random() * 100 + "vw";
    s.style.fontSize = 8 + Math.random() * 12 + "px";
    s.style.animationDuration = 6 + Math.random() * 8 + "s";
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 14000);
  }, 700);
})();

// ===== Back to top =====
const tt = document.getElementById("toTop");
addEventListener("scroll", () => tt.classList.toggle("show", scrollY > 400));
tt.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

// ===== Contact form =====
const cf = document.getElementById("contactForm");
if (cf) {
  cf.addEventListener("submit", e => {
    e.preventDefault();
    const m = document.getElementById("contactMsg");
    if (!cf.checkValidity()) {
      m.innerHTML = '<span class="text-danger">Бүх талбарыг зөв бөглөнө үү.</span>';
      return;
    }
    m.innerHTML = '<span class="accent">Баярлалаа! Таны зурвас илгээгдлээ.</span>';
    cf.reset();
  });
}

// ===== Facebook-style Like (simulated, saved in localStorage) =====
(function () {
  const btn = document.getElementById("fbLike");
  const cnt = document.getElementById("fbCount");
  if (!btn) return;

  const base = 1248;
  let liked = store.get("arvai_fblike", false);

  function paint() {
    cnt.textContent = (base + (liked ? 1 : 0)).toLocaleString("en-US");
    btn.classList.toggle("liked", liked);
    btn.querySelector("span").textContent = liked ? "Таалагдсан" : "Таалагдлаа";
  }

  btn.addEventListener("click", () => {
    liked = !liked;
    store.set("arvai_fblike", liked);
    paint();
    btn.classList.remove("pop");
    void btn.offsetWidth;
    if (liked) btn.classList.add("pop");
    if (liked) window.open(btn.dataset.url, "_blank", "noopener"); // Facebook хуудас руу очно
  });

  paint();
})();