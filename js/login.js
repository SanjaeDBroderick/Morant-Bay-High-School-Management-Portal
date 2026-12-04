/*
  CIT2011 Web Programming Group Project
  Group Member 1: [Sanjae Broderick] | ID: [2500984] | Lab: [Friday/8:00am]
  Group Member 2: [Jada Hall] | ID: [Student ID] | Lab: [Friday/8:00am]
  Group Member 3: [Joshua Maitland] | ID: [Student ID] | Lab: [Friday/8:00am]
  Group Member 4: [Nathaniel Stewart] | ID: [2406847] | Lab: [Friday/8:00am]
  Portfolio-only demonstration login
*/
const loginForm = document.querySelector("#login-form");
const loginNote = document.querySelector("#login-note");

// Submit handler for the portfolio demo login credentials.
loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const role = loginForm.elements.role.value;
  const username = document.querySelector("#username").value.trim();
  const password = document.querySelector("#password").value;

  if (role === "administrator" && username === "admin" && password === "admin123") {
    sessionStorage.setItem("schoolPortalSession", JSON.stringify({ role: "administrator", username: "admin" }));
    window.location.href = "portal.html#admin";
    return;
  }

  if (role === "teacher" && username === "teacher" && password === "teacher123") {
    sessionStorage.setItem("schoolPortalSession", JSON.stringify({ role: "teacher", username: "teacher" }));
    window.location.href = "portal.html#teacher";
    return;
  }

  loginNote.textContent = role === "administrator"
    ? "Invalid administrator credentials. Use admin / admin123 for this demo."
    : role === "teacher"
      ? "Invalid teacher credentials. Use teacher / teacher123 for this demo."
      : "This demo currently supports administrator and teacher access.";
});
