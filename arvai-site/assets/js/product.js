(function () {
  const id = +new URLSearchParams(location.search).get("id") || 1;
  const p = PRODUCTS.find(x => x.id === id) || PRODUCTS[0];
  document.title = p.name + " | ARVAI";

  const sizes = p.cat === "acc"
    ? ["Нэг размер"]
    : p.cat === "kids"
      ? ["110", "120", "130", "140"]
      : ["S", "M", "L", "XL"];

  const old = p.old ? `<s class="old">${fmt(p.old)}</s>` : "";

  document.getElementById("pdetail").innerHTML = `
    <div class="col-md-6">
      <img src="assets/img/p${p.id}.svg" class="w-100 rounded-4 border-subtle" alt="${p.name}">
    </div>
    <div class="col-md-6">
      <small class="text-muted">${p.catName}</small>
      <h2 class="fw-bold mt-1">${p.name}</h2>
      <div class="fs-3 price my-3">${fmt(p.price)} ${old}</div>
      <p class="text-muted">Өдөр тутмын өмсгөлд зориулсан, 
      чанартай даавуугаар нямбай оёсон бүтээгдэхүүн.
       Хөнгөн, эвтэйхэн, олон удаа угаахад хэвээрээ үлдэнэ.</p>
      <ul class="text-muted">
        <li>Материал: 100% хөвөн / хосолмол даавуу</li>
        <li>Угаалга: 30°C, дотор нь эргүүлж угаана</li>
        <li>Үйлдвэрлэсэн: Монгол</li>
      </ul>
      <div class="mb-3">
        <div class="mb-2 fw-semibold">Размер</div>
        <div id="sizes">
          ${sizes.map((s, i) => `<button class="size-btn ${i === 0 ? "active" : ""}">${s}</button>`).join("")}
        </div>
      </div>
      <button id="addBtn" class="btn btn-accent btn-lg">
      <i class="bi bi-bag-plus"></i> Сагсанд нэмэх</button>
      <a href="cart.html" class="btn btn-outline-light btn-lg ms-2">Сагс үзэх</a>
    </div>
  `;

  document.getElementById("sizes").addEventListener("click", e => {
    if (!e.target.classList.contains("size-btn")) return;
    document.querySelectorAll(".size-btn").forEach(b => b.classList.remove("active"));
    e.target.classList.add("active");
  });

  document.getElementById("addBtn").addEventListener("click", () => {
    cart.add(p.id, document.querySelector(".size-btn.active").textContent);
    toast("Сагсанд нэмэгдлээ ✓");
  });

  document.getElementById("related").innerHTML = PRODUCTS
    .filter(x => x.cat === p.cat && x.id !== p.id)
    .slice(0, 4)
    .map(x => `
      <div class="col-6 col-md-3">
        <div class="pcard">
          <a href="product.html?id=${x.id}" class="pimg">
            <img src="assets/img/p${x.id}.svg" alt="${x.name}">
          </a>
          <div class="pbody">
            <h3><a href="product.html?id=${x.id}">${x.name}</a></h3>
            <div class="price">${fmt(x.price)}</div>
          </div>
        </div>
      </div>
    `)
    .join("");
})();