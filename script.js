
// ==========================================
// OLA'S BARBECUE - WEBSITE FUNCTIONALITY
// ==========================================


// 1. PAGE LOADER

window.addEventListener("load", () => {
    const loader = document.getElementById("loader");

    if (loader) {
        setTimeout(() => {
            loader.classList.add("hidden");
        }, 700);
    }
});


// 2. MOBILE NAVIGATION

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        navLinks.classList.toggle("active");

        const isOpen = navLinks.classList.contains("active");
        menuToggle.textContent = isOpen ? "✕" : "☰";
    });

    document.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("active");
            menuToggle.textContent = "☰";
        });
    });
}


// 3. HEADER SCROLL EFFECT

const header = document.getElementById("header");

window.addEventListener("scroll", () => {
    if (header) {
        header.classList.toggle("scrolled", window.scrollY > 50);
    }
});


// 4. SCROLL REVEAL ANIMATIONS

const revealElements = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.12
});

revealElements.forEach(element => {
    revealObserver.observe(element);
});


// 5. CURRENT YEAR

const yearElement = document.getElementById("year");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}


// 6. MENU DATA

const menuData = {
    catfish: [
        { name: "Catfish Barbecue - Standard", price: 3500 },
        { name: "Catfish Barbecue - Medium", price: 5000 },
        { name: "Catfish Barbecue - Big", price: 8000 }
    ],

    croaker: [
        { name: "Croaker Fish Barbecue - Small", price: 7000 },
        { name: "Croaker Fish Barbecue - Large", price: 15000 }
    ],

    rabbit: [
        { name: "Rabbit Grills - Standard", price: 25000 },
        { name: "Rabbit Grills - Platinum", price: 40000 }
    ],

    sides: [
        { name: "Plantain", price: 1000 },
        { name: "Yam Fries", price: 1000 },
        { name: "Potato Fries", price: 1000 },
        { name: "Coleslaw", price: 1000 },
        { name: "Noodles", price: 1000 }
    ]
};


// 7. SHOPPING CART

let cart = [];

const cartItems = document.getElementById("cartItems");
const cartEmpty = document.getElementById("cartEmpty");
const cartTotal = document.getElementById("cartTotal");
const cartCount = document.getElementById("cartCount");
const cartItemsCount = document.getElementById("cartItemsCount");

function formatMoney(amount) {
    return "₦" + amount.toLocaleString("en-NG");
}

function updateCart() {

    if (!cartItems) return;

    cartItems.innerHTML = "";

    let total = 0;
    let itemCount = 0;

    cart.forEach((item, index) => {

        total += item.price * item.quantity;
        itemCount += item.quantity;

        const itemElement = document.createElement("div");
        itemElement.className = "cart-item";

        const details = document.createElement("div");

        const name = document.createElement("h4");
        name.textContent = item.name;

        const quantity = document.createElement("p");
        quantity.textContent = "Quantity: " + item.quantity;

        const controls = document.createElement("div");
        controls.className = "quantity-controls";

        const minus = document.createElement("button");
        minus.type = "button";
        minus.textContent = "−";
        minus.setAttribute("aria-label", "Decrease quantity");
        minus.addEventListener("click", () => changeQuantity(index, -1));

        const plus = document.createElement("button");
        plus.type = "button";
        plus.textContent = "+";
        plus.setAttribute("aria-label", "Increase quantity");
        plus.addEventListener("click", () => changeQuantity(index, 1));

        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Remove";
        remove.className = "remove-item";
        remove.addEventListener("click", () => removeItem(index));

        controls.append(minus, plus, remove);
        details.append(name, quantity, controls);

        const price = document.createElement("span");
        price.className = "cart-item-price";
        price.textContent = formatMoney(item.price * item.quantity);

        itemElement.append(details, price);
        cartItems.appendChild(itemElement);
    });

    if (cartTotal) cartTotal.textContent = formatMoney(total);
    if (cartCount) cartCount.textContent = itemCount;

    if (cartItemsCount) {
        cartItemsCount.textContent =
            itemCount + (itemCount === 1 ? " item" : " items");
    }

    if (cartEmpty) {
        cartEmpty.style.display = cart.length === 0 ? "block" : "none";
    }
}


// 8. ADD ITEM TO CART

function addToCart(product, quantity = 1) {

    const existingItem = cart.find(item => item.name === product.name);

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            name: product.name,
            price: product.price,
            quantity: quantity
        });
    }

    updateCart();
}


// 9. CHANGE ITEM QUANTITY

function changeQuantity(index, change) {

    if (!cart[index]) return;

    cart[index].quantity += change;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    updateCart();
}


// 10. REMOVE ITEM

function removeItem(index) {
    cart.splice(index, 1);
    updateCart();
}


// 11. CUSTOM MENU SELECTION POPUP

const menuModal = document.getElementById("menuModal");
const modalTitle = document.getElementById("modalTitle");
const modalDescription = document.getElementById("modalDescription");
const modalOptions = document.getElementById("modalOptions");
const modalQuantity = document.getElementById("modalQuantity");
const modalDecrease = document.getElementById("modalDecrease");
const modalIncrease = document.getElementById("modalIncrease");
const addToCartButton = document.getElementById("addToCart");
const closeModal = document.getElementById("closeModal");

const modalQuantitySection =
    document.getElementById("modalQuantitySection");

let selectedProducts = [];
let sideQuantities = {};
let selectedQuantity = 1;
let currentCategory = "";

const categoryNames = {
    catfish: "Catfish Barbecue",
    croaker: "Croaker Fish Barbecue",
    rabbit: "Rabbit Grills",
    sides: "Delicious Sides"
};


// UPDATE POPUP BUTTON AND TOTAL

function updateModalButton() {

    if (currentCategory === "sides") {

        const total = menuData.sides.reduce((sum, product) => {
            return sum + product.price * (sideQuantities[product.name] || 0);
        }, 0);

        if (total === 0) {
            addToCartButton.textContent = "Select Your Sides";
        } else {
            addToCartButton.textContent =
                "Add to Order · " + formatMoney(total);
        }

        return;
    }

    if (selectedProducts.length === 0) {
        addToCartButton.textContent = "Select an Option";
        return;
    }

    const total = selectedProducts.reduce((sum, product) => {
        return sum + product.price * selectedQuantity;
    }, 0);

    addToCartButton.textContent =
        "Add to Order · " + formatMoney(total);
}


// OPEN MENU POPUP

function openMenuModal(category) {

    const products = menuData[category];

    if (!products) return;

    currentCategory = category;
    selectedProducts = [];
    sideQuantities = {};
    selectedQuantity = 1;

    modalTitle.textContent = categoryNames[category];

    modalDescription.textContent =
        category === "sides"
            ? "Choose your sides and set a quantity for each."
            : "Choose your preferred option.";

    modalQuantity.textContent = selectedQuantity;

    if (modalQuantitySection) {
        modalQuantitySection.style.display =
            category === "sides" ? "none" : "flex";
    }

    modalOptions.innerHTML = "";

    products.forEach(product => {

        if (category === "sides") {

            sideQuantities[product.name] = 0;

            const option = document.createElement("div");
            option.className = "modal-option side-option";

            option.innerHTML = `
                <span class="side-name">${product.name}</span>

                <div class="side-quantity-controls">
                    <button type="button" class="side-decrease">−</button>
                    <strong class="side-quantity">0</strong>
                    <button type="button" class="side-increase">+</button>
                </div>

                <strong>${formatMoney(product.price)}</strong>
            `;

            const quantityDisplay =
                option.querySelector(".side-quantity");

            const decreaseButton =
                option.querySelector(".side-decrease");

            const increaseButton =
                option.querySelector(".side-increase");

            increaseButton.addEventListener("click", () => {

                sideQuantities[product.name]++;

                quantityDisplay.textContent =
                    sideQuantities[product.name];

                option.classList.add("selected");

                updateModalButton();
            });

            decreaseButton.addEventListener("click", () => {

                if (sideQuantities[product.name] > 0) {

                    sideQuantities[product.name]--;

                    quantityDisplay.textContent =
                        sideQuantities[product.name];

                    if (sideQuantities[product.name] === 0) {
                        option.classList.remove("selected");
                    }

                    updateModalButton();
                }
            });

            modalOptions.appendChild(option);

        } else {

            const option = document.createElement("button");

            option.type = "button";
            option.className = "modal-option";

            const productName = product.name.replace(
                categoryNames[category] + " - ",
                ""
            );

            option.innerHTML = `
                <span>${productName}</span>
                <strong>${formatMoney(product.price)}</strong>
            `;

            option.addEventListener("click", () => {

                selectedProducts = [product];

                modalOptions.querySelectorAll(".modal-option").forEach(button => {
                    button.classList.remove("selected");
                });

                option.classList.add("selected");

                updateModalButton();
            });

            modalOptions.appendChild(option);
        }
    });

    updateModalButton();

    menuModal.hidden = false;
    document.body.style.overflow = "hidden";
}


// CLOSE MENU POPUP

function hideMenuModal() {
    menuModal.hidden = true;
    document.body.style.overflow = "";
}


// OPEN POPUP WHEN MENU BUTTON IS CLICKED

document.querySelectorAll(".menu-button").forEach(button => {

    button.addEventListener("click", () => {
        openMenuModal(button.dataset.category);
    });

});


// CLOSE POPUP BUTTON

closeModal.addEventListener("click", hideMenuModal);


// CLOSE POPUP BY CLICKING OUTSIDE

menuModal.addEventListener("click", event => {

    if (event.target === menuModal) {
        hideMenuModal();
    }

});


// CLOSE POPUP WITH ESCAPE KEY

document.addEventListener("keydown", event => {

    if (event.key === "Escape" && !menuModal.hidden) {
        hideMenuModal();
    }

});


// FISH AND RABBIT QUANTITY CONTROLS

modalIncrease.addEventListener("click", () => {

    selectedQuantity++;

    modalQuantity.textContent = selectedQuantity;

    updateModalButton();
});

modalDecrease.addEventListener("click", () => {

    if (selectedQuantity > 1) {
        selectedQuantity--;
    }

    modalQuantity.textContent = selectedQuantity;

    updateModalButton();
});


// ADD SELECTED PRODUCTS TO CART

addToCartButton.addEventListener("click", () => {

    if (currentCategory === "sides") {

        const selectedSides = menuData.sides.filter(product => {
            return sideQuantities[product.name] > 0;
        });

        if (selectedSides.length === 0) {
            modalDescription.textContent =
                "Please select at least one side.";
            return;
        }

        selectedSides.forEach(product => {
            addToCart(product, sideQuantities[product.name]);
        });

    } else {

        if (selectedProducts.length === 0) {
            modalDescription.textContent =
                "Please select an option first.";
            return;
        }

        selectedProducts.forEach(product => {
            addToCart(product, selectedQuantity);
        });
    }

    hideMenuModal();

    document.getElementById("order").scrollIntoView({
        behavior: "smooth"
    });

});


// 12. DELIVERY ADDRESS FIELD

const deliveryAddress = document.getElementById("deliveryAddress");

document.querySelectorAll('input[name="fulfilment"]').forEach(radio => {

    radio.addEventListener("change", () => {

        const selectedFulfilment =
            document.querySelector('input[name="fulfilment"]:checked');

        const isDelivery =
            selectedFulfilment && selectedFulfilment.value === "Delivery";

        deliveryAddress.style.display = isDelivery ? "block" : "none";
        deliveryAddress.required = isDelivery;

        if (!isDelivery) {
            deliveryAddress.value = "";
        }
    });

});


// WHATSAPP RETURN DETECTION

let whatsappOrderPending = false;
let leftWebsiteForWhatsApp = false;

function checkWhatsAppReturn() {
    if (
        whatsappOrderPending &&
        leftWebsiteForWhatsApp &&
        !document.hidden
    ) {
        successModal.hidden = false;
        document.body.style.overflow = "hidden";

        whatsappOrderPending = false;
        leftWebsiteForWhatsApp = false;
    }
}
function checkWhatsAppReturn() {
    if (
        whatsappOrderPending &&
        leftWebsiteForWhatsApp &&
        !document.hidden
    ) {
        successModal.hidden = false;
        document.body.style.overflow = "hidden";

        whatsappOrderPending = false;
        leftWebsiteForWhatsApp = false;
    }
}

const successModal = document.getElementById("successModal");
const successClose = document.getElementById("successClose");

successClose.addEventListener("click", () => {
    cart = [];
    updateCart();

    checkoutForm.reset();

    deliveryAddress.style.display = "none";
    deliveryAddress.required = false;

    successModal.hidden = true;
    document.body.style.overflow = "";
});

document.addEventListener("visibilitychange", () => {
    if (document.hidden && whatsappOrderPending) {
        leftWebsiteForWhatsApp = true;
    } else {
        checkWhatsAppReturn();
    }
});

window.addEventListener("blur", () => {
    if (whatsappOrderPending) {
        leftWebsiteForWhatsApp = true;
    }
});

window.addEventListener("focus", checkWhatsAppReturn);

// 13. WHATSAPP CHECKOUT

const checkoutForm = document.getElementById("checkoutForm");

checkoutForm.addEventListener("submit", event => {

    event.preventDefault();

    if (cart.length === 0) {
        alert("Your basket is empty. Please add some items first.");
        return;
    }

    const customerName =
        document.getElementById("customerName").value.trim();

    const customerPhone =
        document.getElementById("customerPhone").value.trim();

    const location =
        document.getElementById("customerLocation").value;

    const fulfilment =
        document.querySelector('input[name="fulfilment"]:checked').value;

    const address =
        deliveryAddress.value.trim();

    const notes =
        document.getElementById("orderNotes").value.trim();

    if (!customerName || !customerPhone || !location) {
        alert("Please complete all required details.");
        return;
    }

    if (fulfilment === "Delivery" && !address) {
        alert("Please enter your delivery address.");
        return;
    }

    let total = 0;

    let orderMessage =
        "HELLO OLA'S BARBECUE!\n\n" +
        "I would like to place an order.\n\n" +
        "CUSTOMER DETAILS\n" +
        "Name: " + customerName + "\n" +
        "Phone: " + customerPhone + "\n" +
        "Location: " + location + "\n" +
        "Fulfilment: " + fulfilment + "\n";

    if (fulfilment === "Delivery") {
        orderMessage += "Address: " + address + "\n";
    }

    orderMessage += "\nORDER ITEMS\n";

    cart.forEach((item, index) => {

        const subtotal = item.price * item.quantity;

        total += subtotal;

        orderMessage +=
            (index + 1) + ". " + item.name + "\n" +
            "Quantity: " + item.quantity + "\n" +
            "Price: " + formatMoney(subtotal) + "\n\n";

    });

    orderMessage +=
        "TOTAL: " + formatMoney(total) + "\n\n" +
        "Payment Method: Bank Transfer\n";

    if (notes) {
        orderMessage +=
            "\nExtra Instructions: " + notes + "\n";
    }

    orderMessage +=
        "\nPlease confirm availability and provide bank transfer details.\n\n" +
        "Thank you!";

    const whatsappNumber = "2347051021994";

    const whatsappURL =
        "https://wa.me/" +
        whatsappNumber +
        "?text=" +
        encodeURIComponent(orderMessage);

    whatsappOrderPending = true;
leftWebsiteForWhatsApp = false;

window.open(whatsappURL, "_blank", "noopener,noreferrer");

});


// 14. INITIAL CART

updateCart();
