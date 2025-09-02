document.addEventListener("DOMContentLoaded", () => {
  const buyNowBtns = document.querySelectorAll(".buy-now");
  const addToCartBtns = document.querySelectorAll(".add-to-cart");
  const shareBtns = document.querySelectorAll(".share");

  const cartSidebar = document.getElementById("cartSidebar");
  const cartOverlay = document.getElementById("cartOverlay");
  const closeCartBtn = document.getElementById("closeCart");
  const cartItems = document.getElementById("cartItems");
  const emptyMsg = document.querySelector(".cart-content .empty");
  const headerCart = document.getElementById("headerCart");
  const cartCountSpan = document.getElementById("cartCount");

  const cart = {};

  // ⬇️ LOCAL STORAGE
  function saveCartToStorage() {
    localStorage.setItem("cart", JSON.stringify(cart));
  }

  function loadCartFromStorage() {
    const saved = localStorage.getItem("cart");
    if (saved) {
      const parsed = JSON.parse(saved);
      Object.assign(cart, parsed);
    }
  }

  // ⬇️ CART MANIPULATION
  function addToCart(product) {
    const key = product.name;

    if (cart[key]) {
      cart[key].quantity++;
    } else {
      cart[key] = {
        name: product.name,
        price: product.price,
        quantity: 1
      };
    }
    renderCartItems();
    updateHeaderCount();
    saveCartToStorage();
    openCart();
  }

  function increaseQuantity(key) {
    if (cart[key]) {
      cart[key].quantity++;
      renderCartItems();
      updateHeaderCount();
      saveCartToStorage();
    }
  }

  function decreaseQuantity(key) {
    if (cart[key]) {
      cart[key].quantity--;
      if (cart[key].quantity <= 0) {
        delete cart[key];
      }
      renderCartItems();
      updateHeaderCount();
      saveCartToStorage();
    }
  }

  function updateHeaderCount() {
    const totalCount = Object.values(cart).reduce((sum, item) => sum + item.quantity, 0);
    cartCountSpan.textContent = totalCount;
  }

  function renderCartItems() {
    cartItems.innerHTML = "";

    const keys = Object.keys(cart);
    if (keys.length === 0) {
      emptyMsg.style.display = "block";
      return;
    } else {
      emptyMsg.style.display = "none";
    }

    keys.forEach(key => {
      const item = cart[key];

      const li = document.createElement("li");
      li.setAttribute("data-key", key);

      const infoSpan = document.createElement("span");
      infoSpan.textContent = `${item.name} – ${item.price}`;

      const qtyControls = document.createElement("span");
      qtyControls.classList.add("quantity-controls");

      const minusBtn = document.createElement("button");
      minusBtn.textContent = "-";
      minusBtn.title = "Remove one";
      minusBtn.addEventListener("click", () => decreaseQuantity(key));

      const qtySpan = document.createElement("span");
      qtySpan.textContent = item.quantity;
      qtySpan.style.margin = "0 8px";

      const plusBtn = document.createElement("button");
      plusBtn.textContent = "+";
      plusBtn.title = "Add one";
      plusBtn.addEventListener("click", () => increaseQuantity(key));

      qtyControls.appendChild(minusBtn);
      qtyControls.appendChild(qtySpan);
      qtyControls.appendChild(plusBtn);

      li.appendChild(infoSpan);
      li.appendChild(qtyControls);

      cartItems.appendChild(li);
    });
  }

  function getProductData(button) {
    const card = button.closest(".product-card, .product-container");
    if (!card) return { name: "LED Therapy Mask", price: "$59.99" };

    const name = card.getAttribute("data-name") || "Unknown Product";
    const price = card.getAttribute("data-price") || "$0.00";
    return { name, price };
  }

  function openCart() {
    cartSidebar.classList.remove("hidden");
    cartSidebar.classList.add("show");
    cartOverlay.classList.remove("hidden");
  }

  function closeCart() {
    cartSidebar.classList.remove("show");
    cartOverlay.classList.add("hidden");
    setTimeout(() => cartSidebar.classList.add("hidden"), 300);
  }

  // ⬇️ EVENTS
  buyNowBtns.forEach(btn => {
    btn.addEventListener("click", e => {
      e.preventDefault();
      const product = getProductData(btn);
      addToCart(product);
    });
  });

  addToCartBtns.forEach(btn => {
    btn.addEventListener("click", e => {
      e.preventDefault();
      const product = getProductData(btn);
      addToCart(product);
    });
  });

  shareBtns.forEach(btn => {
    btn.addEventListener("click", async () => {
      const shareUrl = window.location.href;
      const shareText = "Check out this product!";

      if (navigator.share) {
        try {
          await navigator.share({
            title: document.title,
            text: shareText,
            url: shareUrl,
          });
          console.log("Shared successfully");
        } catch (err) {
          console.error("Share failed:", err);
        }
      } else if (navigator.clipboard) {
        try {
          await navigator.clipboard.writeText(shareUrl);
          alert("Link copied to clipboard!");
        } catch (err) {
          alert("Failed to copy link. Please copy manually: " + shareUrl);
        }
      } else {
        window.prompt("Copy this link:", shareUrl);
      }
    });
  });

  if (closeCartBtn) closeCartBtn.addEventListener("click", closeCart);
  if (cartOverlay) cartOverlay.addEventListener("click", closeCart);
  if (headerCart) headerCart.addEventListener("click", openCart);

  // ⬇️ MAIN IMAGE SWITCHER
  const mainImage = document.getElementById("mainImage");
  const thumbnails = document.querySelectorAll(".thumbnail");

  thumbnails.forEach(thumb => {
    thumb.addEventListener("click", () => {
      thumbnails.forEach(t => t.classList.remove("active"));
      thumb.classList.add("active");

      const newSrc = thumb.getAttribute("src");
      mainImage.setAttribute("src", newSrc);
    });
  });

  // ⬇️ INIT
  loadCartFromStorage();
  renderCartItems();
  updateHeaderCount();
});
