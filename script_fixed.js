// SCENVORA — product rendering, search, menu and cart
document.addEventListener("DOMContentLoaded", () => {
  const productList = Array.isArray(window.products) ? window.products :
    (typeof products !== "undefined" ? products : []);

  // Render product data into the six existing HTML cards (keeps their layout).
  document.querySelectorAll(".product-card").forEach((card, index) => {
    const product = productList[index];
    if (!product) return;

    card.dataset.productId = String(product.id);
    const imageBox = card.querySelector(".product-image");
    if (imageBox && product.image) {
      let img = imageBox.querySelector(".product-img, img.product-photo");
      if (!img) {
        img = document.createElement("img");
        img.className = "product-img";
        imageBox.prepend(img);
      }
      img.src = product.image;
      img.alt = product.name || "Scenvora perfume";
      img.onerror = () => { img.style.display = "none"; };
      const placeholder = imageBox.querySelector(".image-placeholder");
      if (placeholder) placeholder.style.display = "none";
    }

    const name = card.querySelector(".product-info h3");
    if (name) name.textContent = product.name || "Scenvora Fragrance";
    const desc = card.querySelector(".product-info p");
    if (desc) desc.textContent = product.description || "";
    const price = card.querySelector(".price");
    if (price) {
      const now = Number(product.price || 0).toLocaleString("en-PK");
      const old = Number(product.oldPrice || 0);
      price.innerHTML = old > Number(product.price || 0)
        ? `<del>PKR ${old.toLocaleString("en-PK")}</del> <strong>PKR ${now}</strong>`
        : `<strong>PKR ${now}</strong>`;
    }
    const add = card.querySelector(".quick-add");
    if (add) add.dataset.productId = String(product.id);
  });

  // Mobile navigation
  const menuBtn = document.getElementById("menuBtn");
  const nav = document.getElementById("nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => nav.classList.toggle("active"));
    nav.querySelectorAll("a").forEach(a =>
      a.addEventListener("click", () => nav.classList.remove("active"))
    );
  }

  // Cart panel — selectors match Index.html.
  let cart = [];
  const panel = document.getElementById("cartPanel");
  const overlay = document.getElementById("cartOverlay");
  const closeBtn = document.getElementById("closeCart");
  const itemsBox = document.getElementById("cartItems");
  const totalBox = document.getElementById("cartTotal");
  const countBox = document.getElementById("cartCount");

  const openCart = () => {
    if (panel) panel.classList.add("active");
    if (overlay) overlay.classList.add("active");
  };
  const closeCart = () => {
    if (panel) panel.classList.remove("active");
    if (overlay) overlay.classList.remove("active");
  };
  document.getElementById("cartBtn")?.addEventListener("click", openCart);
  closeBtn?.addEventListener("click", closeCart);
  overlay?.addEventListener("click", closeCart);

  function renderCart() {
    if (!itemsBox) return;
    itemsBox.innerHTML = "";
    let total = 0, count = 0;
    cart.forEach(item => {
      total += item.price * item.quantity;
      count += item.quantity;
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <div class="cart-item-info">
          <h4>${escapeHtml(item.name)}</h4>
          <p>PKR ${item.price.toLocaleString("en-PK")}</p>
        </div>
        <div class="cart-quantity">
          <button type="button" data-action="minus" data-id="${item.id}" aria-label="Decrease quantity">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-action="plus" data-id="${item.id}" aria-label="Increase quantity">+</button>
        </div>
        <button class="remove-item" type="button" data-action="remove" data-id="${item.id}" aria-label="Remove item">Remove</button>`;
      itemsBox.appendChild(row);
    });
    if (!cart.length) itemsBox.innerHTML = '<div class="empty-cart"><p>Your cart is empty.</p><span>Add a fragrance to begin.</span></div>';
    if (totalBox) totalBox.textContent = `PKR ${total.toLocaleString("en-PK")}`;
    if (countBox) countBox.textContent = String(count);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  document.querySelectorAll(".quick-add").forEach(button => {
    button.addEventListener("click", () => {
      const card = button.closest(".product-card");
      const id = Number(card?.dataset.productId || button.dataset.productId);
      const product = productList.find(p => Number(p.id) === id);
      if (!product) return;
      const existing = cart.find(item => item.id === id);
      if (existing) existing.quantity += 1;
      else cart.push({ id, name: product.name, price: Number(product.price || 0), quantity: 1 });
      renderCart();
      openCart();
    });
  });

  itemsBox?.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const id = Number(button.dataset.id);
    const item = cart.find(entry => entry.id === id);
    if (!item) return;
    if (button.dataset.action === "plus") item.quantity++;
    if (button.dataset.action === "minus") item.quantity--;
    if (button.dataset.action === "remove" || item.quantity <= 0) {
      cart = cart.filter(entry => entry.id !== id);
    }
    renderCart();
  });

  document.querySelector(".checkout-btn")?.addEventListener("click", () => {
    if (!cart.length) {
      alert("Your cart is empty. Please add a fragrance first.");
      return;
    }
    const orderLines = cart.map(item =>
      `${item.name} x ${item.quantity} = PKR ${(item.price * item.quantity).toLocaleString("en-PK")}`
    ).join("\n");
    const message = `Hello Scenvora, I want to place an order:\n${orderLines}\nTotal: PKR ${cart.reduce((sum, item) => sum + item.price * item.quantity, 0).toLocaleString("en-PK")}`;
    const number = "923152724216";
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, "_blank");
  });

  // Search box
  const searchBtn = document.querySelector(".icon-btn");
  const searchBox = document.getElementById("searchBox");
  const searchInput = document.getElementById("searchInput");
  const noResults = document.getElementById("noResults");
  const searchTerm = document.getElementById("searchTerm");
  searchBtn?.addEventListener("click", () => {
    if (!searchBox || !searchInput) return;
    searchBox.style.display = searchBox.style.display === "none" ? "block" : "none";
    if (searchBox.style.display === "block") searchInput.focus();
  });
  searchInput?.addEventListener("input", () => {
    const filter = searchInput.value.toLowerCase().trim();
    let visible = 0;
    document.querySelectorAll(".product-card").forEach(card => {
      const matches = card.innerText.toLowerCase().includes(filter);
      card.style.display = matches ? "" : "none";
      if (matches) visible++;
    });
    if (noResults) noResults.style.display = visible === 0 && filter ? "block" : "none";
    if (searchTerm) searchTerm.textContent = searchInput.value;
  });
});

// WhatsApp order form (number can be changed below)
function sendToWhatsapp(event) {
  event.preventDefault();
  const name = document.getElementById("custName")?.value.trim() || "";
  const phone = document.getElementById("custPhone")?.value.trim() || "";
  const fragrance = document.getElementById("fragrance")?.value || "";
  const qty = document.getElementById("qty")?.value || "";
  const email = document.getElementById("custEmail")?.value.trim() || "";
  const myNumber = "923152724216";
  const message = `New Order - Scenvora.pk\nName: ${name}\nPhone: ${phone}\nEmail: ${email}\nFragrance: ${fragrance}\nQuantity: ${qty}`;
  window.open(`https://wa.me/${myNumber}?text=${encodeURIComponent(message)}`, "_blank");
}
