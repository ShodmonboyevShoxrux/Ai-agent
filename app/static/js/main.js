const API_BASE = "/api";

// ==================== YORDAMCHI FUNKSIYALAR ====================

function saveToken(token) {
    localStorage.setItem("access_token", token);
}

function getToken() {
    return localStorage.getItem("access_token");
}

function clearToken() {
    localStorage.removeItem("access_token");
}

function showError(message) {
    const box = document.getElementById("error-box");
    if (!box) return;
    box.textContent = message;
    box.classList.remove("hidden");
}

async function apiRequest(endpoint, method = "GET", body = null, auth = true) {
    const headers = { "Content-Type": "application/json" };
    if (auth) {
        const token = getToken();
        if (token) headers["Authorization"] = "Bearer " + token;
    }

    const res = await fetch(API_BASE + endpoint, {
        method,
        headers,
        body: body ? JSON.stringify(body) : null,
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: "Xatolik yuz berdi" }));
        throw new Error(err.detail || "Xatolik yuz berdi");
    }

    return res.json();
}

// ==================== LOGIN ====================

const loginForm = document.getElementById("login-form");
if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const username = document.getElementById("username").value;
        const password = document.getElementById("password").value;

        try {
            const data = await apiRequest("/auth/login", "POST", { username, password }, false);
            saveToken(data.access_token);
            window.location.href = "/dashboard";
        } catch (err) {
            showError(err.message);
        }
    });
}

// ==================== REGISTER ====================

const registerForm = document.getElementById("register-form");
if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const username = document.getElementById("username").value;
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        try {
            const data = await apiRequest("/auth/register", "POST", { username, email, password }, false);
            saveToken(data.access_token);
            window.location.href = "/dashboard";
        } catch (err) {
            showError(err.message);
        }
    });
}

// ==================== DASHBOARD ====================

const chatForm = document.getElementById("chat-form");

if (chatForm) {
    // Token yo'q bo'lsa — login sahifasiga qaytaramiz
    if (!getToken()) {
        window.location.href = "/";
    }

    initDashboard();
}

async function initDashboard() {
    setupMenu();
    setupLogout();
    await loadProfile();
    await loadHistory(true); // chat oynasini to'ldirish uchun
    setupChatForm();
}

// ---- Menyu almashtirish ----

function setupMenu() {
    const items = document.querySelectorAll(".menu-item");
    items.forEach((item) => {
        item.addEventListener("click", (e) => {
            e.preventDefault();
            const tab = item.getAttribute("data-tab");

            items.forEach((i) => i.classList.remove("active"));
            item.classList.add("active");

            document.querySelectorAll(".tab-content").forEach((sec) => sec.classList.remove("active"));
            document.getElementById("tab-" + tab).classList.add("active");

            if (tab === "history") {
                loadHistory(false);
            }
        });
    });
}

// ---- Logout ----

function setupLogout() {
    const btn = document.getElementById("logout-btn");
    btn.addEventListener("click", () => {
        clearToken();
        window.location.href = "/";
    });
}

// ---- Profil yuklash ----

async function loadProfile() {
    try {
        const token = getToken();
        const payload = JSON.parse(atob(token.split(".")[1]));

        document.getElementById("user-badge").textContent = "👤 " + payload.sub;

        const profileCard = document.getElementById("profile-card");
        if (profileCard) {
            profileCard.innerHTML = `
                <p><strong>Username:</strong> ${payload.sub}</p>
                <p><strong>Foydalanuvchi ID:</strong> ${payload.user_id}</p>
            `;
        }
    } catch (err) {
        clearToken();
        window.location.href = "/";
    }
}

// ---- Chat tarixi yuklash ----

async function loadHistory(fillChat) {
    try {
        const messages = await apiRequest("/chat/history", "GET", null, true);

        if (fillChat) {
            const chatWindow = document.getElementById("chat-window");
            const emptyMsg = document.getElementById("chat-empty");
            if (messages.length > 0 && emptyMsg) emptyMsg.remove();

            messages.forEach((m) => appendMessage(m.role, m.content));
        }

        const historyList = document.getElementById("history-list");
        if (historyList) {
            historyList.innerHTML = "";
            messages.forEach((m) => {
                const div = document.createElement("div");
                div.className = "history-item";
                const roleLabel = m.role === "user" ? "Siz" : "AI Agent";
                div.innerHTML = `<span class="role">${roleLabel}:</span>${escapeHtml(m.content)}`;
                historyList.appendChild(div);
            });
        }
    } catch (err) {
        console.error(err);
    }
}

// ---- Chat yuborish ----

function setupChatForm() {
    chatForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const input = document.getElementById("chat-input");
        const text = input.value.trim();
        if (!text) return;

        const emptyMsg = document.getElementById("chat-empty");
        if (emptyMsg) emptyMsg.remove();

        appendMessage("user", text);
        input.value = "";

        const loadingId = appendMessage("assistant", "Yozmoqda...");

        try {
            const data = await apiRequest("/chat/send", "POST", { content: text }, true);
            updateMessage(loadingId, data.content);
        } catch (err) {
            updateMessage(loadingId, "❌ Xatolik: " + err.message);
        }
    });
}

// ---- Xabar chiqarish ----

let msgCounter = 0;

function appendMessage(role, text) {
    const chatWindow = document.getElementById("chat-window");
    const div = document.createElement("div");
    const id = "msg-" + (++msgCounter);
    div.id = id;
    div.className = "msg " + role;
    div.textContent = text;
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    return id;
}

function updateMessage(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
    const chatWindow = document.getElementById("chat-window");
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}


document.querySelectorAll(".toggle-password").forEach((btn) => {
    btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-target");
        const input = document.getElementById(targetId);
        if (input.type === "password") {
            input.type = "text";
            btn.textContent = "🙈";
        } else {
            input.type = "password";
            btn.textContent = "👁️";
        }
    });
});