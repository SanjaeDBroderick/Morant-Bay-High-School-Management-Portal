/*
  CIT2011 Web Programming Group Project
  Group Member 1: [Sanjae Broderick] | ID: [2500984] | Lab: [Friday/8:00am]
  Group Member 2: [Jada Hall] | ID: [Student ID] | Lab: [Friday/8:00am]
  Group Member 3: [Joshua Maitland] | ID: [Student ID] | Lab: [Friday/8:00am]
  Group Member 4: [Nathaniel Stewart] | ID: [2406847] | Lab: [Friday/8:00am]
  Administrator student registry and academic matrix
*/
const STUDENT_KEY = "morantBayStudents";
const SESSION_KEY = "schoolPortalSession";

// Sample records provide an initial dataset for first-time use.
const sampleStudents = [
  { id: "STU-1001", name: "Aisha Campbell", dob: "2010-05-14", grade: "11", cohort: "2026/2027", status: "Active", email: "aisha.campbell@example.com", grades: { Mathematics: 82, English: 76, Biology: 88, Geography: 79, History: 84 } },
  { id: "STU-1002", name: "Jordan Blake", dob: "2011-02-22", grade: "10", cohort: "2026/2027", status: "Active", email: "jordan.blake@example.com", grades: { Mathematics: 71, English: 80, Biology: 74, Geography: 68, History: 77 } },
  { id: "STU-1003", name: "Maya Richards", dob: "2012-08-09", grade: "9", cohort: "2026/2027", status: "Inactive", email: "maya.richards@example.com", grades: { Mathematics: 64, English: 73, Biology: 70, Geography: 75, History: 69 } }
];

function getStudents() {
  // Load persisted students; restore sample records if storage is unavailable or empty.
  try {
    const stored = localStorage.getItem(STUDENT_KEY);
    if (stored) return JSON.parse(stored);
  } catch {
    localStorage.removeItem(STUDENT_KEY);
  }
  localStorage.setItem(STUDENT_KEY, JSON.stringify(sampleStudents));
  return sampleStudents;
}

let students = getStudents();
let editingStudentId = null;

const dashboard = document.querySelector("#admin-dashboard");
const publicWelcome = document.querySelector(".portal-welcome");
const publicContent = document.querySelector(".portal-content");
const publicLinks = document.querySelector(".portal-links-section");

function getSession() {
  try {
    return JSON.parse(sessionStorage.getItem("liveUser")) ||
      JSON.parse(sessionStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

function showDashboard() {
  if (getSession()?.role !== "administrator") return;
  dashboard.hidden = false;
  publicWelcome.hidden = true;
  publicContent.hidden = true;
  publicLinks.hidden = true;
  renderStudents();
  renderGradeStudents();
  if (window.location.hash === "#admin-grades") {
    document.querySelector('[data-admin-view="grades"]').click();
  }
}

function saveStudents() {
  localStorage.setItem(STUDENT_KEY, JSON.stringify(students));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

function renderStudents() {
  // Filter the registry by search text and selected academic cohort.
  const query = document.querySelector("#student-search").value.trim().toLowerCase();
  const cohort = document.querySelector("#student-cohort-filter").value;
  const filtered = students.filter(student => {
    const matchesQuery = student.name.toLowerCase().includes(query) ||
      student.id.toLowerCase().includes(query);
    const matchesCohort = !cohort || student.cohort === cohort;
    return matchesQuery && matchesCohort;
  });
  const tableBody = document.querySelector("#student-table-body");
  tableBody.innerHTML = filtered.map(student => `
    <tr>
      <td><strong>${escapeHtml(student.name)}</strong><small>${escapeHtml(student.email)}</small></td>
      <td>${escapeHtml(student.id)}</td>
      <td>Grade ${escapeHtml(student.grade)}</td>
      <td>${escapeHtml(student.cohort)}</td>
      <td><span class="status-pill ${student.status.toLowerCase()}">${escapeHtml(student.status)}</span></td>
      <td><div class="table-actions"><button type="button" data-edit="${escapeHtml(student.id)}">Edit</button><button type="button" data-delete="${escapeHtml(student.id)}">Delete</button></div></td>
    </tr>
  `).join("");
  document.querySelector("#student-empty").hidden = filtered.length > 0;
  document.querySelector("#stat-total").textContent = students.length;
  document.querySelector("#stat-active").textContent = students.filter(student => student.status === "Active").length;
  document.querySelector("#stat-inactive").textContent = students.filter(student => student.status === "Inactive").length;
}

function openStudentDialog(student = null) {
  editingStudentId = student?.id || null;
  document.querySelector("#student-dialog-title").textContent = student ? "Edit student" : "Add student";
  document.querySelector("#student-name").value = student?.name || "";
  document.querySelector("#student-id").value = student?.id || "";
  document.querySelector("#student-dob").value = student?.dob || "";
  document.querySelector("#student-grade").value = student?.grade || "7";
  document.querySelector("#student-cohort").value = student?.cohort || "2026/2027";
  document.querySelector("#student-status").value = student?.status || "Active";
  document.querySelector("#student-email").value = student?.email || "";
  document.querySelector("#student-dialog").showModal();
}

document.querySelector("#student-form").addEventListener("submit", event => {
  // Collect, validate, and persist a student creation or update.
  event.preventDefault();
  if (!event.currentTarget.reportValidity()) return;
  const record = {
    id: document.querySelector("#student-id").value.trim(),
    name: document.querySelector("#student-name").value.trim(),
    dob: document.querySelector("#student-dob").value,
    grade: document.querySelector("#student-grade").value,
    cohort: document.querySelector("#student-cohort").value,
    status: document.querySelector("#student-status").value,
    email: document.querySelector("#student-email").value.trim()
  };
  const duplicate = students.find(student => student.id.toLowerCase() === record.id.toLowerCase() && student.id !== editingStudentId);
  if (duplicate) {
    alert("A student with that Student ID already exists.");
    return;
  }
  if (editingStudentId) {
    const index = students.findIndex(student => student.id === editingStudentId);
    students[index] = { ...students[index], ...record };
  } else {
    students.push({ ...record, grades: { Mathematics: 0, English: 0, Biology: 0, Geography: 0, History: 0 } });
  }
  saveStudents();
  document.querySelector("#student-dialog").close();
  renderStudents();
  renderGradeStudents();
});

document.querySelector("#student-table-body").addEventListener("click", event => {
  const editId = event.target.dataset.edit;
  const deleteId = event.target.dataset.delete;
  if (editId) openStudentDialog(students.find(student => student.id === editId));
  if (deleteId && confirm("Delete this student record?")) {
    students = students.filter(student => student.id !== deleteId);
    saveStudents();
    renderStudents();
    renderGradeStudents();
  }
});

function letterGrade(score) {
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  if (score >= 50) return "D";
  return "F";
}

function renderGradeStudents() {
  const select = document.querySelector("#grade-student-select");
  select.innerHTML = students.map(student =>
    `<option value="${escapeHtml(student.id)}">${escapeHtml(student.name)} - ${escapeHtml(student.id)}</option>`
  ).join("");
  renderGrades();
}

function renderGrades() {
  const student = students.find(item => item.id === document.querySelector("#grade-student-select").value);
  const tableBody = document.querySelector("#grades-table-body");
  if (!student) {
    tableBody.innerHTML = '<tr><td colspan="3">No student records available.</td></tr>';
    return;
  }
  tableBody.innerHTML = Object.entries(student.grades).map(([subject, score]) => `
    <tr>
      <td>${escapeHtml(subject)}</td>
      <td><input class="grade-input" type="number" min="0" max="100" data-subject="${escapeHtml(subject)}" value="${Number(score)}"></td>
      <td><span class="letter-grade">${letterGrade(Number(score))}</span></td>
    </tr>
  `).join("");
}

document.querySelector("#grade-student-select").addEventListener("change", renderGrades);
document.querySelector("#grades-table-body").addEventListener("input", event => {
  if (!event.target.matches(".grade-input")) return;
  const score = Math.min(100, Math.max(0, Number(event.target.value)));
  event.target.closest("tr").querySelector(".letter-grade").textContent = letterGrade(score);
});

document.querySelector("#save-grades-button").addEventListener("click", () => {
  // Save all academic scores for the currently selected student.
  const student = students.find(item => item.id === document.querySelector("#grade-student-select").value);
  if (!student) return;
  document.querySelectorAll(".grade-input").forEach(input => {
    const score = Math.min(100, Math.max(0, Number(input.value) || 0));
    input.value = score;
    student.grades[input.dataset.subject] = score;
  });
  saveStudents();
  document.querySelector("#grade-save-message").textContent = `Grades saved for ${student.name}.`;
});

document.querySelectorAll("[data-admin-view]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-admin-view]").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    const showGrades = button.dataset.adminView === "grades";
    document.querySelector("#students-view").hidden = showGrades;
    document.querySelector("#grades-view").hidden = !showGrades;
    document.querySelector("#admin-view-title").textContent = showGrades ? "Academic matrix" : "Student registry";
  });
});

document.querySelector("#student-search").addEventListener("input", renderStudents);
document.querySelector("#student-cohort-filter").addEventListener("change", renderStudents);
document.querySelector("#add-student-button").addEventListener("click", () => openStudentDialog());
["student-dialog-close", "student-cancel"].forEach(id => {
  document.querySelector(`#${id}`).addEventListener("click", () => document.querySelector("#student-dialog").close());
});
document.querySelector("#admin-signout").addEventListener("click", () => {
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem("liveUser");
  window.location.href = "login.html";
});

if (window.location.hash === "#admin" || getSession()?.role === "administrator") showDashboard();
