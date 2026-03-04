const form = document.getElementById("authForm");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const toggleLink = document.getElementById("toggleLink");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");

let isSignup = false;

//  TOGGLE LOGIN / SIGNUP
toggleLink.addEventListener("click", () => {
  isSignup = !isSignup;
// IF YOU DONT HAVE AN ACCOUNT SIGNUP OR ELSE LOGIN
  if (isSignup) {
    formTitle.textContent = "Signup";
    submitBtn.textContent = "Signup";
    nameInput.style.display = "block";
    toggleLink.textContent = "Login";
    document.getElementById("toggleText").textContent = "Already have an account?";
  } else {  
    formTitle.textContent = "Login";
    submitBtn.textContent = "Login";
    nameInput.style.display = "none";
    toggleLink.textContent = "Signup";
    document.getElementById("toggleText").textContent = "Don't have an account?";
  }
});

//  SUBMIT FORM
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    name: nameInput.value,
    email: emailInput.value,
    password: passwordInput.value
  };

  const endpoint = isSignup ? "/auth/signup" : "/auth/login";

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload)
  });

  const data = await res.json();

  if (!res.ok) {
    alert(data.error || "Authentication failed");
    return;
  }
  
// IT TAKES YOU TO SEARCH PAGE AFTER YOU LOGIN 
  window.location.href = "/search.html";
});
