
/* =========================================
   WISEBIZ UGANDA
   APPLICATION JAVASCRIPT
   ========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // STORAGE
    // =====================================

    const getData = (key, fallback = []) => {
        try {
            return JSON.parse(localStorage.getItem(key)) ?? fallback;
        } catch {
            return fallback;
        }
    };

    const saveData = (key, value) => {
        localStorage.setItem(key, JSON.stringify(value));
    };

    // =====================================
    // ELEMENTS
    // =====================================

    const loginScreen = document.getElementById("loginScreen");
    const app = document.getElementById("app");
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    const loginError = document.getElementById("loginError");
    const registerError = document.getElementById("registerError");

    // =====================================
    // ACCOUNT SYSTEM
    // =====================================

    const USERS_KEY = "wisebiz_users";

    function getUsers() {
        return getData(USERS_KEY);
    }

    function showLogin() {
        loginForm.hidden = false;
        registerForm.hidden = true;

        document.getElementById("formHeading").textContent =
            "Welcome Back!";

        document.getElementById("formDescription").textContent =
            "Login to your WISEBIZ account";

        loginError.textContent = "";
        registerError.textContent = "";
    }

    function showRegistration() {
        loginForm.hidden = true;
        registerForm.hidden = false;

        document.getElementById("formHeading").textContent =
            "Create Account";

        document.getElementById("formDescription").textContent =
            "Join WISEBIZ Uganda today";

        registerError.textContent = "";
    }

    document.getElementById("showRegister").addEventListener(
        "click", showRegistration
    );

    document.getElementById("backToLogin").addEventListener(
        "click", showLogin
    );

    // CREATE ACCOUNT

    registerForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const username = document.getElementById("newUsername")
            .value.trim();

        const password = document.getElementById("newPassword")
            .value;

        const confirm = document.getElementById("confirmPassword")
            .value;

        if (username.length < 3) {
            registerError.textContent =
                "Username must have at least 3 characters.";
            return;
        }

        if (password.length < 6) {
            registerError.textContent =
                "Password must have at least 6 characters.";
            return;
        }

        if (password !== confirm) {
            registerError.textContent =
                "Passwords do not match.";
            return;
        }

        const users = getUsers();

        if (users.some(user =>
            user.username.toLowerCase() === username.toLowerCase()
        )) {
            registerError.textContent =
                "This username already exists.";
            return;
        }

        // Prototype only: passwords are not securely protected here.
        users.push({
            username: username,
            password: password
        });

        saveData(USERS_KEY, users);

        alert("Account created successfully! Please sign in.");

        registerForm.reset();
        document.getElementById("username").value = username;

        showLogin();
    });

    // LOGIN

    loginForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const username = document.getElementById("username")
            .value.trim();

        const password = document.getElementById("password")
            .value;

        const user = getUsers().find(item =>
            item.username.toLowerCase() === username.toLowerCase()
            && item.password === password
        );

        if (!user) {
            loginError.textContent =
                "Incorrect username or password.";
            return;
        }

        openApplication(user.username);
    });

    // =====================================
    // PASSWORD VISIBILITY
    // =====================================

    document.getElementById("togglePassword")
        .addEventListener("click", function () {

            const password = document.getElementById("password");

            if (password.type === "password") {
                password.type = "text";
                this.textContent = "Hide";
            } else {
                password.type = "password";
                this.textContent = "Show";
            }
        });

    document.getElementById("forgotPassword")
        .addEventListener("click", function () {

            alert(
                "Password recovery will be added when WISEBIZ " +
                "has a secure authentication system."
            );
        });

    // =====================================
    // OPEN APPLICATION
    // =====================================

    function openApplication(username) {

        loginScreen.style.display = "none";
        app.style.display = "block";

        document.getElementById("displayUser").textContent =
            username;

        showPage("dashboard");
        updateDashboard();
    }

    // =====================================
    // LOGOUT
    // =====================================

    document.getElementById("logoutBtn")
        .addEventListener("click", function () {

            app.style.display = "none";
            loginScreen.style.display = "grid";

            loginForm.reset();
            showLogin();
        });

    // =====================================
    // PAGE NAVIGATION
    // =====================================

    function showPage(page) {

        document.querySelectorAll(".page").forEach(section => {
            section.classList.remove("active");
        });

        const selectedPage = document.getElementById(page);

        if (!selectedPage) return;

        selectedPage.classList.add("active");

        document.querySelectorAll(".nav-link[data-page]")
            .forEach(link => {
                link.classList.toggle(
                    "active",
                    link.dataset.page === page
                );
            });

        const titles = {
            dashboard: "Dashboard",
            sales: "Sales Management",
            expenses: "Expense Management",
            inventory: "Inventory Management",
            reports: "Business Reports",
            learning: "Business Learning Hub"
        };

        document.getElementById("pageTitle").textContent =
            titles[page] || "WISEBIZ";

        document.getElementById("sidebar").classList.remove("open");
    }

    document.querySelectorAll(".nav-link[data-page]")
        .forEach(link => {
            link.addEventListener("click", function () {
                showPage(this.dataset.page);
            });
        });

    document.querySelectorAll("[data-goto]")
        .forEach(button => {
            button.addEventListener("click", function () {
                showPage(this.dataset.goto);
            });
        });

    // =====================================
    // MOBILE MENU
    // =====================================

    document.getElementById("mobileMenu")
        .addEventListener("click", function () {

            document.getElementById("sidebar")
                .classList.toggle("open");
        });

    // =====================================
    // BACKGROUND IMAGE CUSTOMIZATION
    // =====================================

    const backgroundUpload =
        document.getElementById("backgroundUpload");

    const loginBackground = loginScreen;

    const BACKGROUND_KEY = "wisebiz_custom_background";

    function loadBackground() {

        const savedBackground =
            localStorage.getItem(BACKGROUND_KEY);

        if (savedBackground) {
            loginBackground.style.setProperty(
                "--login-background-image",
                `url("${savedBackground}")`
            );
        } else {
            loginBackground.style.removeProperty(
                "--login-background-image"
            );
        }
    }

    backgroundUpload.addEventListener("change", function () {

        const file = this.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image.");
            return;
        }

        // Prevent very large images from filling browser storage.
        if (file.size > 2 * 1024 * 1024) {
            alert("Please choose an image smaller than 2 MB.");
            this.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {

            try {
                localStorage.setItem(
                    BACKGROUND_KEY,
                    event.target.result
                );

                loadBackground();

                alert("WISEBIZ background updated successfully!");
            } catch (error) {
                alert(
                    "Image could not be saved. " +
                    "Please select a smaller image."
                );
            }
        };

        reader.readAsDataURL(file);
    });

    document.getElementById("resetBackground")
        .addEventListener("click", function () {

            localStorage.removeItem(BACKGROUND_KEY);

            loadBackground();

            backgroundUpload.value = "";

            alert("Default background restored.");
        });

    loadBackground();

    // =====================================
    // BUSINESS DATA
    // =====================================

    const SALES_KEY = "wisebiz_sales";
    const EXPENSES_KEY = "wisebiz_expenses";
    const PRODUCTS_KEY = "wisebiz_products";

    // =====================================
    // RECORD SALE
    // =====================================

    document.getElementById("salesForm")
        .addEventListener("submit", function (e) {

            e.preventDefault();

            const product =
                document.getElementById("saleProduct").value.trim();

            const quantity =
                Number(document.getElementById("saleQuantity").value);

            const amount =
                Number(document.getElementById("saleAmount").value);

            if (!product || quantity < 1 || amount <= 0) {
                return;
            }

            const sales = getData(SALES_KEY);

            sales.push({
                product,
                quantity,
                amount,
                date: new Date().toISOString()
            });

            saveData(SALES_KEY, sales);

            this.reset();

            document.getElementById("salesMessage").textContent =
                "Sale recorded successfully!";

            updateDashboard();
        });

    // =====================================
    // RECORD EXPENSE
    // =====================================

    document.getElementById("expenseForm")
        .addEventListener("submit", function (e) {

            e.preventDefault();

            const description =
                document.getElementById("expenseDescription")
                    .value.trim();

            const amount =
                Number(document.getElementById("expenseAmount").value);

            if (!description || amount <= 0) {
                return;
            }

            const expenses = getData(EXPENSES_KEY);

            expenses.push({
                description,
                amount,
                date: new Date().toISOString()
            });

            saveData(EXPENSES_KEY, expenses);

            this.reset();

            document.getElementById("expensesMessage").textContent =
                "Expense recorded successfully!";

            updateDashboard();
        });

    // =====================================
    // ADD PRODUCT
    // =====================================

    document.getElementById("inventoryForm")
        .addEventListener("submit", function (e) {

            e.preventDefault();

            const name =
                document.getElementById("productName").value.trim();

            const quantity =
                Number(document.getElementById("productQuantity").value);

            const price =
                Number(document.getElementById("productPrice").value);

            if (!name || quantity < 0 || price <= 0) {
                return;
            }

            const products = getData(PRODUCTS_KEY);

            products.push({
                name,
                quantity,
                price,
                date: new Date().toISOString()
            });

            saveData(PRODUCTS_KEY, products);

            this.reset();

            document.getElementById("inventoryMessage").textContent =
                "Product added successfully!";

            updateDashboard();
        });

    // =====================================
    // DASHBOARD UPDATES
    // =====================================

    function formatMoney(amount) {

        return "UGX " + Number(amount).toLocaleString("en-UG");
    }

    function updateDashboard() {

        const sales = getData(SALES_KEY);
        const expenses = getData(EXPENSES_KEY);
        const products = getData(PRODUCTS_KEY);

        const totalSales = sales.reduce(
            (sum, sale) => sum + Number(sale.amount), 0
        );

        const totalExpenses = expenses.reduce(
            (sum, expense) => sum + Number(expense.amount), 0
        );

        const profit = totalSales - totalExpenses;

        document.getElementById("totalSales").textContent =
            formatMoney(totalSales);

        document.getElementById("totalExpenses").textContent =
            formatMoney(totalExpenses);

        document.getElementById("totalProfit").textContent =
            formatMoney(profit);

        document.getElementById("totalProducts").textContent =
            products.length;

        document.getElementById("reportSales").textContent =
            formatMoney(totalSales);

        document.getElementById("reportExpenses").textContent =
            formatMoney(totalExpenses);

        document.getElementById("reportProfit").textContent =
            formatMoney(profit);

        renderProducts(products);
        renderActivity(sales, expenses);
    }

    // =====================================
    // DISPLAY PRODUCTS
    // =====================================

    function renderProducts(products) {

        const productList =
            document.getElementById("productList");

        if (products.length === 0) {
            productList.innerHTML =
                '<p class="empty-state">No products added yet.</p>';
            return;
        }

        productList.innerHTML = "";

        products.forEach(product => {

            const item = document.createElement("div");

            item.className = "product-item";

            const name = document.createElement("strong");
            name.textContent = product.name;

            const details = document.createElement("span");

            details.textContent =
                "Stock: " + product.quantity +
                " | " + formatMoney(product.price);

            item.append(name, details);
            productList.appendChild(item);
        });
    }

    // =====================================
    // RECENT ACTIVITY
    // =====================================

    function renderActivity(sales, expenses) {

        const container =
            document.getElementById("recentActivity");

        const activities = [
            ...sales.map(item => ({
                title: "Sale: " + item.product,
                amount: item.amount,
                date: item.date
            })),

            ...expenses.map(item => ({
                title: "Expense: " + item.description,
                amount: -item.amount,
                date: item.date
            }))
        ];

        activities.sort(
            (a, b) => new Date(b.date) - new Date(a.date)
        );

        container.innerHTML = "";

        if (activities.length === 0) {
            container.innerHTML =
                '<p class="empty-state">No business activities yet.</p>';
            return;
        }

        activities.slice(0, 5).forEach(activity => {

            const row = document.createElement("div");

            row.className = "activity";

            const title = document.createElement("span");
            title.textContent = activity.title;

            const amount = document.createElement("strong");

            amount.textContent =
                formatMoney(Math.abs(activity.amount));

            row.append(title, amount);
            container.appendChild(row);
        });
    }

    // =====================================
    // INITIALIZATION
    // =====================================

    showLogin();

});
