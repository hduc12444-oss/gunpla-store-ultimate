document.addEventListener("DOMContentLoaded", () => {
  const content = document.getElementById("cartContent");
  const form = document.getElementById("orderForm");
  const checkout = document.getElementById("checkoutSection");
  const money = n => Number(n).toLocaleString("vi-VN") + " ₫";

  const readCart = () => {
    try { return JSON.parse(localStorage.getItem("cart") || "[]"); }
    catch { return []; }
  };
  const saveCart = cart => localStorage.setItem("cart", JSON.stringify(cart));
  const readOrders = () => {
    try {
      const data = JSON.parse(localStorage.getItem("orders") || "[]");
      return Array.isArray(data) ? data : [];
    } catch { return []; }
  };

  function updateBadge() {
    const count = readCart().reduce((sum, item) => sum + Number(item.qty || 0), 0);
    document.querySelectorAll("[data-cart-count]").forEach(el => el.textContent = count);
  }

  document.getElementById("menuToggle")?.addEventListener("click", () => {
    const nav = document.getElementById("mainNav");
    const button = document.getElementById("menuToggle");
    const opened = nav.classList.toggle("open");
    button.setAttribute("aria-expanded", String(opened));
    button.textContent = opened ? "×" : "☰";
  });

  function render() {
    const cart = readCart().filter(item => products.some(product => product.id === item.id));
    saveCart(cart);
    updateBadge();
    if (!cart.length) {
      content.innerHTML = `<div class="empty-cart"><div class="empty-icon">🛒</div><h2>Giỏ hàng của bạn đang trống</h2><p>Hãy khám phá bộ sưu tập và chọn sản phẩm yêu thích.</p><a class="btn btn-primary" href="index.html#products">Quay về sản phẩm ↗</a></div>`;
      checkout.hidden = true;
      return;
    }
    checkout.hidden = false;
    const total = cart.reduce((sum, item) => sum + products.find(p => p.id === item.id).price * item.qty, 0);
    content.innerHTML = `<div class="cart-layout"><div class="cart-items">${cart.map(item => {
      const p = products.find(product => product.id === item.id);
      return `<article class="cart-item"><img src="${p.img}" alt="${p.name}" width="900" height="650"><div><h3>${p.name}</h3><div class="muted">Đơn giá: ${money(p.price)}</div><div class="qty-control"><button data-action="minus" data-id="${p.id}" aria-label="Giảm số lượng">−</button><span>${item.qty}</span><button data-action="plus" data-id="${p.id}" aria-label="Tăng số lượng">＋</button></div><div class="line-price">Thành tiền: ${money(p.price * item.qty)}</div></div><button class="remove-btn" data-action="remove" data-id="${p.id}">Xóa</button></article>`;
    }).join("")}</div><aside class="cart-summary"><h3>Tóm tắt đơn hàng</h3><div class="summary-row"><span>Số loại sản phẩm</span><strong>${cart.length}</strong></div><div class="summary-row"><span>Tạm tính</span><strong>${money(total)}</strong></div><div class="summary-row"><span>Phí vận chuyển</span><strong>Miễn phí</strong></div><div class="summary-row total"><span>Tổng tiền</span><strong>${money(total)}</strong></div><a class="continue-link" href="index.html#products">← Tiếp tục mua sắm</a></aside></div>`;
  }

  content.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const id = Number(button.dataset.id);
    const action = button.dataset.action;
    const cart = readCart();
    const item = cart.find(x => x.id === id);
    if (action === "remove") saveCart(cart.filter(x => x.id !== id));
    else if (item) {
      if (action === "plus") item.qty++;
      if (action === "minus") item.qty = Math.max(1, item.qty - 1);
      saveCart(cart);
    }
    render();
  });

  const fields = {
    name: document.getElementById("customerName"),
    phone: document.getElementById("customerPhone"),
    address: document.getElementById("customerAddress")
  };
  const errors = {
    name: document.getElementById("nameError"),
    phone: document.getElementById("phoneError"),
    address: document.getElementById("addressError")
  };

  function setError(key, message) {
    errors[key].textContent = message;
    fields[key].classList.toggle("input-invalid", Boolean(message));
    fields[key].setAttribute("aria-invalid", String(Boolean(message)));
  }

  function validate() {
    let valid = true;
    const name = fields.name.value.trim();
    const phone = fields.phone.value.replace(/\s+/g, "");
    const address = fields.address.value.trim();

    if (name.length < 2) { setError("name", "Vui lòng nhập họ tên ít nhất 2 ký tự."); valid = false; }
    else setError("name", "");

    if (!/^0\d{9}$/.test(phone)) { setError("phone", "Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng 0."); valid = false; }
    else setError("phone", "");

    if (address.length < 8) { setError("address", "Vui lòng nhập địa chỉ nhận hàng (ít nhất 8 ký tự)."); valid = false; }
    else setError("address", "");

    if (!valid) {
      const firstInvalid = Object.keys(fields).find(key => fields[key].getAttribute("aria-invalid") === "true");
      fields[firstInvalid]?.focus();
    }
    return valid;
  }

  Object.keys(fields).forEach(key => fields[key].addEventListener("input", () => setError(key, "")));

  function showOrderSuccess(order) {
    const modal = document.createElement("div");
    modal.className = "order-success-backdrop";
    modal.innerHTML = `<section class="order-success-modal" role="dialog" aria-modal="true" aria-labelledby="orderSuccessTitle"><div class="success-check">✓</div><p class="eyebrow">GUNDAM.VN STORE</p><h2 id="orderSuccessTitle">Đặt hàng thành công!</h2><p>Cảm ơn <strong>${order.customer.name.replace(/[&<>"']/g, "")}</strong> đã đặt hàng.</p><p>Mã đơn hàng: <strong>${order.orderId}</strong></p><p>Tổng tiền: <strong>${money(order.total)}</strong></p><p class="success-note">Đơn hàng demo đã được lưu trong Local Storage.</p><button class="btn btn-primary" type="button" id="closeOrderSuccess">Tiếp tục mua sắm</button></section>`;
    document.body.appendChild(modal);
    modal.querySelector("#closeOrderSuccess").addEventListener("click", () => {
      window.location.href = "index.html";
    });
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const status = document.getElementById("orderSuccess");
    status.textContent = "";
    status.classList.remove("error");

    if (!readCart().length) {
      status.textContent = "Giỏ hàng đang trống. Vui lòng thêm sản phẩm trước khi đặt hàng.";
      status.classList.add("error");
      return;
    }
    if (!validate()) return;

    const cart = readCart();
    const items = cart.map(item => {
      const p = products.find(product => product.id === item.id);
      return { id: p.id, name: p.name, price: p.price, qty: item.qty, subtotal: p.price * item.qty };
    });
    const total = items.reduce((sum, item) => sum + item.subtotal, 0);
    const order = {
      orderId: "GNV" + Date.now().toString().slice(-8),
      customer: {
        name: fields.name.value.trim(),
        phone: fields.phone.value.replace(/\s+/g, ""),
        address: fields.address.value.trim(),
        note: document.getElementById("customerNote").value.trim()
      },
      items,
      total,
      createdAt: new Date().toISOString()
    };

    const orders = readOrders();
    orders.push(order);
    localStorage.setItem("orders", JSON.stringify(orders));
    localStorage.removeItem("cart");
    form.reset();
    render();
    showOrderSuccess(order);
  });

  render();
});
