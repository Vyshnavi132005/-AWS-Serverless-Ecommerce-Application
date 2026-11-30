
/* =====================================
   SHOPEASY - E-COMMERCE APPLICATION
   AWS API GATEWAY + LAMBDA + DYNAMODB
===================================== */


// =====================================
// AWS API CONFIGURATION
// =====================================

const API_URL =
    "https://fa7qbz1691.execute-api.us-east-1.amazonaws.com/products";

const CART_API_URL =
    "https://fa7qbz1691.execute-api.us-east-1.amazonaws.com/cart";

const ORDER_API_URL =
    "https://fa7qbz1691.execute-api.us-east-1.amazonaws.com/orders";

const CART_STORAGE_KEY = "shopeasy_cart";


// =====================================
// USER SESSION
// =====================================

let USER_ID = localStorage.getItem("shopeasy_user_id");

if (!USER_ID) {

    USER_ID = "guest-" + crypto.randomUUID();

    localStorage.setItem(
        "shopeasy_user_id",
        USER_ID
    );

}


// =====================================
// CART DATA
// =====================================

let cartItems = [];

let selectedCategory = "All";

let searchQuery = "";

let cartSyncTimer = null;


// LOAD CART FROM LOCAL STORAGE

try {

    const savedCart = JSON.parse(
        localStorage.getItem(CART_STORAGE_KEY) || "[]"
    );

    if (Array.isArray(savedCart)) {
        cartItems = savedCart;
    }

} catch (error) {

    console.error("Local cart loading error:", error);

    cartItems = [];

}


// =====================================
// HELPER FUNCTIONS
// =====================================

// ESCAPE HTML

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

}


// FORMAT PRICE

function formatPrice(price) {

    return "₹" + Number(price || 0).toLocaleString("en-IN");

}


// =====================================
// SAVE CART
// =====================================

function saveCart() {

    localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(cartItems)
    );

    clearTimeout(cartSyncTimer);

    cartSyncTimer = setTimeout(
        syncCartToAWS,
        500
    );

}


// =====================================
// SYNC CART WITH AWS DYNAMODB
// =====================================

async function syncCartToAWS() {

    try {

        const response = await fetch(
            `${CART_API_URL}/${encodeURIComponent(USER_ID)}`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    items: cartItems
                })
            }
        );

        if (!response.ok) {
            throw new Error("Cart synchronization failed");
        }

        console.log("Cart synchronized with AWS DynamoDB");

    } catch (error) {

        console.error("AWS cart synchronization error:", error);

    }

}


// =====================================
// LOAD CART FROM AWS DYNAMODB
// =====================================

async function loadAWSCart() {

    try {

        const response = await fetch(
            `${CART_API_URL}/${encodeURIComponent(USER_ID)}`
        );

        if (!response.ok) {
            throw new Error("Unable to load AWS cart");
        }

        const data = await response.json();

        if (Array.isArray(data.items) && data.items.length > 0) {

            cartItems = data.items;

        } else if (cartItems.length > 0) {

            await syncCartToAWS();

        }

        localStorage.setItem(
            CART_STORAGE_KEY,
            JSON.stringify(cartItems)
        );

        updateCartCount();
        renderCart();

        console.log("Cart loaded from AWS");

    } catch (error) {

        console.error("AWS cart loading error:", error);

    }

}


// =====================================
// UPDATE CART COUNT
// =====================================

function updateCartCount() {

    const countElement = document.getElementById("cart-count");

    if (!countElement) return;

    const count = cartItems.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    );

    countElement.textContent = count;

}


// =====================================
// ADD PRODUCT TO CART
// =====================================

function addToCart(productName, price) {

    const existingItem = cartItems.find(
        item => item.name === productName
    );

    if (existingItem) {

        existingItem.quantity =
            Number(existingItem.quantity || 0) + 1;

    } else {

        cartItems.push({
            name: productName,
            price: Number(price),
            quantity: 1
        });

    }

    saveCart();

    updateCartCount();

    renderCart();

    showNotification(
        productName + " added to your cart!"
    );

}


// =====================================
// INCREASE QUANTITY
// =====================================

function increaseQuantity(productName) {

    const item = cartItems.find(
        product => product.name === productName
    );

    if (!item) return;

    item.quantity = Number(item.quantity || 0) + 1;

    saveCart();

    updateCartCount();

    renderCart();

}


// =====================================
// DECREASE QUANTITY
// =====================================

function decreaseQuantity(productName) {

    const item = cartItems.find(
        product => product.name === productName
    );

    if (!item) return;

    item.quantity = Number(item.quantity || 0) - 1;

    if (item.quantity <= 0) {

        cartItems = cartItems.filter(
            product => product.name !== productName
        );

    }

    saveCart();

    updateCartCount();

    renderCart();

}


// =====================================
// REMOVE PRODUCT FROM CART
// =====================================

function removeFromCart(productName) {

    cartItems = cartItems.filter(
        item => item.name !== productName
    );

    saveCart();

    updateCartCount();

    renderCart();

    showNotification("Product removed from cart");

}


// =====================================
// CREATE CART DRAWER
// =====================================

function createCartDrawer() {

    if (document.getElementById("cart-overlay")) return;

    const overlay = document.createElement("div");

    overlay.id = "cart-overlay";

    overlay.innerHTML = `
        <div id="cart-drawer"
             role="dialog"
             aria-modal="true"
             aria-labelledby="cart-title">

            <div class="cart-header">

                <h2 id="cart-title">
                    My Shopping Cart 🛒
                </h2>

                <button
                    class="cart-close"
                    id="cart-close-button"
                    aria-label="Close cart">
                    ×
                </button>

            </div>

            <div id="cart-items-container"></div>

            <div id="cart-summary"></div>

        </div>
    `;

    document.body.appendChild(overlay);

    overlay.addEventListener("click", function(event) {

        if (event.target === overlay) {
            closeCart();
        }

    });

    document.getElementById("cart-close-button")
        .addEventListener("click", closeCart);


    // CART QUANTITY AND REMOVE BUTTONS

    document.getElementById("cart-items-container")
        .addEventListener("click", function(event) {

            const button = event.target.closest("button");

            if (!button) return;

            const action = button.dataset.action;

            const productName = button.dataset.name;

            if (action === "increase") {
                increaseQuantity(productName);
            }

            if (action === "decrease") {
                decreaseQuantity(productName);
            }

            if (action === "remove") {
                removeFromCart(productName);
            }

        });

}


// =====================================
// DISPLAY CART
// =====================================

function renderCart() {

    createCartDrawer();

    const container = document.getElementById(
        "cart-items-container"
    );

    const summary = document.getElementById(
        "cart-summary"
    );

    if (!container || !summary) return;

    if (cartItems.length === 0) {

        container.innerHTML = `
            <div class="cart-empty">

                <h2>🛍️</h2>

                <h3>Your cart is empty!</h3>

                <p>Discover something you love.</p>

            </div>
        `;

        summary.innerHTML = "";

        return;

    }

    let total = 0;

    container.innerHTML = cartItems.map(item => {

        const itemTotal =
            Number(item.price) * Number(item.quantity);

        total += itemTotal;

        const safeName = escapeHTML(item.name);

        const safeAttributeName = escapeHTML(item.name);

        return `
            <div class="cart-item">

                <div class="cart-item-info">

                    <h4>${safeName}</h4>

                    <p>${formatPrice(item.price)}</p>

                    <div class="quantity-controls">

                        <button
                            type="button"
                            data-action="decrease"
                            data-name="${safeAttributeName}">
                            −
                        </button>

                        <span>${Number(item.quantity)}</span>

                        <button
                            type="button"
                            data-action="increase"
                            data-name="${safeAttributeName}">
                            +
                        </button>

                    </div>

                </div>

                <button
                    type="button"
                    class="remove-item"
                    data-action="remove"
                    data-name="${safeAttributeName}">
                    Remove
                </button>

            </div>
        `;

    }).join("");

    summary.innerHTML = `
        <div class="cart-total">

            <span>Subtotal</span>

            <span>${formatPrice(total)}</span>

        </div>

        <div class="cart-footer">

            <button type="button" id="place-order-button">
                Place Order
            </button>

            <button type="button" id="continue-shopping-button">
                Continue Shopping
            </button>

        </div>
    `;

    document.getElementById("place-order-button")
        .addEventListener("click", placeOrder);

    document.getElementById("continue-shopping-button")
        .addEventListener("click", closeCart);

}


// =====================================
// OPEN CART
// =====================================

function viewCart() {

    createCartDrawer();

    renderCart();

    document.getElementById("cart-overlay")
        .classList.add("active");

    document.body.style.overflow = "hidden";

}


// =====================================
// CLOSE CART
// =====================================

function closeCart() {

    const overlay = document.getElementById("cart-overlay");

    if (overlay) {
        overlay.classList.remove("active");
    }

    document.body.style.overflow = "";

}


// =====================================
// NOTIFICATION
// =====================================

function showNotification(message) {

    const existing = document.querySelector(
        ".cart-notification"
    );

    if (existing) {
        existing.remove();
    }

    const notification = document.createElement("div");

    notification.className = "cart-notification";

    notification.textContent = "✓ " + message;

    document.body.appendChild(notification);

    setTimeout(() => {

        notification.remove();

    }, 2200);

}


// =====================================
// PLACE ORDER USING AWS
// =====================================

async function placeOrder() {

    if (cartItems.length === 0) {

        showNotification("Your cart is empty!");

        return;

    }

    const checkoutButton = document.getElementById(
        "place-order-button"
    );

    if (checkoutButton) {

        checkoutButton.disabled = true;

        checkoutButton.textContent = "Processing...";

    }

    try {

        const response = await fetch(ORDER_API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                userId: USER_ID,

                items: cartItems

            })

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.message || "Order could not be placed"
            );

        }

        const orderId = data.order.orderId;

        const orderTotal = data.order.total;

        // CLEAR CART AFTER SUCCESSFUL ORDER

        cartItems = [];

        localStorage.setItem(
            CART_STORAGE_KEY,
            JSON.stringify(cartItems)
        );

        clearTimeout(cartSyncTimer);

        // DELETE CART FROM DYNAMODB

        try {

            const deleteResponse = await fetch(
                `${CART_API_URL}/${encodeURIComponent(USER_ID)}`,
                {
                    method: "DELETE"
                }
            );

            if (!deleteResponse.ok) {

                console.error("AWS cart cleanup failed");

            }

        } catch (deleteError) {

            console.error(
                "AWS cart cleanup error:",
                deleteError
            );

        }

        updateCartCount();

        renderCart();

        closeCart();

        alert(
            "Order placed successfully!\n\n" +
            "Order ID: " + orderId + "\n" +
            "Total: " + formatPrice(orderTotal)
        );

    } catch (error) {

        console.error("Checkout error:", error);

        alert(
            "Unable to place order: " + error.message
        );

        if (checkoutButton) {

            checkoutButton.disabled = false;

            checkoutButton.textContent = "Place Order";

        }

    }

}


// =====================================
// FILTER PRODUCTS BY CATEGORY
// =====================================

function filterCategory(category) {

    selectedCategory = category;

    applyProductFilters();

    const heading = document.getElementById(
        "products-heading"
    );

    const description = document.getElementById(
        "products-description"
    );

    if (heading) {

        heading.textContent =
            category === "All"
                ? "Trending Products"
                : category;

    }

    if (description) {

        description.textContent =
            category === "All"
                ? "Discover popular picks selected for you."
                : "Explore our " + category + " collection.";

    }

    const productsSection = document.getElementById("products");

    if (productsSection) {

        productsSection.scrollIntoView({
            behavior: "smooth"
        });

    }

}


// =====================================
// APPLY CATEGORY AND SEARCH FILTERS
// =====================================

function applyProductFilters() {

    const products = document.querySelectorAll(
        ".product-container .product-card"
    );

    let visibleCount = 0;

    products.forEach(product => {

        const category =
            (product.dataset.category || "").trim().toLowerCase();

        const name =
            (product.dataset.name ||
             product.querySelector("h3")?.textContent ||
             "").toLowerCase();

        const matchesCategory =
            selectedCategory === "All" ||
            category === selectedCategory.toLowerCase();

        const matchesSearch =
            name.includes(searchQuery);

        const visible =
            matchesCategory && matchesSearch;

        product.style.display = visible ? "" : "none";

        if (visible) {
            visibleCount++;
        }

    });

    const container = document.querySelector(".product-container");

    if (!container) return;

    let message = document.getElementById("no-products-message");

    if (visibleCount === 0) {

        if (!message) {

            message = document.createElement("div");

            message.id = "no-products-message";

            message.className = "no-products";

            container.appendChild(message);

        }

        message.innerHTML = `
            <h3>No products found</h3>
            <p>We couldn't find products in this category yet.</p>
        `;

    } else if (message) {

        message.remove();

    }

}


// =====================================
// PRODUCT SEARCH
// =====================================

function setupProductSearch() {

    const searchInput = document.getElementById(
        "product-search"
    );

    if (!searchInput || searchInput.dataset.initialized) {
        return;
    }

    searchInput.dataset.initialized = "true";

    searchInput.addEventListener("input", function() {

        searchQuery = this.value.trim().toLowerCase();

        applyProductFilters();

    });

}


// =====================================
// LOAD PRODUCTS FROM AWS
// =====================================

async function loadAWSProducts() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {

            throw new Error("Product API request failed");

        }

        const data = await response.json();

        if (!Array.isArray(data.products)) {

            throw new Error("Invalid product response from AWS");

        }

        console.log(
            "Products loaded from AWS:",
            data.products
        );

        const container = document.querySelector(
            ".product-container"
        );

        if (!container) {

            console.error("Product container not found");

            return;

        }

        // KEEP EXISTING HTML PRODUCTS IF AWS RETURNS NO PRODUCTS

        if (data.products.length === 0) {

            console.log("No AWS products available");

            return;

        }

        container.innerHTML = data.products.map(product => {

            const name = escapeHTML(product.name);

            const category = escapeHTML(product.category || "");

            const description = escapeHTML(
                product.description || ""
            );

            const price = Number(product.price || 0);

            const stock = Number(product.stock || 0);

            const image = product.imageUrl
                ? escapeHTML(product.imageUrl)
                : "";

            return `
                <div
                    class="product-card"
                    data-name="${name}"
                    data-category="${category}">

                    ${
                        image
                            ? `<img src="${image}" alt="${name}">`
                            : ""
                    }

                    <h3>${name}</h3>

                    <p>${description}</p>

                    <p>${formatPrice(price)}</p>

                    <p>Stock: ${stock}</p>

                    <button
                        type="button"
                        class="add-to-cart-button"
                        data-name="${name}"
                        data-price="${price}"
                        ${stock <= 0 ? "disabled" : ""}>

                        ${stock <= 0 ? "Out of Stock" : "Add to Cart"}

                    </button>

                </div>
            `;

        }).join("");

        // ADD PRODUCT BUTTON EVENTS

        container.addEventListener("click", function(event) {

            const button = event.target.closest(
                ".add-to-cart-button"
            );

            if (!button) return;

            addToCart(
                button.dataset.name,
                Number(button.dataset.price)
            );

        });

        applyProductFilters();

    } catch (error) {

        console.error("AWS product loading error:", error);

        // Existing HTML products remain visible if AWS fails.

    }

}


// =====================================
// APPLICATION INITIALIZATION
// =====================================

document.addEventListener("DOMContentLoaded", async function() {

    createCartDrawer();

    updateCartCount();

    renderCart();

    setupProductSearch();

    // Load AWS products and cart.

    await Promise.all([
        loadAWSProducts(),
        loadAWSCart()
    ]);

    console.log("ShopEasy application initialized");

});
