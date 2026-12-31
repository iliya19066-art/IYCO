/* ==================================================
   IYCO — VELMIRA GL 1.6
   CONFIGURATOR JAVASCRIPT
================================================== */


/* =====================================
   PRICE CONFIGURATION
===================================== */

const PRICES = {
    base: 14500,

    colors: {
        "Pearl White": 0,
        "Obsidian Black": 0,
        "Titanium Silver": 0
    },

    wheels: {
        "Standard Alloy Finish": 0,
        "Optional Alloy Finish": 450
    },

    options: {
        "Complete Equipment Package": 3700
    }
};


/* =====================================
   SELECTED CONFIGURATION
===================================== */

let selectedColor = "Pearl White";
let selectedWheel = "Standard Alloy Finish";
let currentOrderId = "";


/* =====================================
   DOM ELEMENTS
===================================== */

const completePackage = document.getElementById("completePackage");

const purchaseModal = document.getElementById("purchaseModal");
const purchaseForm = document.getElementById("purchaseForm");
const purchaseStatus = document.getElementById("purchaseStatus");

const invoiceCard = document.getElementById("invoiceCard");
const invoiceActions = document.getElementById("invoiceActions");


/* =====================================
   VEHICLE IMAGE MAPPING
===================================== */

const glWheelImages = {
    "Pearl White": {
        "Standard Alloy Finish": "../.images/1798713927307.jpg",
        "Optional Alloy Finish": "../.images/1798714374068.jpg"
    },

    "Titanium Silver": {
        "Standard Alloy Finish": "../.images/1798713991353.jpg",
        "Optional Alloy Finish": "../.images/1798714376867.jpg"
    },

    "Obsidian Black": {
        "Standard Alloy Finish": "../.images/1798713990082.jpg",
        "Optional Alloy Finish": "../.images/1798714376379.jpg"
    }
};


/* =====================================
   UPDATE VEHICLE IMAGE
===================================== */

function updateGLVehicleImage() {

    const image = document.getElementById("glVehicleImage");

    if (!image) return;

    const imagePath = glWheelImages[selectedColor]?.[selectedWheel];

    if (!imagePath) return;

    image.style.opacity = "0.35";

    image.src = imagePath;

    image.alt = `VELMIRA GL ${selectedColor} - ${selectedWheel}`;

    image.onload = () => {
        image.style.opacity = "1";
    };

    image.onerror = () => {
        image.style.opacity = "1";
        console.error("VELMIRA GL image could not be loaded:", imagePath);
    };
}


/* =====================================
   PRICE FORMAT
===================================== */

function formatPrice(price) {

    if (price === null || price === undefined) {
        return "TBD";
    }

    return "$" + price.toLocaleString("en-US");
}


/* =====================================
   GET SELECTED OPTIONS
===================================== */

function getSelectedOptions() {

    return completePackage && completePackage.checked
        ? ["Complete Equipment Package"]
        : [];
}


/* =====================================
   GET ORDER DATA
===================================== */

function getOrderData() {

    const basePrice = PRICES.base;

    const colorPrice = PRICES.colors[selectedColor] ?? 0;

    const wheelPrice = PRICES.wheels[selectedWheel] ?? 0;

    const selectedOptions = getSelectedOptions();

    const optionsPrice = selectedOptions.length
        ? PRICES.options["Complete Equipment Package"]
        : 0;

    const total =
        basePrice +
        colorPrice +
        wheelPrice +
        optionsPrice;

    return {
        orderId: currentOrderId,
        basePrice,
        color: selectedColor,
        colorPrice,
        wheel: selectedWheel,
        wheelPrice,
        selectedOptions,
        optionsPrice,
        total
    };
}


/* =====================================
   UPDATE PRICE
===================================== */

function updatePrice() {

    const order = getOrderData();

    document.getElementById("basePriceDisplay").textContent =
        formatPrice(order.basePrice);

    document.getElementById("colorPriceDisplay").textContent =
        formatPrice(order.colorPrice);

    document.getElementById("wheelPriceDisplay").textContent =
        formatPrice(order.wheelPrice);

    document.getElementById("summaryBase").textContent =
        formatPrice(order.basePrice);

    document.getElementById("summaryColor").textContent =
        order.color + " / " + formatPrice(order.colorPrice);

    document.getElementById("summaryWheels").textContent =
        order.wheel + " / " + formatPrice(order.wheelPrice);

    document.getElementById("summaryOptions").textContent =
        formatPrice(order.optionsPrice);

    document.getElementById("finalPrice").textContent =
        formatPrice(order.total);

    document.querySelectorAll(".wheel-choice").forEach(button => {

        const price = PRICES.wheels[button.dataset.name];

        const priceElement = button.querySelector(".wheel-price");

        if (priceElement) {
            priceElement.textContent = formatPrice(price);
        }

    });
}


/* =====================================
   SPECIFICATION TABS
===================================== */

const tabs = document.querySelectorAll(".gl-tab");

const panels = document.querySelectorAll(".gl-panel");

tabs.forEach(tab => {

    tab.addEventListener("click", () => {

        tabs.forEach(item => {
            item.classList.remove("active");
        });

        panels.forEach(panel => {
            panel.classList.remove("active");
        });

        tab.classList.add("active");

        const target = document.getElementById(tab.dataset.tab);

        if (target) {
            target.classList.add("active");
        }

    });

});


/* =====================================
   COLOR SELECTION
===================================== */

document.querySelectorAll(".color-choice").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".color-choice").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        selectedColor = button.dataset.name;

        updatePrice();
        updateGLVehicleImage();

    });

});


/* =====================================
   WHEEL SELECTION
===================================== */

document.querySelectorAll(".wheel-choice").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".wheel-choice").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        selectedWheel = button.dataset.name;

        updatePrice();
        updateGLVehicleImage();

    });

});


/* =====================================
   ADDITIONAL EQUIPMENT
===================================== */

if (completePackage) {

    completePackage.addEventListener("change", () => {
        updatePrice();
    });

}


/* =====================================
   INVOICE UPDATE
===================================== */

function updateInvoice(customerName, customerEmail) {

    const order = getOrderData();

    document.getElementById("invoiceNumber").textContent =
        order.orderId;

    document.getElementById("invoiceCustomerName").textContent =
        customerName;

    document.getElementById("invoiceCustomerEmail").textContent =
        customerEmail;

    document.getElementById("invoiceBase").textContent =
        formatPrice(order.basePrice);

    document.getElementById("invoiceColor").textContent =
        order.color;

    document.getElementById("invoiceWheels").textContent =
        order.wheel;

    document.getElementById("invoiceOptions").textContent =
        order.selectedOptions.length
            ? "Complete Equipment Package"
            : "None";

    document.getElementById("invoiceColorPrice").textContent =
        formatPrice(order.colorPrice);

    document.getElementById("invoiceWheelPrice").textContent =
        formatPrice(order.wheelPrice);

    document.getElementById("invoiceOptionsPrice").textContent =
        formatPrice(order.optionsPrice);

    document.getElementById("invoiceTotal").textContent =
        formatPrice(order.total);

}


/* =====================================
   OPEN PURCHASE MODAL
===================================== */

document.getElementById("buyButton").addEventListener("click", () => {

    currentOrderId =
        "IYCO-GL-" + Date.now().toString().slice(-8);

    purchaseForm.reset();

    invoiceCard.hidden = true;
    invoiceActions.hidden = true;
    purchaseForm.hidden = false;

    purchaseStatus.textContent = "";

    document.getElementById("invoiceActionStatus").textContent = "";

    document.getElementById("purchaseHeadingTitle").textContent =
        "Purchase Request";

    document.getElementById("purchaseHeadingDescription").textContent =
        "Enter your customer information to generate your personal vehicle invoice.";

    purchaseModal.classList.add("active");

    document.body.style.overflow = "hidden";

});


/* =====================================
   CLOSE PURCHASE MODAL
===================================== */

function closePurchaseModal() {

    purchaseModal.classList.remove("active");

    document.body.style.overflow = "";

}


document.getElementById("closePurchase").addEventListener(
    "click",
    closePurchaseModal
);


purchaseModal.addEventListener("click", event => {

    if (event.target === purchaseModal) {
        closePurchaseModal();
    }

});


document.addEventListener("keydown", event => {

    if (
        event.key === "Escape" &&
        purchaseModal.classList.contains("active")
    ) {
        closePurchaseModal();
    }

});


/* =====================================
   GENERATE INVOICE
===================================== */

purchaseForm.addEventListener("submit", event => {

    event.preventDefault();

    if (!purchaseForm.reportValidity()) {
        return;
    }

    const firstName =
        document.getElementById("customerFirstName").value.trim();

    const lastName =
        document.getElementById("customerLastName").value.trim();

    const customerEmail =
        document.getElementById("customerEmail").value.trim();

    if (!firstName || !lastName || !customerEmail) {

        purchaseStatus.textContent =
            "Please complete all required fields.";

        return;
    }

    const customerName = firstName + " " + lastName;

    updateInvoice(customerName, customerEmail);

    purchaseForm.hidden = true;

    invoiceCard.hidden = false;

    invoiceActions.hidden = false;

    purchaseStatus.textContent = "";

    document.getElementById("purchaseHeadingTitle").textContent =
        "Your Invoice Is Ready";

    document.getElementById("purchaseHeadingDescription").textContent =
        "Your VELMIRA GL configuration has been prepared. You can now print or save your invoice.";

    document.querySelector(".purchase-box").scrollTop = 0;

});


/* =====================================
   PRINT / SAVE PDF
===================================== */

document.getElementById("printInvoice").addEventListener("click", () => {

    window.print();

});


/* =====================================
   SCREENSHOT GUIDE
===================================== */

document.getElementById("screenshotInvoice").addEventListener("click", () => {

    document.getElementById("invoiceActionStatus").textContent =
        "To save an image, press Windows + Shift + S, then select the invoice area.";

});


/* =====================================
   BACK TO FORM
===================================== */

document.getElementById("backToConfiguration").addEventListener("click", () => {

    invoiceCard.hidden = true;

    invoiceActions.hidden = true;

    purchaseForm.hidden = false;

    document.getElementById("purchaseHeadingTitle").textContent =
        "Purchase Request";

    document.getElementById("purchaseHeadingDescription").textContent =
        "You can edit your customer information and generate the invoice again.";

    document.getElementById("invoiceActionStatus").textContent = "";

    document.querySelector(".purchase-box").scrollTop = 0;

});


/* =====================================
   INITIALIZATION
===================================== */

updatePrice();
updateGLVehicleImage();