
const API = "/api";

// Book a new token
async function bookToken() {

    const name = document.getElementById("name").value.trim();
    const result = document.getElementById("result");

    if (!name) {
        alert("Please enter your name");
        return;
    }

    try {

        const response = await fetch(`${API}/book-token`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        result.innerText =
            `Your Token Number: ${data.tokenNumber}`;

        document.getElementById("name").value = "";

        loadQueue();

    } catch (error) {
        result.innerText = error.message;
    }
}


// Load public queue
async function loadQueue() {

    const queueList = document.getElementById("queueList");

    try {

        const response = await fetch(`${API}/public-queue`);
        const queue = await response.json();

        if (!response.ok) {
            throw new Error(queue.message);
        }

        queueList.innerHTML = "";

        if (queue.length === 0) {
            queueList.innerHTML = "<li>No waiting tokens</li>";
            return;
        }

        queue.forEach(token => {

            const li = document.createElement("li");

            li.innerText =
                `Token ${token.tokenNumber} - ${token.name} - ${token.status}`;

            queueList.appendChild(li);

        });

    } catch (error) {
        queueList.innerHTML = "<li>Unable to load queue</li>";
        console.error(error);
    }
}


// Admin login
async function adminLogin() {

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    const message = document.getElementById("loginMessage");

    try {

        const response = await fetch(`${API}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        sessionStorage.setItem("adminToken", data.token);

        message.innerText = "Login successful";

        document.getElementById("adminPanel").hidden = false;

        loadAdminQueue();

    } catch (error) {
        message.innerText = error.message;
    }
}


// Load admin queue
async function loadAdminQueue() {

    const token = sessionStorage.getItem("adminToken");
    const queueList = document.getElementById("adminQueue");

    try {

        const response = await fetch(`${API}/queue`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const queue = await response.json();

        if (!response.ok) {
            throw new Error(queue.message);
        }

        queueList.innerHTML = "";

        if (queue.length === 0) {
            queueList.innerHTML = "<li>No waiting tokens</li>";
            return;
        }

        queue.forEach(item => {

            const li = document.createElement("li");

            li.innerText =
                `Token ${item.tokenNumber} - ${item.name} - ${item.status}`;

            queueList.appendChild(li);

        });

    } catch (error) {
        queueList.innerHTML = `<li>${error.message}</li>`;
    }
}


// Call next token
async function callNextToken() {

    const token = sessionStorage.getItem("adminToken");

    try {

        const response = await fetch(`${API}/next-token`, {
            method: "PUT",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        alert(data.message);

        loadAdminQueue();
        loadQueue();

    } catch (error) {
        alert(error.message);
    }
}


// Check token status
async function checkStatus() {

    const number = document.getElementById("checkToken").value;
    const result = document.getElementById("statusResult");

    if (!number || Number(number) < 1) {
        result.innerText = "Enter a valid token number";
        return;
    }

    try {

        const response = await fetch(
            `${API}/queue-status?tokenNumber=${encodeURIComponent(number)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        result.innerText =
            `Token ${data.tokenNumber} Status: ${data.status}`;

    } catch (error) {
        result.innerText = error.message;
    }
}


// Admin logout
function logout() {

    sessionStorage.removeItem("adminToken");

    document.getElementById("adminPanel").hidden = true;

    document.getElementById("loginMessage").innerText =
        "Logged out successfully";
}


// Restore admin dashboard after page refresh
async function restoreAdmin() {

    const token = sessionStorage.getItem("adminToken");

    if (!token) return;

    document.getElementById("adminPanel").hidden = false;

    await loadAdminQueue();
}


// Load data when website opens
loadQueue();
restoreAdmin();
