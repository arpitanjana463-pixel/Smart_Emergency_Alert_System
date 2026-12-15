let currentUser = null;

function showAuthMessage(message, type = "error") {
    const box = document.getElementById("auth-message");
    if (!box) return;
    box.textContent = message;
    box.className = `auth-notice ${type === "success" ? "auth-notice-success" : "auth-notice-error"}`;
}

function clearAuthMessage() {
    const box = document.getElementById("auth-message");
    if (!box) return;
    box.textContent = "";
    box.className = "auth-notice hidden";
}

function setAuthMode(mode) {
    const loginForm = document.getElementById("login-form");
    const registerForm = document.getElementById("register-form");
    const loginTab = document.getElementById("show-login-tab");
    const registerTab = document.getElementById("show-register-tab");
    if (!loginForm || !registerForm || !loginTab || !registerTab) return;
    const loginActive = mode === "login";
    loginForm.classList.toggle("hidden", !loginActive);
    registerForm.classList.toggle("hidden", loginActive);
    loginTab.classList.toggle("is-active", loginActive);
    registerTab.classList.toggle("is-active", !loginActive);
    clearAuthMessage();
}

function showAppShell() {
    document.getElementById("auth-screen")?.classList.add("hidden");
    document.getElementById("app-shell")?.classList.remove("hidden");
}

function showAuthScreen() {
    document.getElementById("app-shell")?.classList.add("hidden");
    document.getElementById("auth-screen")?.classList.remove("hidden");
}

function updateAuthenticatedUser(user) {
    currentUser = user;
    setText("current-user-name", user.full_name);
    setText("current-user-email", user.email);
}

async function handleLogin(event) {
    event.preventDefault();
    clearAuthMessage();
    try {
        const result = await fetchJson("/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: document.getElementById("login-email").value.trim(),
                password: document.getElementById("login-password").value,
            }),
        });
        storeSession(result.token);
        currentUser = result.user;
        await bootstrapAuthenticatedApp();
    } catch (error) {
        showAuthMessage(error.message);
    }
}

async function handleRegister(event) {
    event.preventDefault();
    clearAuthMessage();
    try {
        const result = await fetchJson("/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                full_name: document.getElementById("register-name").value.trim(),
                email: document.getElementById("register-email").value.trim(),
                password: document.getElementById("register-password").value,
            }),
        });
        storeSession(result.token);
        currentUser = result.user;
        await bootstrapAuthenticatedApp();
    } catch (error) {
        showAuthMessage(error.message);
    }
}

async function handleLogout(callApi = true) {
    stopDashboardRefresh();
    if (callApi && authToken) {
        try {
            await fetchJson("/auth/logout", { method: "POST" });
        } catch (error) {
            // Ignore logout failures.
        }
    }
    clearSession();
    currentUser = null;
    destroyCharts();
    showAuthScreen();
    setAuthMode("login");
}
