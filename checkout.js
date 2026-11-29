if (!localStorage.getItem("username")) {
    window.location = "login.html";
}

const checkoutForm = document.querySelector("#checkout-form");
const checkoutItemsEl = document.querySelector("#checkout-items");
const subTotalEl = document.querySelector("#sub-total");
const shippingFeeEl = document.querySelector("#shipping-fee");
const grandTotalEl = document.querySelector("#grand-total");
const visaBox = document.querySelector("#visa-details");
const paymentRadios = document.querySelectorAll('input[name="payment"]');

let cart = JSON.parse(localStorage.getItem("cart")) || [];
const shippingFee = cart.length > 0 ? 10 : 0;

function renderOrderSummary() {
    if (!checkoutItemsEl || !subTotalEl || !shippingFeeEl || !grandTotalEl) return;

    if (cart.length === 0) {
        checkoutItemsEl.innerHTML = `<p class="empty-cart">No items in your cart.</p>`;
        subTotalEl.textContent = "$0";
        shippingFeeEl.textContent = "$0";
        grandTotalEl.textContent = "$0";
        return;
    }

    let subtotal = 0;
    checkoutItemsEl.innerHTML = cart
        .map((item) => {
            const qty = item.qty || 1;
            const itemTotal = (Number(item.price) || 0) * qty;
            subtotal += itemTotal;
            return `
            <div class="summary-item-row">
                <div>
                    <div class="cart-row-title">${item.title}</div>
                    <div class="cart-row-price">Qty: ${qty} × $${item.price}</div>
                </div>
                <div class="product-price">$${itemTotal}</div>
            </div>
            `;
        })
        .join("");

    subTotalEl.textContent = `$${subtotal}`;
    shippingFeeEl.textContent = `$${shippingFee}`;
    grandTotalEl.textContent = `$${subtotal + shippingFee}`;
}

paymentRadios.forEach((radio) => {
    radio.addEventListener("change", function () {
        if (!visaBox) return;
        if (this.value === "visa") {
            visaBox.classList.add("active");
        } else {
            visaBox.classList.remove("active");
        }
    });
});

if (checkoutForm) {
    checkoutForm.addEventListener("submit", function (e) {
        e.preventDefault();

        if (cart.length === 0) {
            alert("Your cart is empty!");
            return;
        }

        const fullName = document.querySelector("#full-name")?.value.trim() || "";
        const phone = document.querySelector("#phone")?.value.trim() || "";
        const city = document.querySelector("#city")?.value.trim() || "";
        const area = document.querySelector("#area")?.value.trim() || "";
        const street = document.querySelector("#street")?.value.trim() || "";
        const notes = document.querySelector("#notes")?.value.trim() || "";
        const checkedPayment = document.querySelector('input[name="payment"]:checked');
        const paymentMethod = checkedPayment ? checkedPayment.value : "cod";

        if (!fullName || !phone || !city || !area || !street) {
            alert("Please fill in all required shipping details.");
            return;
        }

        if (paymentMethod === "visa") {
            const cardName = document.querySelector("#card-name")?.value.trim() || "";
            const cardNumber = (document.querySelector("#card-number")?.value || "").replace(/\s+/g, "");
            const cardExpiry = document.querySelector("#card-expiry")?.value.trim() || "";
            const cardCvv = (document.querySelector("#card-cvv")?.value || "").trim();

            if (!cardName || cardNumber.length < 16 || !cardExpiry || cardCvv.length < 3) {
                alert("Please enter valid Visa card details.");
                return;
            }
        }

        const order = {
            id: Date.now(),
            customer: { fullName, phone, city, area, street, notes },
            paymentMethod,
            items: cart,
            total: grandTotalEl ? grandTotalEl.textContent : "$0",
            date: new Date().toLocaleString()
        };

        const orders = JSON.parse(localStorage.getItem("orders")) || [];
        orders.push(order);
        localStorage.setItem("orders", JSON.stringify(orders));

        localStorage.removeItem("cart");
        alert(`Thank you, ${fullName}! Your order has been confirmed (${paymentMethod === "visa" ? "Visa" : "Cash on Delivery"}).`);
        window.location = "home.html";
    });
}

renderOrderSummary();