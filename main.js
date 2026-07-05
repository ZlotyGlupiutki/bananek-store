// =============================================================================
// 1. SHOP DATA — each thing you sell (name, price, picture, page, id for cart)
// =============================================================================

//RENDERING PRODUCTS
let products = [];

function renderProducts(list) {
  const productList = document.getElementById("product-list");
  if (!productList) return;
  if (list.length === 0) {
    productList.innerHTML = '<p class="no-products">No products found.</p>';
    return;
  }
  let cards = "";
  for (const item of list) {
    let buttonsHtml = "";
    if (item.soldOut) {
      buttonsHtml = '<p class="sold-out">Sold out</p>';
    } else {
      buttonsHtml = `
  <button type="button" onclick="addToCart('${item.id}')">Add</button>
  <button type="button" onclick="removeOneFromCart('${item.id}')">Remove</button>
  `;
    }

    cards += `
      <div class="product-card">
        <img src="${item.image}" alt="${item.name}" width="120">
        <p>${item.name} - ${item.price}</p>
        ${buttonsHtml}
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
  function applySearch() {
    updateProductList();
  }

  searchInput.addEventListener("input", applySearch);

  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    applySearch();
  });
}

function parsePrice(priceText) {
  const num = Number(String(priceText).replace(/[^0-9.]/g, ""));
  return Number.isNaN(num) ? 0 : num;
}

function sortProducts(list, mode) {
  const copy = list.slice();

  if (mode ==="name-asc") {
    copy.sort(function (a,b) {
      return a.name.localeCompare(b.name);
    });
  } else if (mode ==="price-asc") {
    copy.sort(function (a,b) {
    return parsePrice(a.price) - parsePrice(b.price);
  });
} else if (mode === "price-desc") {
  copy.sort(function (a,b) {
    return parsePrice(b.price) - parsePrice(a.price);
  });
}
return copy;
}

//SORTING, SEARCHING
const sortSelect = document.getElementById("sort-select");
function updateProductList() {
    // 1) Read search text (safe if search box missing on other pages)
  let query = "";
  if (searchInput) {
    query = searchInput.value.trim().toLowerCase();
  }
  // 2) Filter: start from all products, keep names that match
  let listToShow = [];
  for (const item of products) {
    if (query === "") {
      listToShow.push(item);
    } else if (item.name.toLowerCase().includes(query)) {
      listToShow.push(item);
    }
  }
  const mode = sortSelect ? sortSelect.value : "default";
  const sorted = sortProducts(listToShow, mode);
  renderProducts(sorted);
}
if (sortSelect) {
  sortSelect.addEventListener("change", updateProductList);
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
      updateProductList();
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
const NEWSLETTER_STORAGE_KEY = "tinyStoreNewsletterEmails";
const cartCountSpan = document.getElementById("cart-count");
const cartSummaryBox = document.getElementById("cart-summary");

/** Read the cart from storage. If nothing is saved or it is broken, {}. */
function readSavedCart() {
  const saved = localStorage.getItem(CART_STORAGE_KEY);
  if (saved == null || saved === "") return {};
  try {
    const data = JSON.parse(saved);
    if (typeof data === "object" && data !== null && !Array.isArray(data)) return data;
  } catch (_) { }
  return {};
}

/** Read saved newsletter emails. Always an array. */
function readNewsletterEmails() {
  const saved = localStorage.getItem(NEWSLETTER_STORAGE_KEY);
  if (saved == null || saved == "") return [];
  try {
    const data = JSON.parse(saved);
    if (Array.isArray(data)) return data;
  } catch (_) { }
  return [];
}

function writeNewsletterEmails(list) {
  localStorage.setItem(NEWSLETTER_STORAGE_KEY, JSON.stringify(list));
}

function addEmailtoNewsletter(email) {
  const list = readNewsletterEmails();

  for (let i = 0; i < list.length; i++) {
    if (list[i] === email) {
      return false;
    }
  }

  list.push(email);
  writeNewsletterEmails(list);
  return true;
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
    if (qty > 0) {
      html += `<div class="cart-summary-line">${item.name} x ${qty}</div>`;
    }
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
      if (item.soldOut) return;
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

function removeOneFromCart(productId) {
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

if (checkoutForm) {
  checkoutForm.addEventListener("submit", function (event) {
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

    const isNew = addEmailtoNewsletter(email);

    if (isNew) {
      newsletterMessage.textContent =
        "Thanks! We pretended to subscribe " + email + " to Bananek Tiny Store news.";
    } else {
      newsletterMessage.textContent =
        "You're already on a list, " + email + "!";
    }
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

