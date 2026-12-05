
// WISEBIZ Uganda - Main JavaScript

document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");
    const loginScreen = document.getElementById("loginScreen");
    const appScreen = document.getElementById("appScreen");

    // Demo login
    if (loginForm) {
        loginForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const username = document.getElementById("username").value.trim();
            const password = document.getElementById("password").value.trim();

            if (!username || !password) {
                alert("Please enter your username and password.");
                return;
            }

            loginScreen.style.display = "none";
            appScreen.style.display = "block";

            const welcome = document.getElementById("welcomeUser");
            if (welcome) {
                welcome.textContent = username;
            }
        });
    }

    // Navigation
    document.querySelectorAll("[data-page]").forEach((button) => {
        button.addEventListener("click", () => {
            const pageName = button.dataset.page;

            document.querySelectorAll(".page").forEach((page) => {
                page.style.display = "none";
            });

            const selectedPage = document.getElementById(pageName);
            if (selectedPage) {
                selectedPage.style.display = "block";
            }

            document.querySelectorAll("[data-page]").forEach((item) => {
                item.classList.remove("active");
            });

            button.classList.add("active");
        });
    });
});
