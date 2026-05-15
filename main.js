// =============================================================================
// 1. SHOP DATA — each thing you sell (name, price, picture, page, id for cart)
// =============================================================================

//RENDERING PRODUCTS
let products = [];

function renderProducts(list) {
  const productList = document.getElementById("product-list");
  if (!productList) return;

  let cards = "";
  for (const item of list) {
    cards += `
      <div class="product-card">
        <img src="${item.image}" alt="${item.name}" width="120">
        <p>${item.name} - ${item.price}</p>
        <button type="button" onclick="addToCart('${item.id}')">Add</button>
        <button type="button" onclick="removeOneFromCart('${item.id}')">Remove</button>
        <a href="${item.page}">Details</a>
      </div>
    `;
  }
  productList.innerHTML = cards;
}

//SEARCH BAR AT INDEX PAGE
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");

if (searchForm && searchInput) {
  searchInput.addEventListener("input", function() {
    event.preventDefault(); // don't reload the page

    const query = searchInput.value.trim().toLowerCase();

    if (query === "") {
      renderProducts(products); // empty search = show all
      return;
    }

    const filtered = [];
    for (const item of products) {
      if (item.name.toLowerCase().includes(query)) {
        filtered.push(item);
      }
    }

    renderProducts(filtered);
  });
}
//FETCH PRODUCTS FROM JSON
fetch("products.json")
  .then(function (response) {
    if (!response.ok) {
      throw new Error("Bad response " + response.status);
    }
    return response.json();
  })
  .then(function (data) {
    const list = data && Array.isArray(data.products) ? data.products : null;
    if (!list) {
      throw new Error("wrong JSON shape: expected { products: [...] }");
    }
    products = list;
    const productList = document.getElementById("product-list");
    if (productList) {
      renderProducts(products);
    }
    refreshCartDisplay();  // every page, including checkout
    })
    // 4) refreshCartDisplay() so cart lines use the new names/ids
 
  .catch(function (err) {
    console.error(err);
    // optional: show a message on the page
  });

// =============================================================================
// 2. CART — saved in the browser under this name (stays after refresh)
// =============================================================================
const CART_STORAGE_KEY = "tinyStoreCartItems";
const cartCountSpan = document.getElementById("cart-count");
const cartSummaryBox = document.getElementById("cart-summary");

/** Read the cart from storage. If nothing is saved or it is broken, {}. */
function readSavedCart() {
  const saved = localStorage.getItem(CART_STORAGE_KEY);
  if (saved == null || saved === "") return {};
  try {
    const data = JSON.parse(saved);
    if (typeof data === "object" && data !== null && !Array.isArray(data)) return data;
  } catch (_) {}
  return {};
}

/** Save the whole cart object as text in the browser. */
function writeSavedCart(cart) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function clearCart() {
  writeSavedCart({});
  refreshCartDisplay();
}
/** Fill the small box under "Cart:" — one line per product. */
function drawCartSummary() {
  if (!cartSummaryBox) return;
  const cart = readSavedCart();
  let html = "";
  for (const item of products) {
    const qty = Number(cart[item.id]) || 0;
    html += `<div class="cart-summary-line">${item.name} x ${qty}</div>`;
  }
  cartSummaryBox.innerHTML = html;
}

/** Count all quantities and show the number next to "Cart:". */
function refreshCartDisplay() {
  const cart = readSavedCart();
  let total = 0;
  for (const qty of Object.values(cart)) {
    total += Number(qty);
  }
  if (cartCountSpan) cartCountSpan.textContent = String(total);
  drawCartSummary();
}

/** Called when someone clicks Add / Add to cart. */
function addToCart(productId) {
  let exists = false;
  for (const item of products) {
    if (item.id === productId) {
      exists = true;
      break;
    }
  }
  if (!exists) return;

  const cart = readSavedCart();
  cart[productId] = (cart[productId] || 0) + 1;
  writeSavedCart(cart);
  refreshCartDisplay();
}

function removeOneFromCart (productId) {
  let exists = false;
  for (const item of products) {
    if (item.id === productId) {
      exists = true;
      break;
    }
  }
  if (!exists) return;
  const cart = readSavedCart();
  const qty = cart[productId] || 0;
  if (qty <= 0)
    return;
  else {
    cart[productId] = (cart[productId] || 0) - 1;
    writeSavedCart(cart);
    refreshCartDisplay();
  }
}
// =============================================================================
// 4. CHECKOUT FORM
// =============================================================================
const checkoutForm = document.getElementById("checkout-form");
const checkoutMessage = document.getElementById("checkout-message");

if(checkoutForm) {
  checkoutForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("name-input").value.trim();
    const email = document.getElementById("e-mail-input").value.trim();

    const cart = readSavedCart();
    let total = 0;
    for (const qty of Object.values(cart)) {
    total += Number(qty);
    }
    if (!checkoutMessage) return;
    if (total === 0) {
      checkoutMessage.textContent = "Your cart is empty - add something first!";
      return;
    }

    if (name === "" || email === "") {
      checkoutMessage.textContent = "Please fill in your name and email.";
      return;
    }

    checkoutMessage.textContent =
      "Thanks, " + name + "! We pretended to ship your order to " + email + ".";

    writeSavedCart({});
    refreshCartDisplay();
  });
}

// =============================================================================
// 4. NEWSLETTER (home page)
// =============================================================================

const newsletterForm = document.getElementById("newsletter-form");
const newsletterMessage = document.getElementById("newsletter-message");

if (newsletterForm) {
  newsletterForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = document.getElementById("newsletter-email").value.trim();

    if (!newsletterMessage) return;

    if (email === "") {
      newsletterMessage.textContent = "Please enter your email.";
      return;
    }

    newsletterMessage.textContent =
      "Thanks! We pretended to subscribe " + email + " to Bananek Tiny Store news.";

    newsletterForm.reset();
  });
}


// =============================================================================
// 5. HOME PAGE ONLY — extra buttons (if the element is missing, we skip)
// =============================================================================
const genshinLine = document.getElementById("genshin-to-change");
function swapMaguuKenkiText() {
  if (!genshinLine) return;
  genshinLine.textContent = "Maguu Kenki wielkie dzięki.";
}

const meowBtn = document.getElementById("meow-btn");
let meowIsOn = true;
function toggleMeowButton() {
  if (!meowBtn) return;
  if (meowIsOn) {
    meowBtn.textContent = "bite";
    meowIsOn = false;
  } else {
    meowBtn.textContent = "meow";
    meowIsOn = true;
  }
}

const catPanel = document.getElementById("to-hide");
function toggleCatPanel() {
  if (!catPanel) return;
  catPanel.classList.toggle("hidden");
}

// =============================================================================
// 5. RUN ON EVERY PAGE THAT LOADS THIS FILE — show the right cart numbers
// =============================================================================
//refreshCartDisplay();

