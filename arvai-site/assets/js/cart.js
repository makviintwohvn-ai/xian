(function () {
  const box = document.getElementById("cartBox");

  function render() {
    const items = cart.all();

    if (!items.length) {
      box.innerHTML = `
        <div class="sidebox text-center py-5">
          <i class="bi bi-bag fs-1 accent"></i>
          <p class="mt-3 text-muted">Таны сагс хоосон байна.</p>
          <a href="products.html" class="btn btn-accent">Дэлгүүр үзэх</a>
        </div>
      `;
      return;
    }

    let total = 0;

    const rows = items.map((it, i) => {
      const p = PRODUCTS.find(x => x.id === it.id);
      const sum = p.price * it.qty;
      total += sum;

      return `
        <tr>
          <td>
            <img src="assets/img/p${p.id}.svg" width="64" class="rounded-3 me-2" alt=""> ${p.name}
            <div class="small text-muted">Размер: ${it.size}</div>
          </td>
          <td>${fmt(p.price)}</td>
          <td>
            <div class="btn-group btn-group-sm">
              <button class="btn btn-outline-light" data-d="${i}">−</button>
              <span class="btn btn-dark disabled">${it.qty}</span>
              <button class="btn btn-outline-light" data-i="${i}">+</button>
            </div>
          </td>
          <td>${fmt(sum)}</td>
          <td>
            <button class="btn btn-sm btn-outline-danger" data-r="${i}"><i class="bi bi-trash"></i></button>
          </td>
        </tr>
      `;
    }).join("");

    box.innerHTML = `
      <div class="table-responsive">
        <table class="table carttbl">
          <thead>
            <tr>
              <th>Бараа</th>
              <th>Үнэ</th>
              <th>Тоо</th>
              <th>Дүн</th>
              <th></th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="d-flex justify-content-between align-items-center flex-wrap gap-3 mt-3">
        <div class="fs-4">Нийт: <b class="accent">${fmt(total)}</b></div>
        <div>
          <button id="clearCart" class="btn btn-outline-light me-2">Сагс хоослох</button>
          <button id="checkout" class="btn btn-accent">Захиалах</button>
        </div>
      </div>
      <div id="ordMsg" class="mt-3"></div>
    `;
  }

  box.addEventListener("click", e => {
    const c = cart.all();
    const t = e.target.closest("button");
    if (!t) return;

    if (t.dataset.i) {
      c[+t.dataset.i].qty++;
    } else if (t.dataset.d) {
      const k = +t.dataset.d;
      if (--c[k].qty < 1) c.splice(k, 1);
    } else if (t.dataset.r) {
      c.splice(+t.dataset.r, 1);
    } else if (t.id === "clearCart") {
      c.length = 0;
    } else if (t.id === "checkout") {
      if (!store.get("arvai_session", null)) {
        document.getElementById("ordMsg").innerHTML = `
          <span class="text-warning">Захиалахын тулд эхлээд <a class="accent" href="login.html">нэвтэрнэ үү</a>.</span>
        `;
        return;
      }

      store.set("arvai_cart", []);
      cart.badge();
      render();
      document.getElementById("cartBox").insertAdjacentHTML(
        "afterbegin",
        '<div class="alert alert-success">Таны захиалга амжилттай бүртгэгдлээ. Баярлалаа!</div>'
      );
      return;
    } else {
      return;
    }

    store.set("arvai_cart", c);
    cart.badge();
    render();
  });

  render();
})();