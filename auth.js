// ===================================================
// REPLACE WITH YOUR FIREBASE CONFIG
// Get this from Firebase Console > Project Settings
// ===================================================
const firebaseConfig = {
    apiKey: "AIzaSyDdbvik-O5J7e1IhCEz-39ItWD9HM1pHp0",
    authDomain: "login-form-d41f1.firebaseapp.com",
    projectId: "login-form-d41f1",
    storageBucket: "login-form-d41f1.appspot.com",   // add your storageBucket
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",    // add from Firebase console
    appId: "YOUR_APP_ID"                              // add from Firebase console
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const errorText = document.getElementById("error");

// ===================================================
// HELPER: show error message
// ===================================================
function showError(error) {
    console.error(error);
    const messages = {
        "auth/popup-closed-by-user":                    "Login cancelled.",
        "auth/network-request-failed":                  "Network error. Check your connection.",
        "auth/account-exists-with-different-credential":"Account exists with another provider.",
        "auth/wrong-password":                          "Incorrect password.",
        "auth/user-not-found":                          "No account found with this email.",
        "auth/invalid-email":                           "Invalid email address.",
        "auth/too-many-requests":                       "Too many attempts. Try again later.",
        "auth/email-already-in-use":                    "Email already in use.",
    };
    errorText.innerText = messages[error.code] || "Login failed: " + error.message;
}

// ===================================================
// HELPER: handle successful login
// ===================================================
async function handleSuccess(user) {
    const token = await user.getIdToken();
    localStorage.setItem("token", token);
    localStorage.setItem("userEmail", user.email || "User");
    localStorage.setItem("userName", user.displayName || "");
    window.location.href = "dashboard.html";
}

// ===================================================
// PROVIDER LOGIN (Google / GitHub)
// ===================================================
async function loginWithProvider(provider) {
    errorText.innerText = "";
    try {
        const result = await auth.signInWithPopup(provider);
        await handleSuccess(result.user);
    } catch (error) {
        showError(error);
    }
}

// ===================================================
// EMAIL / PASSWORD LOGIN
// ===================================================
document.getElementById("emailForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    errorText.innerText = "";

    const email    = document.getElementById("emailInput").value.trim();
    const password = document.getElementById("passwordInput").value;

    try {
        const result = await auth.signInWithEmailAndPassword(email, password);
        await handleSuccess(result.user);
    } catch (error) {
        // If user doesn't exist yet, create account
        if (error.code === "auth/user-not-found") {
            try {
                const result = await auth.createUserWithEmailAndPassword(email, password);
                await handleSuccess(result.user);
            } catch (createError) {
                showError(createError);
            }
        } else {
            showError(error);
        }
    }
});

// ===================================================
// GOOGLE BUTTON
// ===================================================
document.getElementById("googleBtn").addEventListener("click", () => {
    const provider = new firebase.auth.GoogleAuthProvider();
    loginWithProvider(provider);
});

// ===================================================
// GITHUB BUTTON
// ===================================================
document.getElementById("githubBtn").addEventListener("click", () => {
    const provider = new firebase.auth.GithubAuthProvider();
    loginWithProvider(provider);
});

// ===================================================
// AUTO SESSION CHECK — skip login if already logged in
// ===================================================
window.onload = () => {
    const token = localStorage.getItem("token");
    if (token) {
        window.location.href = "dashboard.html";
    }
};