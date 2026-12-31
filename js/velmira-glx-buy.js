/* ==================================================
   IYCO — VELMIRA GLX
   VEHICLE CONFIGURATOR
================================================== */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    /* =====================================
       CONFIGURATION DATA
    ===================================== */

    const CONFIG = {
        basePrice: 19500,
        wheelUpgrade: 450,
        equipmentPackage: 3000,

        colors: {
            "Pearl White": {
                price: 0,
                wheels: {
                    "Standard Alloy Finish": "../.images/1798722161225.jpg",
                    "Optional Alloy Finish": "../.images/1798715875173.jpg"
                }
            },

            "Champagne Grey": {
                price: 0,
                wheels: {
                    "Standard Alloy Finish": "../.images/1798715769741.jpg",
                    "Optional Alloy Finish": "../.images/1798715878956.jpg"
                }
            },

            "Deep Ocean Blue": {
                price: 0,
                wheels: {
                    "Standard Alloy Finish": "../.images/1798715766070.jpg",
                    "Optional Alloy Finish": "../.images/1798715877706.jpg"
                }
            },

            "Obsidian Black": {
                price: 0,
                wheels: {
                    "Standard Alloy Finish": "../.images/1798715764793.jpg",
                    "Optional Alloy Finish": "../.images/1798715875727.jpg"
                }
            }
        }
    };


    /* =====================================
       STATE
    ===================================== */

    const state = {
        color: "Pearl White",
        wheel: "Standard Alloy Finish",
        packageSelected: false
    };


    /* =====================================
       ELEMENTS
    ===================================== */

    const get = id => document.getElementById(id);

    const elements = {
        vehicleImage: get("glxVehicleImage"),

        colorButtons: document.querySelectorAll(".glx-color-choice"),
        wheelButtons: document.querySelectorAll(".glx-wheel-choice"),

        packageCheckbox: get("glxPackageCheckbox"),

        basePrice: get("glxBasePrice"),
        colorPrice: get("glxColorPrice"),
        wheelPrice: get("glxWheelPrice"),

        summaryBase: get("glxSummaryBase"),
        selectedColorText: get("glxSelectedColorText"),
        selectedWheelText: get("glxSelectedWheelText"),
        optionsPrice: get("glxOptionsPrice"),
        totalPrice: get("glxTotalPrice"),

        modal: get("glxPurchaseModal"),
        closeModal: get("glxPurchaseClose"),
        buyButton: get("glxBuyButton"),

        form: get("glxPurchaseForm"),
        firstName: get("glxCustomerFirstName"),
        lastName: get("glxCustomerLastName"),
        email: get("glxCustomerEmail"),
        purchaseStatus: get("glxPurchaseStatus"),

        invoiceCard: get("glxInvoiceCard"),
        invoiceActions: get("glxInvoiceActions"),

        invoiceNumber: get("glxInvoiceNumber"),
        invoiceCustomerName: get("glxInvoiceCustomerName"),
        invoiceCustomerEmail: get("glxInvoiceCustomerEmail"),

        invoiceBase: get("glxInvoiceBase"),
        invoiceColor: get("glxInvoiceColor"),
        invoiceWheels: get("glxInvoiceWheels"),
        invoiceOptions: get("glxInvoiceOptions"),

        invoiceColorPrice: get("glxInvoiceColorPrice"),
        invoiceWheelPrice: get("glxInvoiceWheelPrice"),
        invoiceOptionsPrice: get("glxInvoiceOptionsPrice"),
        invoiceTotal: get("glxInvoiceTotal"),

        printInvoice: get("glxPrintInvoice"),
        screenshotInvoice: get("glxScreenshotInvoice"),
        backToForm: get("glxBackToForm"),

        invoiceActionStatus: get("glxInvoiceActionStatus"),

        purchaseHeadingTitle: get("glxPurchaseHeadingTitle"),
        purchaseHeadingDescription: get("glxPurchaseHeadingDescription")
    };


    /* =====================================
       REQUIRED ELEMENT CHECK
    ===================================== */

    const requiredElements = [
        "vehicleImage",
        "packageCheckbox",
        "basePrice",
        "colorPrice",
        "wheelPrice",
        "summaryBase",
        "selectedColorText",
        "selectedWheelText",
        "optionsPrice",
        "totalPrice",
        "modal",
        "closeModal",
        "buyButton",
        "form",
        "firstName",
        "lastName",
        "email",
        "purchaseStatus",
        "invoiceCard",
        "invoiceActions",
        "invoiceNumber",
        "invoiceCustomerName",
        "invoiceCustomerEmail",
        "invoiceBase",
        "invoiceColor",
        "invoiceWheels",
        "invoiceOptions",
        "invoiceColorPrice",
        "invoiceWheelPrice",
        "invoiceOptionsPrice",
        "invoiceTotal",
        "printInvoice",
        "screenshotInvoice",
        "backToForm",
        "invoiceActionStatus",
        "purchaseHeadingTitle",
        "purchaseHeadingDescription"
    ];

    const missingElements = requiredElements.filter(
        key => !elements[key]
    );

    if (missingElements.length > 0) {
        console.error(
            "VELMIRA GLX: Required HTML elements are missing:",
            missingElements
        );
        return;
    }


    /* =====================================
       PRICE FORMAT
    ===================================== */

    function formatPrice(value) {
        return "$" + Number(value).toLocaleString("en-US");
    }


    /* =====================================
       CURRENT IMAGE PATH
    ===================================== */

    function getCurrentVehicleImage() {
        const colorData = CONFIG.colors[state.color];

        if (!colorData) return null;

        return colorData.wheels[state.wheel] || null;
    }


    /* =====================================
       UPDATE MAIN VEHICLE IMAGE
    ===================================== */

    function updateVehicleImage() {
        const newImagePath = getCurrentVehicleImage();

        if (!newImagePath) {
            console.error("VELMIRA GLX: Vehicle image not found.");
            return;
        }

        const currentPath = elements.vehicleImage.getAttribute("src");

        if (currentPath === newImagePath) return;

        const imageLoader = new Image();

        elements.vehicleImage.classList.add("is-changing");

        imageLoader.onload = () => {
            elements.vehicleImage.src = newImagePath;
            elements.vehicleImage.alt =
                "IYCO VELMIRA GLX — " +
                state.color +
                " — " +
                state.wheel;

            elements.vehicleImage.classList.remove("is-changing");
        };

        imageLoader.onerror = () => {
            elements.vehicleImage.classList.remove("is-changing");

            console.error(
                "VELMIRA GLX: Could not load vehicle image:",
                newImagePath
            );
        };

        imageLoader.src = newImagePath;

        if (imageLoader.complete && imageLoader.naturalWidth > 0) {
            elements.vehicleImage.src = newImagePath;
            elements.vehicleImage.alt =
                "IYCO VELMIRA GLX — " +
                state.color +
                " — " +
                state.wheel;

            elements.vehicleImage.classList.remove("is-changing");
        }
    }


    /* =====================================
       GET CURRENT PRICES
    ===================================== */

    function getPrices() {
        const colorData = CONFIG.colors[state.color];

        const base = CONFIG.basePrice;
        const color = colorData.price;

        const wheel =
            state.wheel === "Optional Alloy Finish"
                ? CONFIG.wheelUpgrade
                : 0;

        const equipment = state.packageSelected
            ? CONFIG.equipmentPackage
            : 0;

        return {
            base,
            color,
            wheel,
            equipment,
            total: base + color + wheel + equipment
        };
    }


    /* =====================================
       UPDATE PRICE DISPLAY
    ===================================== */

    function updatePrice() {
        const prices = getPrices();

        elements.basePrice.textContent =
            formatPrice(prices.base);

        elements.colorPrice.textContent =
            formatPrice(prices.color);

        elements.wheelPrice.textContent =
            formatPrice(prices.wheel);

        elements.summaryBase.textContent =
            formatPrice(prices.base);

        elements.selectedColorText.textContent =
            state.color + " / " + formatPrice(prices.color);

        elements.selectedWheelText.textContent =
            state.wheel + " / " + formatPrice(prices.wheel);

        elements.optionsPrice.textContent =
            formatPrice(prices.equipment);

        elements.totalPrice.textContent =
            formatPrice(prices.total);
    }


    /* =====================================
       UPDATE ACTIVE BUTTONS
    ===================================== */

    function updateActiveButtons() {
        elements.colorButtons.forEach(button => {
            const isActive = button.dataset.color === state.color;

            button.classList.toggle("active", isActive);
            button.setAttribute("aria-pressed", String(isActive));
        });

        elements.wheelButtons.forEach(button => {
            const isActive = button.dataset.wheel === state.wheel;

            button.classList.toggle("active", isActive);
            button.setAttribute("aria-pressed", String(isActive));
        });
    }


    /* =====================================
       UPDATE COMPLETE CONFIGURATION
    ===================================== */

    function updateConfiguration() {
        updateActiveButtons();
        updateVehicleImage();
        updatePrice();
    }


    /* =====================================
       COLOR SELECTION
    ===================================== */

    elements.colorButtons.forEach(button => {
        button.addEventListener("click", () => {
            const selectedColor = button.dataset.color;

            if (!CONFIG.colors[selectedColor]) {
                console.warn(
                    "VELMIRA GLX: Unknown color:",
                    selectedColor
                );
                return;
            }

            state.color = selectedColor;

            updateConfiguration();
        });
    });


    /* =====================================
       WHEEL SELECTION
    ===================================== */

    elements.wheelButtons.forEach(button => {
        button.addEventListener("click", () => {
            const selectedWheel = button.dataset.wheel;

            if (
                selectedWheel !== "Standard Alloy Finish" &&
                selectedWheel !== "Optional Alloy Finish"
            ) {
                console.warn(
                    "VELMIRA GLX: Unknown wheel option:",
                    selectedWheel
                );
                return;
            }

            state.wheel = selectedWheel;

            updateConfiguration();
        });
    });


    /* =====================================
       EQUIPMENT PACKAGE
    ===================================== */

    elements.packageCheckbox.addEventListener("change", () => {
        state.packageSelected =
            elements.packageCheckbox.checked;

        updatePrice();
    });


    /* =====================================
       SPECIFICATION TABS
    ===================================== */

    const specificationTabs =
        document.querySelectorAll(".gl-tab");

    const specificationPanels =
        document.querySelectorAll(".gl-panel");

    specificationTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            const targetId = tab.dataset.tab;
            const targetPanel = get(targetId);

            if (!targetPanel) return;

            specificationTabs.forEach(item => {
                item.classList.remove("active");
                item.setAttribute("aria-selected", "false");
            });

            specificationPanels.forEach(panel => {
                panel.classList.remove("active");
            });

            tab.classList.add("active");
            tab.setAttribute("aria-selected", "true");

            targetPanel.classList.add("active");
        });
    });


    /* =====================================
       MODAL OPEN
    ===================================== */

    function openPurchaseModal() {
        elements.modal.classList.add("active");
        elements.modal.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

        elements.form.hidden = false;
        elements.invoiceCard.hidden = true;
        elements.invoiceActions.hidden = true;

        elements.purchaseStatus.textContent = "";
        elements.invoiceActionStatus.textContent = "";

        elements.purchaseHeadingTitle.textContent =
            "Purchase Request";

        elements.purchaseHeadingDescription.textContent =
            "Enter your customer information to generate your personal vehicle invoice.";

        window.setTimeout(() => {
            elements.firstName.focus();
        }, 150);
    }


    /* =====================================
       MODAL CLOSE
    ===================================== */

    function closePurchaseModal() {
        elements.modal.classList.remove("active");
        elements.modal.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";
    }


    elements.buyButton.addEventListener(
        "click",
        openPurchaseModal
    );

    elements.closeModal.addEventListener(
        "click",
        closePurchaseModal
    );


    /* =====================================
       CLOSE MODAL OUTSIDE BOX
    ===================================== */

    elements.modal.addEventListener("click", event => {
        if (event.target === elements.modal) {
            closePurchaseModal();
        }
    });


    /* =====================================
       ESCAPE KEY
    ===================================== */

    document.addEventListener("keydown", event => {
        if (
            event.key === "Escape" &&
            elements.modal.classList.contains("active")
        ) {
            closePurchaseModal();
        }
    });


    /* =====================================
       INVOICE REFERENCE
    ===================================== */

    function generateInvoiceNumber() {
        const now = new Date();

        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");

        const randomNumber = Math.floor(
            1000 + Math.random() * 9000
        );

        return `IYCO-GLX-${year}${month}${day}-${randomNumber}`;
    }


    /* =====================================
       INVOICE DATA
    ===================================== */

    function generateInvoice() {
        const firstName = elements.firstName.value.trim();
        const lastName = elements.lastName.value.trim();
        const email = elements.email.value.trim();

        if (!firstName || !lastName || !email) {
            elements.purchaseStatus.textContent =
                "Please complete all required fields.";
            return;
        }

        const prices = getPrices();
        const fullName = `${firstName} ${lastName}`;

        elements.invoiceNumber.textContent =
            generateInvoiceNumber();

        elements.invoiceCustomerName.textContent =
            fullName;

        elements.invoiceCustomerEmail.textContent =
            email;

        elements.invoiceBase.textContent =
            formatPrice(prices.base);

        elements.invoiceColor.textContent =
            state.color;

        elements.invoiceWheels.textContent =
            state.wheel;

        elements.invoiceOptions.textContent =
            state.packageSelected
                ? "Complete Equipment Package"
                : "Not Selected";

        elements.invoiceColorPrice.textContent =
            formatPrice(prices.color);

        elements.invoiceWheelPrice.textContent =
            formatPrice(prices.wheel);

        elements.invoiceOptionsPrice.textContent =
            formatPrice(prices.equipment);

        elements.invoiceTotal.textContent =
            formatPrice(prices.total);

        elements.form.hidden = true;
        elements.invoiceCard.hidden = false;
        elements.invoiceActions.hidden = false;

        elements.purchaseHeadingTitle.textContent =
            "Your Invoice Is Ready";

        elements.purchaseHeadingDescription.textContent =
            "Review your VELMIRA GLX configuration and estimated price below.";

        elements.purchaseStatus.textContent = "";

        elements.invoiceCard.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }


    /* =====================================
       FORM SUBMISSION
    ===================================== */

    elements.form.addEventListener("submit", event => {
        event.preventDefault();

        if (!elements.form.reportValidity()) return;

        generateInvoice();
    });


    /* =====================================
       PRINT / SAVE PDF
    ===================================== */

    elements.printInvoice.addEventListener("click", () => {
        elements.invoiceActionStatus.textContent =
            "Use your browser's print window to print or save the invoice as PDF.";

        window.print();
    });


    /* =====================================
       SCREENSHOT GUIDE
    ===================================== */

    elements.screenshotInvoice.addEventListener("click", () => {
        elements.invoiceActionStatus.textContent =
            "Press Windows + Shift + S, select the invoice area, and save the captured image.";
    });


    /* =====================================
       BACK TO FORM
    ===================================== */

    elements.backToForm.addEventListener("click", () => {
        elements.invoiceCard.hidden = true;
        elements.invoiceActions.hidden = true;
        elements.form.hidden = false;

        elements.purchaseHeadingTitle.textContent =
            "Purchase Request";

        elements.purchaseHeadingDescription.textContent =
            "Enter your customer information to generate your personal vehicle invoice.";

        elements.invoiceActionStatus.textContent = "";

        elements.form.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });


    /* =====================================
       INITIALIZATION
    ===================================== */

    elements.modal.setAttribute("aria-hidden", "true");

    state.packageSelected =
        elements.packageCheckbox.checked;

    updateConfiguration();

});