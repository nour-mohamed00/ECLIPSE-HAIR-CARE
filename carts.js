const cartPageContainer = document.querySelector(".cart-page-products");
const totalBox = document.querySelector("#cart-summary-box");
const totalPriceEl = document.querySelector("#cart-total-price");
const favoritesListContainer = document.querySelector("#favorites-list");

let cartItems = JSON.parse(localStorage.getItem("cart")) || [];
let favoriteItems = JSON.parse(localStorage.getItem("favorites")) || [];

function getSafeImgSrc(item) {
    const raw = item?.imageUrl || item?.img || item?.image || item?.src || "";
    return raw ? encodeURI(String(raw).trim()) : "";
}

function saveCartItems() {
    localStorage.setItem("cart", JSON.stringify(cartItems));
}

function saveFavoriteItems() {
    localStorage.setItem("favorites", JSON.stringify(favoriteItems));
}

function updateTotal(items) {
    if (!totalBox || !totalPriceEl) return;

    if (!Array.isArray(items) || items.length === 0) {
        totalBox.style.display = "none";
        totalPriceEl.textContent = "$0";
        return;
    }

    totalBox.style.display = "flex";
    const total = items.reduce((sum, item) => {
        const price = Number(item.price) || 0;
        const qty = Number(item.qty) || 1;
        return sum + price * qty;
    }, 0);

    totalPriceEl.textContent = `$${total}`;
}

function drawCartProducts(items) {
    if (!cartPageContainer) return;

    if (!Array.isArray(items) || items.length === 0) {
        cartPageContainer.innerHTML = `<p class="empty-cart">Your cart is currently empty.</p>`;
        updateTotal([]);
        return;
    }

    cartPageContainer.innerHTML = items
        .map((item, index) => {
            const qty = Number(item.qty) || 1;
            const price = Number(item.price) || 0;
            const imgSrc = getSafeImgSrc(item);
            return `
            <div class="product-item cart-page-card">
                <div class="product-card-content">
                    <img src="${imgSrc}" alt="${item.title || ""}" class="product-item-img" onerror="this.style.display='none'">
                    <div class="product-item-desc">
                        <h2>${item.title || ""}</h2>
                        <p>${item.description || ""}</p>
                        <div class="product-meta">
                            <span class="product-price">$${price * qty}</span>
                        </div>
                        <div class="cart-qty-controls" style="justify-content:center; margin-top:8px;">
                            <button type="button" onclick="updateCartQty(${index}, -1)">-</button>
                            <span>${qty}</span>
                            <button type="button" onclick="updateCartQty(${index}, 1)">+</button>
                        </div>
                    </div>
                    <div class="cart-page-controls">
                        <button type="button" class="remove-from-cart" onclick="removeFromCart(${index})">Remove From Cart</button>
                    </div>
                </div>
            </div>
            `;
        })
        .join("");

    updateTotal(items);
}

window.updateCartQty = function (index, delta) {
    if (!cartItems[index]) return;
    const nextQty = (Number(cartItems[index].qty) || 1) + delta;

    if (nextQty <= 0) {
        cartItems.splice(index, 1);
    } else {
        cartItems[index].qty = nextQty;
    }

    saveCartItems();
    drawCartProducts(cartItems);
};

window.removeFromCart = function (index) {
    cartItems.splice(index, 1);
    saveCartItems();
    drawCartProducts(cartItems);
};

function drawFavoritesSection() {
    if (!favoritesListContainer) return;

    favoriteItems = JSON.parse(localStorage.getItem("favorites")) || [];

    if (!Array.isArray(favoriteItems) || favoriteItems.length === 0) {
        favoritesListContainer.innerHTML = `<p class="empty-cart">No favorite products yet.</p>`;
        return;
    }

    favoritesListContainer.innerHTML = favoriteItems
        .map((item) => {
            const price = Number(item.price) || 0;
            const imgSrc = getSafeImgSrc(item);
            return `
            <div class="product-item cart-page-card">
                <div class="product-card-content">
                    <img src="${imgSrc}" alt="${item.title || ""}" class="product-item-img" onerror="this.style.display='none'">
                    <div class="product-item-desc">
                        <h2>${item.title || ""}</h2>
                        <p>${item.description || ""}</p>
                        <div class="product-meta">
                            <span class="product-price">$${price}</span>
                        </div>
                    </div>
                    <div class="cart-page-controls">
                        <button type="button" class="add-to-cart" onclick="moveFavoriteToCart(${item.id})">Add To Cart</button>
                        <button type="button" class="remove-from-cart" onclick="removeFavoriteItem(${item.id})">Remove</button>
                    </div>
                </div>
            </div>
            `;
        })
        .join("");
}

window.removeFavoriteItem = function (id) {
    const numericId = Number(id);
    favoriteItems = favoriteItems.filter((item) => Number(item.id) !== numericId);
    saveFavoriteItems();
    drawFavoritesSection();
};

window.moveFavoriteToCart = function (id) {
    const numericId = Number(id);
    const chosenItem = favoriteItems.find((item) => Number(item.id) === numericId);
    if (!chosenItem) return;

    const existingIndex = cartItems.findIndex((item) => Number(item.id) === numericId);
    if (existingIndex !== -1) {
        cartItems[existingIndex].qty = (Number(cartItems[existingIndex].qty) || 1) + 1;
    } else {
        cartItems.push({ ...chosenItem, qty: 1 });
    }

    saveCartItems();
    drawCartProducts(cartItems);
};

drawCartProducts(cartItems);
drawFavoritesSection();
