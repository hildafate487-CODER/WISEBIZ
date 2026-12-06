
// ======================================
// WISEBIZ UGANDA APPLICATION
// ======================================

// LOGIN SYSTEM

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

function getAccounts() {
    return JSON.parse(localStorage.getItem("wisebiz_accounts_v1") || "{}");
}

// LOGIN

loginForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const error = document.getElementById("loginError");

    const accounts = getAccounts();

    error.textContent = "";

    if (!username || !password) {
        error.textContent = "Please enter your username and password.";
        return;
    }

    // If the account was registered, check its credentials.
    if (accounts[username] && accounts[username] !== password) {
        error.textContent = "Incorrect password. Please try again.";
        return;
    }

    // Prototype demonstration login.
    // Until backend authentication is added, unregistered
    // usernames can also enter using any non-empty password.

    document.getElementById("loginScreen").style.display = "none";
    document.getElementById("app").style.display = "block";

    document.getElementById("displayUser").textContent = username;

    showPage("dashboard", document.querySelector(".nav-link"));

    loginForm.reset();
});


// CREATE ACCOUNT

function showRegister() {
    loginForm.style.display = "none";
    registerForm.style.display = "block";

    document.getElementById("formHeading").textContent = "Create Account";
    document.getElementById("formDescription").textContent =
        "Join the WISEBIZ business community.";

    document.getElementById("registerError").textContent = "";
}

registerForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const username = document.getElementById("newUsername").value.trim();
    const password = document.getElementById("newPassword").value;
    const confirm = document.getElementById("confirmPassword").value;

    const error = document.getElementById("registerError");

    error.textContent = "";

    if (password !== confirm) {
        error.textContent = "Passwords do not match.";
        return;
    }

    const accounts = getAccounts();

    if (accounts[username]) {
        error.textContent = "This username already exists.";
        return;
    }

    accounts[username] = password;

    localStorage.setItem("wisebiz_accounts_v1", JSON.stringify(accounts));

    alert("Your WISEBIZ demo account has been created!");

    registerForm.reset();
    showLogin();
});


// RETURN TO LOGIN

function showLogin() {
    registerForm.style.display = "none";
    loginForm.style.display = "block";

    document.getElementById("formHeading").textContent = "Welcome Back!";
    document.getElementById("formDescription").textContent =
        "Login to your WISEBIZ account";

    document.getElementById("loginError").textContent = "";
}


// SHOW / HIDE PASSWORD

function togglePassword(id, button) {
    const password = document.getElementById(id);

    if (password.type === "password") {
        password.type = "text";
        button.textContent = "Hide";
    } else {
        password.type = "password";
        button.textContent = "Show";
    }
}


// FORGOT PASSWORD

function forgotPassword() {
    alert(
        "Password recovery will be connected to the WISEBIZ account system in a future update."
    );
}


// ======================================
// APPLICATION NAVIGATION
// ======================================

function showPage(page, element) {

    document.querySelectorAll(".page").forEach(p => {
        p.classList.remove("active");
    });

    const selectedPage = document.getElementById(page);

    if (!selectedPage) return;

    selectedPage.classList.add("active");

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.remove("active");
    });

    if (element) {
        element.classList.add("active");
    }

    const titles = {
        dashboard: "Dashboard",
        sales: "Sales Management",
        expenses: "Expense Management",
        inventory: "Inventory Management",
        reports: "Business Reports",
        learning: "Business Learning Hub"
    };

    document.getElementById("pageTitle").textContent = titles[page];

    document.getElementById("sidebar").classList.remove("open");
}


// QUICK ACTIONS

function goTo(page) {

    const link = [...document.querySelectorAll(".nav-link")]
        .find(a => a.getAttribute("onclick")?.includes("'" + page + "'"));

    showPage(page, link);
}


// MOBILE MENU

function toggleMenu() {
    document.getElementById("sidebar").classList.toggle("open");
}


// LOGOUT

function logout() {

    document.getElementById("app").style.display = "none";

    document.getElementById("loginScreen").style.display = "flex";

    document.getElementById("loginForm").reset();

    showLogin();
}


// DEMONSTRATION MESSAGES

function demoMessage(message) {

    const page = document.querySelector(".page.active");

    const output = page.querySelector(".message");

    if (output) {
        output.textContent =
            message + " This is not yet saved to a database.";
    }
}
