/* Read-only search, profile, grades and financial reports */
function getLetterGrade(score) {
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  if (score >= 50) return "D";
  return "F";
}

function getAverage(student) {
  const total = SUBJECTS.reduce(
    (sum, subject) => sum + Number(student.grades?.[subject] || 0),
    0
  );
  return total / SUBJECTS.length;
}

const REPORTS = {
  profile: {
    title: "Student Profiles",
    headings: ["Student ID", "Name", "Date of birth", "Email", "Grade", "Cohort", "Enrolment", "Average", "Balance", "Account status"],
    getValues: (student, account) => {
      const average = getAverage(student);
      return [
        student.id, student.name, student.dob, student.email, student.grade, student.cohort,
        student.status, `${average.toFixed(1)}% (${getLetterGrade(average)})`,
        formatMoney(account.balance)
      ];
    },
    showsStatus: true
  },
  grades: {
    title: "Grades Directory",
    headings: ["Student ID", "Name", "Grade", "Cohort", ...SUBJECTS, "Average"],
    getValues: student => {
      const scores = SUBJECTS.map(subject => {
        const score = Number(student.grades?.[subject] || 0);
        return `${score}% (${getLetterGrade(score)})`;
      });
      const average = getAverage(student);
      return [
        student.id, student.name, student.grade, student.cohort, ...scores,
        `${average.toFixed(1)}% (${getLetterGrade(average)})`
      ];
    },
    showsStatus: false
  },
  finance: {
    title: "Financial Statements",
    headings: ["Student ID", "Name", "Grade", "Cohort", "Tuition", "Paid", "Pending", "Balance", "Account status"],
    getValues: (student, account) => [
      student.id, student.name, student.grade, student.cohort, formatMoney(account.tuition),
      formatMoney(account.paid), formatMoney(account.pending), formatMoney(account.balance)
    ],
    showsStatus: true
  }
};

function fillCohorts() {
  const select = document.querySelector("#report-cohort");
  const previous = select.value;
  const cohorts = [...new Set(loadList(FINANCE_STUDENT_KEY).map(student => student.cohort))].sort();
  select.replaceChildren(new Option("All cohorts", ""));
  cohorts.forEach(cohort => select.add(new Option(cohort, cohort)));
  if (cohorts.includes(previous)) select.value = previous;
}

function renderReport() {
  const report = REPORTS[document.querySelector("#report-type").value];
  const valueOf = id => document.querySelector(id).value;
  const head = document.querySelector("#report-head");
  const body = document.querySelector("#report-body");
  head.replaceChildren();
  body.replaceChildren();

  report.headings.forEach(title => {
    const heading = document.createElement("th");
    heading.scope = "col";
    heading.textContent = title;
    head.appendChild(heading);
  });

  loadList(FINANCE_STUDENT_KEY).forEach(student => {
    const account = getAccount(student.id);
    if (!matchesSearch(student, valueOf("#report-search"))) return;
    if (valueOf("#report-cohort") && student.cohort !== valueOf("#report-cohort")) return;
    if (valueOf("#report-grade") && student.grade !== valueOf("#report-grade")) return;
    if (valueOf("#report-enrolment") && student.status !== valueOf("#report-enrolment")) return;
    if (valueOf("#report-status") && account.status !== valueOf("#report-status")) return;

    const row = document.createElement("tr");
    report.getValues(student, account).forEach(value => addCell(row, value));
    if (report.showsStatus) addStatusCell(row, account.status);
    body.appendChild(row);
  });

  document.querySelector("#print-title").textContent =
    `Morant Bay High School - ${report.title}`;
  document.querySelector("#report-count").textContent = `${body.children.length} record(s) found`;
  document.querySelector("#report-empty").hidden = body.children.length > 0;
}

if (checkAccess(["administrator", "general-user"])) {
  const isAdministrator = getFinanceSession().role === "administrator";
  document.querySelector("#registry-link").hidden = !isAdministrator;
  document.querySelector("#matrix-link").hidden = !isAdministrator;
  document.querySelector("#ledger-link").hidden = !isAdministrator;
  seedFinanceData();
  fillCohorts();
  document.querySelector("#report-search").addEventListener("input", renderReport);
  ["#report-type", "#report-cohort", "#report-grade", "#report-enrolment", "#report-status"]
    .forEach(selector => document.querySelector(selector).addEventListener("change", renderReport));
  document.querySelector("#print-records").addEventListener("click", () => window.print());
  window.addEventListener("storage", () => {
    fillCohorts();
    renderReport();
  });
  renderReport();
}
