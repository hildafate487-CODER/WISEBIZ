
"use strict";

/* =================================
   WISEBIZ UGANDA
   BUSINESS MANAGEMENT APPLICATION
================================= */

// LOCAL STORAGE
const STORAGE_KEY = "wisebiz_uganda_data_v1";

let businessData = {
    sales: [],
    expenses: [],
    inventory: []
};

// LOAD SAVED DATA
function loadData() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (savedData) {
            const parsed = JSON.parse(savedData);

            businessData = {
                sales: Array.isArray(parsed.sales) ? parsed.sales : [],
                expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
                inventory: Array.isArray(parsed.inventory) ? parsed.inventory : []
            };
        }
    } catch (error) {
        console.error("Could not load business data:", error);
    }
}

// SAVE DATA
function saveData() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(businessData)
        );
    } catch (error) {
        alert("Unable to save data on this device.");
        console.error(error);
    }
}

// FORMAT UGANDAN CURRENCY
function formatCurrency(amount) {
    return "UGX " + Number(amount || 0).toLocaleString("en-UG");
}

// TODAY'S DATE
function getToday() {
    return new Date().toLocaleDateString("en-UG");
}


/* =================================
   LOGIN AND LOGOUT
================================= */

const loginForm = document.getElementById("loginForm");
const loginPage = document.getElementById("loginPage");
const appPage = document.getElementById("appPage");
const loginMessage = document.getElementById("loginMessage");

// SHOW MAIN APPLICATION
function showApplication() {
    if (loginPage) {
        loginPage.classList.add("hidden");
    }

    if (appPage) {
        appPage.classList.remove("hidden");
    }

    const loggedInUser = document.getElementById("loggedInUser");

    if (loggedInUser) {
        loggedInUser.textContent =
            sessionStorage.getItem("wisebiz_username") || "User";
    }

    displaySales();
    displayExpenses();
    displayInventory();
    updateDashboard();
}

// LOGIN
if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        if (!username || !password) {
            if (loginMessage) {
                loginMessage.textContent =
                    "Please enter your username and password.";
            }
            return;
        }

        // DEMO LOGIN ONLY - NOT SECURE AUTHENTICATION
        sessionStorage.setItem("wisebiz_logged_in", "true");
        sessionStorage.setItem("wisebiz_username", username);

        if (loginMessage) {
            loginMessage.textContent = "";
        }

        showApplication();
    });
}

// LOGOUT
function logout() {
    sessionStorage.removeItem("wisebiz_logged_in");
    sessionStorage.removeItem("wisebiz_username");

    if (appPage) {
        appPage.classList.add("hidden");
    }

    if (loginPage) {
        loginPage.classList.remove("hidden");
    }

    if (loginForm) {
        loginForm.reset();
    }

    if (loginMessage) {
        loginMessage.textContent = "";
    }
}

const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {
    logoutButton.addEventListener("click", logout);
}

// RESTORE CURRENT SESSION
if (sessionStorage.getItem("wisebiz_logged_in") === "true") {
    showApplication();
}


/* =================================
   LOGIN BACKGROUND IMAGE
================================= */

const backgroundImageInput = document.getElementById("backgroundImage");

if (backgroundImageInput) {
    backgroundImageInput.addEventListener("change", function(event) {
        const file = event.target.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image.");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert("Please select an image smaller than 2 MB.");
            return;
        }

        const reader = new FileReader();

        reader.onload = function() {
            if (loginPage) {
                loginPage.style.backgroundImage =
                    "url('" + reader.result + "')";
            }
        };

        reader.readAsDataURL(file);
    });
}


/* =================================
   NAVIGATION
================================= */

const navigationButtons = document.querySelectorAll(".nav-link");

navigationButtons.forEach(function(button) {
    button.addEventListener("click", function() {

        const pageName = button.dataset.page;

        document.querySelectorAll(".content-section").forEach(function(section) {
            section.classList.remove("active");
        });

        navigationButtons.forEach(function(navButton) {
            navButton.classList.remove("active");
        });

        const selectedPage = document.getElementById(pageName);

        if (selectedPage) {
            selectedPage.classList.add("active");
            button.classList.add("active");

            const pageTitle = document.getElementById("pageTitle");

            if (pageTitle) {
                pageTitle.textContent = button.textContent.trim();
            }
        }
    });
});


/* =================================
   INVENTORY MANAGEMENT
================================= */

const inventoryForm = document.getElementById("inventoryForm");

if (inventoryForm) {
    inventoryForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("productName").value.trim();
        const quantity = Number(document.getElementById("productQuantity").value);
        const cost = Number(document.getElementById("productCost").value);
        const price = Number(document.getElementById("productPrice").value);

        if (!name || !Number.isInteger(quantity) || quantity < 0 ||
            !Number.isFinite(cost) || cost < 0 ||
            !Number.isFinite(price) || price < 0) {
            alert("Please enter valid product details.");
            return;
        }

        const existingProduct = businessData.inventory.find(function(product) {
            return product.name.toLowerCase() === name.toLowerCase();
        });

        if (existingProduct) {
            existingProduct.quantity += quantity;
            existingProduct.cost = cost;
            existingProduct.price = price;
        } else {
            businessData.inventory.push({
                id: Date.now(),
                name: name,
                quantity: quantity,
                cost: cost,
                price: price
            });
        }

        saveData();
        displayInventory();
        updateDashboard();

        inventoryForm.reset();

        alert("Product successfully added to inventory.");
    });
}

// DISPLAY INVENTORY
function displayInventory() {
    const table = document.getElementById("inventoryTable");

    if (!table) return;

    table.innerHTML = "";

    businessData.inventory.forEach(function(product) {
        const row = document.createElement("tr");

        const values = [
            product.name,
            product.quantity,
            formatCurrency(product.cost),
            formatCurrency(product.price)
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        table.appendChild(row);
    });
}


/* =================================
   SALES MANAGEMENT
================================= */

const salesForm = document.getElementById("salesForm");

if (salesForm) {
    salesForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("saleProduct").value.trim();
        const quantity = Number(document.getElementById("saleQuantity").value);
        const amount = Number(document.getElementById("saleAmount").value);

        if (!name || !Number.isInteger(quantity) || quantity <= 0 ||
            !Number.isFinite(amount) || amount <= 0) {
            alert("Please enter valid sales information.");
            return;
        }

        const product = businessData.inventory.find(function(item) {
            return item.name.toLowerCase() === name.toLowerCase();
        });

        if (!product) {
            alert("This product is not in inventory. Add it first.");
            return;
        }

        if (product.quantity < quantity) {
            alert("Not enough stock available. Current stock: " + product.quantity);
            return;
        }

        const unitSellingPrice = amount / quantity;

        if (unitSellingPrice < product.cost) {
            alert("The sale price is below the recorded product cost.");
            return;
        }

        // REDUCE STOCK
        product.quantity -= quantity;

        // RECORD SALE
        businessData.sales.push({
            id: Date.now(),
            product: name,
            quantity: quantity,
            amount: amount,
            costOfGoods: product.cost * quantity,
            date: getToday()
        });

        saveData();

        displaySales();
        displayInventory();
        updateDashboard();

        salesForm.reset();

        alert("Sale successfully recorded.");
    });
}

// DISPLAY SALES
function displaySales() {
    const table = document.getElementById("salesTable");

    if (!table) return;

    table.innerHTML = "";

    businessData.sales.forEach(function(sale) {
        const row = document.createElement("tr");

        const values = [
            sale.product,
            sale.quantity,
            formatCurrency(sale.amount),
            sale.date
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        table.appendChild(row);
    });
}


/* =================================
   EXPENSE MANAGEMENT
================================= */

const expenseForm = document.getElementById("expenseForm");

if (expenseForm) {
    expenseForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("expenseName").value.trim();
        const amount = Number(document.getElementById("expenseAmount").value);

        if (!name || !Number.isFinite(amount) || amount <= 0) {
            alert("Please enter valid expense information.");
            return;
        }

        businessData.expenses.push({
            id: Date.now(),
            name: name,
            amount: amount,
            date: getToday()
        });

        saveData();
        displayExpenses();
        updateDashboard();

        expenseForm.reset();

        alert("Expense successfully recorded.");
    });
}

// DISPLAY EXPENSES
function displayExpenses() {
    const table = document.getElementById("expensesTable");

    if (!table) return;

    table.innerHTML = "";

    businessData.expenses.forEach(function(expense) {
        const row = document.createElement("tr");

        const values = [
            expense.name,
            formatCurrency(expense.amount),
            expense.date
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        table.appendChild(row);
    });
}


/* =================================
   DASHBOARD AND REPORTS
================================= */

function updateDashboard() {

    const totalSales = businessData.sales.reduce(function(total, sale) {
        return total + Number(sale.amount || 0);
    }, 0);

    const totalExpenses = businessData.expenses.reduce(function(total, expense) {
        return total + Number(expense.amount || 0);
    }, 0);

    const costOfGoods = businessData.sales.reduce(function(total, sale) {
        return total + Number(sale.costOfGoods || 0);
    }, 0);

    const estimatedProfit = totalSales - costOfGoods - totalExpenses;

    const totalProducts = businessData.inventory.length;

    const salesDisplay = document.getElementById("totalSales");
    const expensesDisplay = document.getElementById("totalExpenses");
    const profitDisplay = document.getElementById("estimatedProfit");
    const productsDisplay = document.getElementById("totalProducts");

    if (salesDisplay) {
        salesDisplay.textContent = formatCurrency(totalSales);
    }

    if (expensesDisplay) {
        expensesDisplay.textContent = formatCurrency(totalExpenses);
    }

    if (profitDisplay) {
        profitDisplay.textContent = formatCurrency(estimatedProfit);
    }

    if (productsDisplay) {
        productsDisplay.textContent = totalProducts;
    }

    const reportSales = document.getElementById("reportSales");
    const reportExpenses = document.getElementById("reportExpenses");
    const reportProfit = document.getElementById("reportProfit");

    if (reportSales) {
        reportSales.textContent = formatCurrency(totalSales);
    }

    if (reportExpenses) {
        reportExpenses.textContent = formatCurrency(totalExpenses);
    }

    if (reportProfit) {
        reportProfit.textContent = formatCurrency(estimatedProfit);
    }
}


/* =================================
   INITIALIZE APPLICATION
================================= */

loadData();

displaySales();
displayExpenses();
displayInventory();
updateDashboard();

console.log("WISEBIZ Uganda initialized successfully.");


/* =================================
   OFFLINE SUPPORT
================================= */

if ("serviceWorker" in navigator) {
    window.addEventListener("load", function() {

        navigator.serviceWorker.register("./service-worker.js")

            .then(function(registration) {
                console.log(
                    "WISEBIZ offline support activated:",
                    registration.scope
                );
            })

            .catch(function(error) {
                console.error(
                    "Offline registration failed:",
                    error
                );
            });
    });
}
