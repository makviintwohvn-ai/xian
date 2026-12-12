// Demo-only auth: users are kept in the browser's localStorage (static site, no server).
(async function () {
  const users = () => store.get("arvai_users", []);

  async function hash(s) {
    try {
      const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
      return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
    } catch (e) {
      return btoa(unescape(encodeURIComponent(s)));
    }
  }

  const msg = (id, t, ok) => {
    const m = document.getElementById(id);
    if (!m) return;
    m.innerHTML = `<span class="${ok ? "accent" : "text-danger"}">${t}</span>`;
  };

  // Бүртгүүлэх форм
  const reg = document.getElementById("regForm");
  if (reg) {
    reg.addEventListener("submit", async e => {
      e.preventDefault();
      const name = rName.value.trim();
      const email = rEmail.value.trim().toLowerCase();
      const p1 = rPass.value;
      const p2 = rPass2.value;

      if (!name || !/^\S+@\S+\.\S+$/.test(email)) {
        return msg("regMsg", "Нэр болон и-мэйлийг зөв оруулна уу.");
      }
      if (p1.length < 6) {
        return msg("regMsg", "Нууц үг хамгийн багадаа 6 тэмдэгт байна.");
      }
      if (p1 !== p2) {
        return msg("regMsg", "Нууц үг таарахгүй байна.");
      }

      const u = users();
      if (u.some(x => x.email === email)) {
        return msg("regMsg", "Энэ и-мэйл бүртгэлтэй байна.");
      }

      u.push({ name, email, pass: await hash(p1) });
      store.set("arvai_users", u);

      msg("regMsg", "Амжилттай бүртгэгдлээ! Нэвтрэх хуудас руу шилжиж байна…", true);
      setTimeout(() => location.href = "login.html", 1200);
    });
  }

  // Нэвтрэх форм болон гарах товч
  const login = document.getElementById("loginForm");
  if (login) {
    const sess = store.get("arvai_session", null);
    const out = document.getElementById("logoutBtn");

    if (sess && out) {
      login.classList.add("d-none");
      out.classList.remove("d-none");
      out.classList.add("d-block");
      out.textContent = `Системээс гарах (${sess.name})`;

      if (!document.getElementById("homeAfterLogin")) {
        out.insertAdjacentHTML(
          "beforebegin",
          `<a id="homeAfterLogin" href="index.html" class="btn btn-accent w-100 d-block">Нүүр хуудас руу орох</a>`
        );
      }
    }

    if (out) {
      out.addEventListener("click", () => {
        localStorage.removeItem("arvai_session");
        location.reload();
      });
    }

    login.addEventListener("submit", e => {
      e.preventDefault();
      // Ямар ч мэдээллээр нэвтэрнэ (хоосон байсан ч болно)
      const v = lEmail.value.trim();
      const name = v ? v.split("@")[0] : "Зочин";

      store.set("arvai_session", { name, email: v });
      msg("loginMsg", `Тавтай морил, ${name}!`, true);
      setTimeout(() => location.href = "index.html", 700);
    });
  }
})();