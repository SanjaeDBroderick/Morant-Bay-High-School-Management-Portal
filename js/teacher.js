/*
  CIT2011 Web Programming Group Project
  School: Morant Bay High School
  Group Member 1: [Sanjae Broderick] | ID: [2500984] | Lab: [Friday/8:00am]
  Group Member 2: [Jada Hall] | ID: [Student ID] | Lab: [Friday/8:00am]
  Group Member 3: [Joshua Maitland] | ID: [Student ID] | Lab: [Friday/8:00am]
  Group Member 4: [Nathaniel Stewart] | ID: [2406847] | Lab: [Friday/8:00am]
  Teacher subject filtering, batch grades and report card generator
*/
const TEACHER_STUDENT_KEY = "morantBayStudents";
const TEACHER_SESSION_KEY = "schoolPortalSession";

function getTeacherSession() {
  try {
    return JSON.parse(sessionStorage.getItem("liveUser")) ||
      JSON.parse(sessionStorage.getItem(TEACHER_SESSION_KEY));
  } catch {
    return null;
  }
}

function getTeacherStudents() {
  try {
    return JSON.parse(localStorage.getItem(TEACHER_STUDENT_KEY)) || [];
  } catch {
    return [];
  }
}

function teacherLetterGrade(score) {
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  if (score >= 50) return "D";
  return "F";
}

function showTeacherDashboard() {
  if (getTeacherSession()?.role !== "teacher") return;
  document.querySelector("#teacher-dashboard").hidden = false;
  document.querySelector(".portal-welcome").hidden = true;
  document.querySelector(".portal-content").hidden = true;
  document.querySelector(".portal-links-section").hidden = true;
  renderTeacherGrades();
  renderReportOptions();
  renderReportCard();
}

function filteredTeacherStudents() {
  // Display only active students who match the selected class grade.
  const grade = document.querySelector("#teacher-grade").value;
  return getTeacherStudents().filter(student =>
    student.status === "Active" &&
    (!grade || student.grade === grade)
  );
}

function renderTeacherGrades() {
  const subject = document.querySelector("#teacher-subject").value;
  const grade = document.querySelector("#teacher-grade").value;
  const students = filteredTeacherStudents();
  document.querySelector("#teacher-score-heading").textContent = `${subject} score`;
  document.querySelector("#teacher-grade-count").textContent = grade ? `Grade ${grade}` : "All grades";
  document.querySelector("#teacher-student-count").textContent = students.length;
  document.querySelector("#teacher-empty").hidden = students.length > 0;

  document.querySelector("#teacher-grade-body").innerHTML = students.map(student => {
    const score = Number(student.grades?.[subject] || 0);
    return `
      <tr>
        <td><strong>${escapeTeacherHtml(student.name)}</strong><small>${escapeTeacherHtml(student.email)}</small></td>
        <td>${escapeTeacherHtml(student.id)}</td>
        <td>Grade ${escapeTeacherHtml(student.grade)}</td>
        <td><input class="grade-input teacher-grade-input" type="number" min="0" max="100" data-student-id="${escapeTeacherHtml(student.id)}" value="${score}"></td>
        <td><span class="letter-grade">${teacherLetterGrade(score)}</span></td>
      </tr>
    `;
  }).join("");
}

function escapeTeacherHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

document.querySelector("#teacher-subject").addEventListener("change", renderTeacherGrades);
document.querySelector("#teacher-grade").addEventListener("change", renderTeacherGrades);
document.querySelector("#teacher-grade-body").addEventListener("input", event => {
  if (!event.target.matches(".teacher-grade-input")) return;
  const score = Math.min(100, Math.max(0, Number(event.target.value) || 0));
  event.target.closest("tr").querySelector(".letter-grade").textContent = teacherLetterGrade(score);
});

document.querySelector("#save-batch-grades").addEventListener("click", () => {
  // Update the selected subject for every student listed in the table.
  const subject = document.querySelector("#teacher-subject").value;
  const students = getTeacherStudents();
  let savedCount = 0;

  document.querySelectorAll(".teacher-grade-input").forEach(input => {
    const student = students.find(item => item.id === input.dataset.studentId);
    if (!student) return;
    const score = Math.min(100, Math.max(0, Number(input.value) || 0));
    input.value = score;
    student.grades = student.grades || {};
    student.grades[subject] = score;
    savedCount += 1;
  });

  localStorage.setItem(TEACHER_STUDENT_KEY, JSON.stringify(students));
  document.querySelector("#teacher-save-message").textContent =
    `${savedCount} ${subject} grades saved successfully.`;
  renderReportOptions();
  renderReportCard();
});

function renderReportOptions() {
  const select = document.querySelector("#report-student-select");
  const previousId = select.value;
  const students = getTeacherStudents();
  select.innerHTML = students.map(student =>
    `<option value="${escapeTeacherHtml(student.id)}">${escapeTeacherHtml(student.name)} - ${escapeTeacherHtml(student.id)}</option>`
  ).join("");
  if (students.some(student => student.id === previousId)) select.value = previousId;
}

function renderReportCard() {
  // Calculate subject grades and the overall average for the report card.
  const select = document.querySelector("#report-student-select");
  const student = getTeacherStudents().find(item => item.id === select.value);
  const report = document.querySelector("#report-card");
  if (!student) {
    report.innerHTML = "<p>No student records are available.</p>";
    return;
  }

  const grades = student.grades || {};
  const subjects = ["Mathematics", "English", "Biology", "Geography", "History"];
  const scores = subjects.map(subject => Number(grades[subject] || 0));
  const average = scores.length ? scores.reduce((total, score) => total + score, 0) / scores.length : 0;
  const subjectRows = subjects.map(subject => {
    const score = Number(grades[subject] || 0);
    return `<tr><td>${subject}</td><td>${score}%</td><td>${teacherLetterGrade(score)}</td></tr>`;
  }).join("");

  report.innerHTML = `
    <header>
      <p class="section-eyebrow">Morant Bay High School</p>
      <h2>Student Report Card</h2>
    </header>
    <div class="report-student-details">
      <p><span>Student</span><strong>${escapeTeacherHtml(student.name)}</strong></p>
      <p><span>Student ID</span><strong>${escapeTeacherHtml(student.id)}</strong></p>
      <p><span>Grade</span><strong>${escapeTeacherHtml(student.grade)}</strong></p>
      <p><span>Cohort</span><strong>${escapeTeacherHtml(student.cohort)}</strong></p>
    </div>
    <table>
      <thead><tr><th>Subject</th><th>Score</th><th>Grade</th></tr></thead>
      <tbody>${subjectRows}</tbody>
      <tfoot><tr><td>Overall average</td><td>${average.toFixed(1)}%</td><td>${teacherLetterGrade(average)}</td></tr></tfoot>
    </table>
  `;
}

document.querySelector("#report-student-select").addEventListener("change", renderReportCard);
document.querySelector("#print-report").addEventListener("click", () => window.print());

document.querySelectorAll("[data-teacher-view]").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-teacher-view]").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    const showReports = button.dataset.teacherView === "reports";
    document.querySelector("#teacher-grades-view").hidden = showReports;
    document.querySelector("#teacher-reports-view").hidden = !showReports;
    document.querySelector("#teacher-view-title").textContent = showReports ? "Report cards" : "Grade entry";
    if (showReports) renderReportCard();
  });
});

document.querySelector("#teacher-signout").addEventListener("click", () => {
  sessionStorage.removeItem(TEACHER_SESSION_KEY);
  sessionStorage.removeItem("liveUser");
  window.location.href = "login.html";
});

if (window.location.hash === "#teacher" || getTeacherSession()?.role === "teacher") {
  showTeacherDashboard();
}
