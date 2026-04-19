const API = "https://sheetdb.io/api/v1/0epq3tyjqa2v8";

let menuData = [];
let cart = [];
let selectedCategory = null;

// FETCH DATA
async function fetchMenu() {
  try {
    const res = await fetch(API);
    const data = await res.json();
    menuData = data.map((item, i) => ({
      id: i + 1,
      name: item.name || item.Name || "Signature Dish",
      price: Number(item.price || item.Price || 0),
      category: (item.category || item.Category || "Others").trim().toLowerCase(),
      image: item.image || item.Image || "./food_placeholder.png"
    }));

    showCategories();
  } catch (err) {
    console.error("Failed to load menu", err);
  }
}

// SHOW CATEGORIES
function showCategories() {
  const container = document.getElementById("categories");
  container.innerHTML = "";

  const categories = [...new Set(menuData.map(i => i.category))];

  if (selectedCategory === null && categories.length > 0) {
    selectedCategory = categories[0];
  }

  categories.forEach(cat => {
    const div = document.createElement("button");
    div.className = "category-btn " + (selectedCategory === cat ? "active" : "");
    div.innerText = cat.charAt(0).toUpperCase() + cat.slice(1);
    div.onclick = () => {
      selectedCategory = cat;
      showCategories();
      showItems(cat);
      if (document.getElementById("items")) {
        document.getElementById("items").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    container.appendChild(div);
  });

  if (selectedCategory) {
    showItems(selectedCategory);
  }
}

function showAllItems() {
  renderItems(menuData);
}

// SHOW ITEMS
function showItems(category) {
  const items = menuData.filter(i => i.category === category);
  renderItems(items);
}

function renderItems(items) {
  const menu = document.getElementById("menu");
  menu.innerHTML = `<div id="items"></div>`;
  const itemsContainer = document.getElementById("items");

  items.forEach(item => {
    const div = document.createElement("div");
    div.className = "menu-item";

    // IMAGE
    const imgWrapper = document.createElement("div");
    imgWrapper.className = "item-img-wrapper";
    const img = document.createElement("img");
    img.src = item.image;
    imgWrapper.appendChild(img);

    // CONTENT
    const contentDiv = document.createElement("div");
    contentDiv.className = "item-content";

    const name = document.createElement("h3");
    name.innerText = item.name;

    const price = document.createElement("p");
    price.innerText = "₹" + item.price;

    const control = document.createElement("div");
    control.className = "item-controls";

    const cartItem = getCartItem(item.id);

    if (!cartItem) {
      const btn = document.createElement("button");
      btn.className = "add-btn";
      btn.innerText = "Add to Cart";
      btn.onclick = () => {
        add(item.id);
        renderItems(items);
      };
      control.appendChild(btn);
    } else {
      const qtyControl = document.createElement("div");
      qtyControl.className = "qty-control";

      const minus = document.createElement("button");
      minus.className = "qty-btn";
      minus.innerText = "-";
      minus.onclick = () => {
        decrease(item.id);
        renderItems(items);
      };

      const qty = document.createElement("span");
      qty.className = "qty-display";
      qty.innerText = cartItem.qty;

      const plus = document.createElement("button");
      plus.className = "qty-btn";
      plus.innerText = "+";
      plus.onclick = () => {
        add(item.id);
        renderItems(items);
      };

      qtyControl.appendChild(minus);
      qtyControl.appendChild(qty);
      qtyControl.appendChild(plus);
      control.appendChild(qtyControl);
    }

    contentDiv.appendChild(name);
    contentDiv.appendChild(price);
    contentDiv.appendChild(control);

    div.appendChild(imgWrapper);
    div.appendChild(contentDiv);
    itemsContainer.appendChild(div);
  });
}

// CART
function add(id) {
  const item = menuData.find(i => i.id === id);
  const existing = cart.find(i => i.id === id);

  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...item, qty: 1 });
  }
  updateCart();
}

function updateCart() {
  let total = 0;
  let html = "";
  let count = 0;

  cart.forEach(i => {
    total += i.price * i.qty;
    count += i.qty;
    html += `
      <div class="cart-item-row">
        <div class="cart-item-info">
          <div class="cart-item-name">${i.name}</div>
          <div class="cart-item-price">₹${i.price} x ${i.qty}</div>
        </div>
        <div class="cart-actions">
           <button class="cart-btn-small" onclick="decrease(${i.id}); refreshCartItems();">-</button>
           <span>${i.qty}</span>
           <button class="cart-btn-small" onclick="add(${i.id}); refreshCartItems();">+</button>
        </div>
      </div>
    `;
  });

  if (cart.length === 0) {
    html = "<p style='color: #888; text-align: center; margin-top: 20px;'>Your cart is empty.</p>";
  }

  document.getElementById("cart-items").innerHTML = html;
  document.getElementById("total").innerText = "Total: ₹" + total;
  document.getElementById("cart-count").innerText = count;
}

function refreshCartItems() {
  if (selectedCategory) {
    showItems(selectedCategory);
  } else {
    showAllItems();
  }
}

// WHATSAPP
function placeOrder() {
  if (cart.length === 0) {
    alert("Please add items to your cart first.");
    return;
  }
  let msg = "Hi, I want to order from the Premium Menu:\n\n";
  let total = 0;

  cart.forEach(i => {
    msg += `${i.qty}x ${i.name} - ₹${i.price * i.qty}\n`;
    total += i.price * i.qty;
  });

  msg += `\n*Total ₹${total}*`;
  window.open(`https://wa.me/917620381329?text=${encodeURIComponent(msg)}`);
}

function getCartItem(id) {
  return cart.find(i => i.id === id);
}

function decrease(id) {
  const item = cart.find(i => i.id === id);
  if (!item) return;

  item.qty--;

  if (item.qty === 0) {
    cart = cart.filter(i => i.id !== id);
  }

  updateCart();
  refreshCartItems();
}

function bookEvent() {
  window.open("https://wa.me/917620381329?text=Hi, I am interested in booking your luxury hall for an event.");
}

function toggleCart() {
  const panel = document.getElementById("cart-panel");
  const overlay = document.getElementById("cart-overlay");

  // Use class based toggling for animation
  panel.classList.toggle("cart-visible");

  if (panel.classList.contains("cart-visible")) {
    overlay.style.display = "block";
    setTimeout(() => {
      overlay.classList.add("show");
    }, 10);
  } else {
    overlay.classList.remove("show");
    setTimeout(() => {
      overlay.style.display = "none";
    }, 300);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  fetchMenu();

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll(".fade-in").forEach(el => {
    observer.observe(el);
  });
});

/* INTERACTIVE VISUAL EFFECTS */
const emojis = ['🥗', '🥘', '🍲', '🍝', '🍣', '🍹', '🍷', '🌿', '✨'];

document.addEventListener("click", (e) => {
  const burger = document.createElement("div");
  burger.innerText = "🍔";
  burger.className = "floating-burger";
  burger.style.left = `${e.clientX}px`;
  burger.style.top = `${e.clientY}px`;
  document.body.appendChild(burger);

  setTimeout(() => {
    burger.remove();
  }, 1000);
});

let lastMoveTime = 0;
document.addEventListener("mousemove", (e) => {
  const now = Date.now();
  if (now - lastMoveTime > 60) {
    lastMoveTime = now;

    const print = document.createElement("div");
    print.className = "foodprint";
    print.innerText = emojis[Math.floor(Math.random() * emojis.length)];
    print.style.left = `${e.clientX + 10}px`;
    print.style.top = `${e.clientY + 15}px`;

    document.body.appendChild(print);

    setTimeout(() => {
      print.remove();
    }, 800);
  }
});
