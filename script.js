// 1. Header & Auth
const userInfo = document.querySelector("#user-info");
const userD = document.querySelector("#user");
const links = document.querySelector("#links");
const logoutBtn = document.querySelector("#logout-btn");

if (localStorage.getItem("username")) {
    if (links) links.style.display = "none";
    if (userInfo) userInfo.style.display = "flex";
    if (userD) userD.innerHTML = `Hello, ${localStorage.getItem("username")}`;
}

if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
        localStorage.removeItem("username");
        localStorage.removeItem("lastname");
        localStorage.removeItem("email");
        localStorage.removeItem("password");
        window.location = "login.html";
    });
}
// 2. Read Products from HTML DOM
function getProductDataFromCard(card) {
    const rowTitle = card.closest(".category-row-group")?.querySelector(".category-row-title")?.textContent.trim() || "";
    const imgEl = card.querySelector("img");
    const imgFromTag = imgEl ? (imgEl.getAttribute("src") || "") : "";
    const imgFromAttr = card.dataset.img || card.dataset.image || card.dataset.imgUrl || "";

    let rawImg = (imgFromTag || imgFromAttr).trim();
    rawImg = rawImg.replace(/^(\.\/)?images\//i, "");

    return {
        id: Number(card.dataset.id),
        category: card.dataset.category || rowTitle,
        title: card.dataset.title || "",
        price: Number(card.dataset.price) || 0,
        description: card.dataset.desc || "",
        imageUrl: rawImg
    };
}
function findProductById(id) {
    const card = document.querySelector(`.product-item[data-id="${id}"]`);
    return card ? getProductDataFromCard(card) : null;
}
// 3. Favorites & Filter
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
const searchInput = document.querySelector("#search-input");
const categoryDropdown = document.querySelector("#category-filter-dropdown");
const categoryBtn = document.querySelector("#category-filter-btn");
const categoryLabel = categoryDropdown?.querySelector(".custom-select-label");
const categoryOptions = categoryDropdown?.querySelectorAll(".custom-select-option") || [];

let selectedCategoryValue = categoryDropdown?.dataset.value || "all";

function saveFavorites() {
    localStorage.setItem("favorites", JSON.stringify(favorites));
}

function syncFavoriteIcons() {
    const allFavIcons = document.querySelectorAll(".product-item .fav");
    allFavIcons.forEach((icon) => {
        const id = Number(icon.dataset.favId);
        const isFav = favorites.some((favItem) => Number(favItem.id) === id);
        icon.classList.toggle("active-fav", isFav);
    });
}

function filterProducts() {
    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const rowGroups = document.querySelectorAll(".category-row-group");

    rowGroups.forEach((group) => {
        const rowTitle = group.querySelector(".category-row-title")?.textContent.trim() || "";
        const cards = group.querySelectorAll(".product-item");
        let visibleInRow = 0;

        cards.forEach((card) => {
            const item = getProductDataFromCard(card);
            const itemCategory = item.category || rowTitle;
            const matchesName = item.title.toLowerCase().includes(query) || itemCategory.toLowerCase().includes(query);
            const matchesCategory = selectedCategoryValue === "all" || itemCategory === selectedCategoryValue;
            const show = matchesName && matchesCategory;

            card.style.display = show ? "" : "none";
            if (show) visibleInRow++;
        });

        group.style.display = visibleInRow > 0 ? "" : "none";
    });
}
if (searchInput) {
    searchInput.addEventListener("input", filterProducts);
}

if (categoryBtn && categoryDropdown) {
    categoryBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const isOpen = categoryDropdown.classList.toggle("open");
        categoryBtn.setAttribute("aria-expanded", String(isOpen));
    });

    categoryOptions.forEach((option) => {
        option.addEventListener("click", (e) => {
            e.stopPropagation();
            selectedCategoryValue = option.dataset.value || "all";
            categoryDropdown.dataset.value = selectedCategoryValue;
            if (categoryLabel) categoryLabel.textContent = option.textContent.trim();

            categoryOptions.forEach((opt) => opt.classList.remove("selected"));
            option.classList.add("selected");

            categoryDropdown.classList.remove("open");
            categoryBtn.setAttribute("aria-expanded", "false");
            filterProducts();
        });
    });

    document.addEventListener("click", (e) => {
        if (!categoryDropdown.contains(e.target)) {
            categoryDropdown.classList.remove("open");
            categoryBtn.setAttribute("aria-expanded", "false");
        }
    });
}

window.toggleFavorite = function (id) {
    if (!localStorage.getItem("username")) {
        window.location = "login.html";
        return;
    }

    const numericId = Number(id);
    const existIndex = favorites.findIndex((item) => Number(item.id) === numericId);

    if (existIndex !== -1) {
        favorites.splice(existIndex, 1);
    } else {
        const chosenItem = findProductById(numericId);
        if (chosenItem) favorites.push(chosenItem);
    }

    saveFavorites();
    syncFavoriteIcons();
};

syncFavoriteIcons();

// 4. Cart Logic
const cartItemContainer = document.querySelector("#cart-item");
const cartCountEL = document.querySelector("#cart-count");
let cart = JSON.parse(localStorage.getItem("cart")) || [];

function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
}

function getCartItemById(id) {
    return cart.find((item) => Number(item.id) === Number(id)) || null;
}

function syncCardCartControls() {
    const cards = document.querySelectorAll(".product-item");
    cards.forEach((card) => {
        const id = Number(card.dataset.id);
        const actionBox = card.querySelector(".product-item-action");
        if (!actionBox) return;

        const favIcon = actionBox.querySelector(".fav");
        const existingItem = getCartItemById(id);

        const oldDirectAddBtn = actionBox.querySelector(":scope > .add-to-cart");
        if (oldDirectAddBtn) {
            oldDirectAddBtn.remove();
        }

        let cartControls = actionBox.querySelector(".card-cart-controls");
        if (!cartControls) {
            cartControls = document.createElement("div");
            cartControls.className = "card-cart-controls";
            actionBox.insertBefore(cartControls, favIcon || null);
        }

        if (existingItem) {
            const qty = existingItem.qty || 1;
            cartControls.innerHTML = `
                <button type="button" class="remove-from-cart" onclick="removeFromCart(${id})">Remove To Cart</button>
                <div class="card-qty-box">
                    <button type="button" class="card-qty-btn" onclick="changeCardQty(${id}, -1)" aria-label="Decrease quantity">-</button>
                    <span class="card-qty-value">${qty}</span>
                    <button type="button" class="card-qty-btn" onclick="changeCardQty(${id}, 1)" aria-label="Increase quantity">+</button>
                </div>
            `;
        } else {
            cartControls.innerHTML = `
                <button type="button" class="add-to-cart" onclick="addToCart(${id})">Add To Cart</button>
            `;
        }
    });
}

function renderCart() {
    const totalQty = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
    if (cartCountEL) cartCountEL.textContent = totalQty;
    syncCardCartControls();

    if (!cartItemContainer) return;

    if (cart.length === 0) {
        cartItemContainer.innerHTML = `<p class="empty-cart">Your cart is empty.</p>`;
        return;
    }

    cartItemContainer.innerHTML = cart
        .map(
            (item, index) => `
            <div class="cart-row">
                <div>
                    <div class="cart-row-title">${item.title}</div>
                    <div class="cart-row-price">$${item.price}</div>
                </div>
                <div class="cart-qty-controls">
                    <button type="button" onclick="changeQty(${index}, -1)">-</button>
                    <span>${item.qty || 1}</span>
                    <button type="button" onclick="changeQty(${index}, 1)">+</button>
                </div>
            </div>
        `
        )
        .join("");
}

window.changeQty = function (index, delta) {
    if (!cart[index]) return;
    cart[index].qty = (cart[index].qty || 1) + delta;
    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }
    saveCart();
    renderCart();
};

window.changeCardQty = function (id, delta) {
    if (!localStorage.getItem("username")) {
        window.location = "login.html";
        return;
    }

    const numericId = Number(id);
    const index = cart.findIndex((item) => Number(item.id) === numericId);
    if (index === -1) return;

    const nextQty = (cart[index].qty || 1) + delta;
    if (nextQty <= 0) {
        cart.splice(index, 1);
    } else {
        cart[index].qty = nextQty;
    }

    saveCart();
    renderCart();
};

window.removeFromCart = function (id) {
    if (!localStorage.getItem("username")) {
        window.location = "login.html";
        return;
    }

    const numericId = Number(id);
    cart = cart.filter((item) => Number(item.id) !== numericId);
    saveCart();
    renderCart();
};

window.addToCart = function (id) {
    if (!localStorage.getItem("username")) {
        window.location = "login.html";
        return;
    }

    const numericId = Number(id);
    const chosenItem = findProductById(numericId);
    if (!chosenItem) return;

    const existingItem = cart.find((item) => Number(item.id) === numericId);
    if (existingItem) {
        existingItem.qty = (existingItem.qty || 1) + 1;
    } else {
        cart.push({ ...chosenItem, qty: 1 });
    }

    saveCart();
    renderCart();
};

renderCart();

// 5. Cart Dropdown Toggle
const cartToggle = document.querySelector("#cart-toggle");
const cartDropdown = document.querySelector("#cart-dropdwon");

if (cartToggle && cartDropdown) {
    cartToggle.addEventListener("click", function (e) {
        e.stopPropagation();
        cartDropdown.classList.toggle("active");
    });

    cartDropdown.addEventListener("click", function (e) {
        e.stopPropagation();
    });

    document.addEventListener("click", function () {
        cartDropdown.classList.remove("active");
    });
}