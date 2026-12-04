/*
  CIT2011 Web Programming Group Project
  Group Member 1: [Sanjae Broderick] | ID: [2500984] | Lab: [Friday/8:00am]
  Group Member 2: [Jada Hall] | ID: [Student ID] | Lab: [Friday/8:00am]
  Group Member 3: [Joshua Maitland] | ID: [Student ID] | Lab: [Friday/8:00am]
  Group Member 4: [Nathaniel Stewart] | ID: [2406847] | Lab: [Friday/8:00am]
*/

const loginForm = document.getElementById("login-form");

if (loginForm) {
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const loginError = document.getElementById("login-error");
  const loginInputs = [usernameInput, passwordInput];

  function clearLoginFeedback() {
    loginError.textContent = "";
    loginError.hidden = true;
    loginInputs.forEach(input => input.removeAttribute("aria-invalid"));
  }

  function showLoginError(message, invalidInputs = []) {
    loginError.textContent = message;
    loginError.hidden = false;
    invalidInputs.forEach(input => input.setAttribute("aria-invalid", "true"));
    invalidInputs[0]?.focus();
  }

  loginInputs.forEach(input => input.addEventListener("input", clearLoginFeedback));
  loginForm.querySelectorAll("input[name='role']").forEach(input =>
    input.addEventListener("change", clearLoginFeedback)
  );

  // Validate entered fields before checking the selected role and credentials.
  loginForm.addEventListener("submit", event => {
    event.preventDefault();

    clearLoginFeedback();
    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    const role = document.querySelector("input[name='role']:checked")?.value;

    if (!username) {
      showLoginError("Enter your username.", [usernameInput]);
      return;
    }

    if (!password) {
      showLoginError("Enter your password.", [passwordInput]);
      return;
    }

    if (!role) {
      showLoginError("Select an account role.");
      return;
    }

    let users;
    try {
      users = JSON.parse(localStorage.getItem("users") || "[]");
    } catch {
      showLoginError("Unable to read account details. Refresh the page and try again.");
      return;
    }

    if (!Array.isArray(users)) {
      showLoginError("Account details are unavailable. Refresh the page and try again.");
      return;
    }

    const identifiedUser = users.find(user =>
      user.username === username &&
      user.password === password &&
      user.role === role
    );

    if (!identifiedUser) {
      showLoginError("Login failed. Check your username, password, and selected role.", loginInputs);
      return;
    }

    const liveUser = {
      username: identifiedUser.username,
      name: identifiedUser.name,
      role: identifiedUser.role
    };

    sessionStorage.setItem("liveUser", JSON.stringify(liveUser));
    sessionStorage.setItem("schoolPortalSession", JSON.stringify(liveUser));

    if (identifiedUser.role === "administrator") {
      window.location.href = "portal.html#admin";
    } else if (identifiedUser.role === "teacher") {
      window.location.href = "portal.html#teacher";
    } else {
      window.location.href = "reports.html";
    }
  });
}

function logout() {
  // Clear both supported session keys and return to the login page.
  sessionStorage.removeItem("liveUser");
  sessionStorage.removeItem("schoolPortalSession");
  window.location.href = "login.html";
}

function requireRole(requiredRoles) {
  // Redirect unauthorized users back to login.
  let liveUser = null;
  try {
    liveUser = JSON.parse(sessionStorage.getItem("liveUser"));
  } catch {
    liveUser = null;
  }

  if (!liveUser || !requiredRoles.includes(liveUser.role)) {
    window.location.href = "login.html";
  }
}
