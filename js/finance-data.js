/*
  Shared student, tuition, payment and account calculations for finance pages.
  Student records remain owned by the administrator and teacher modules.
*/
const FINANCE_STUDENT_KEY = "morantBayStudents";
const FEE_KEY = "morantBayFees";
const PAYMENT_KEY = "morantBayPayments";
const SUBJECTS = ["Mathematics", "English", "Biology", "Geography", "History"];

function loadList(key) {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function saveList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

function getFinanceSession() {
  try {
    return JSON.parse(sessionStorage.getItem("liveUser")) ||
      JSON.parse(sessionStorage.getItem("schoolPortalSession"));
  } catch {
    return null;
  }
}

function signOut() {
  sessionStorage.removeItem("liveUser");
  sessionStorage.removeItem("schoolPortalSession");
  window.location.replace("login.html");
}

function checkAccess(allowedRoles) {
  const session = getFinanceSession();
  const app = document.querySelector("#finance-app");
  if (!session || !allowedRoles.includes(session.role)) {
    app.hidden = true;
    window.location.replace("login.html");
    return false;
  }

  app.hidden = false;
  document.querySelector("#finance-signout").addEventListener("click", signOut);
  window.addEventListener("pageshow", () => {
    if (!getFinanceSession()) window.location.replace("login.html");
  });
  return true;
}

function seedFinanceData() {
  if (localStorage.getItem(FEE_KEY) !== null || localStorage.getItem(PAYMENT_KEY) !== null) return;
  const ids = loadList(FINANCE_STUDENT_KEY).map(student => student.id);
  if (ids.length === 0) return;
  const hasStudent = record => ids.includes(record.studentId);

  saveList(FEE_KEY, [
    { studentId: "STU-1001", tuition: 30000 },
    { studentId: "STU-1002", tuition: 30000 },
    { studentId: "STU-1003", tuition: 32000 }
  ].filter(hasStudent));
  saveList(PAYMENT_KEY, [
    { id: 1, studentId: "STU-1001", date: "2026-09-07", amount: 30000, method: "Bank", state: "Confirmed" },
    { id: 2, studentId: "STU-1002", date: "2026-09-10", amount: 30000, method: "Online", state: "Pending" },
    { id: 3, studentId: "STU-1003", date: "2026-09-12", amount: 10000, method: "Cash", state: "Confirmed" }
  ].filter(hasStudent));
}

function roundMoney(value) {
  return Math.round(value * 100) / 100;
}

function formatMoney(value) {
  return "J$" + Number(value).toLocaleString("en-JM", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function sumPayments(studentId, state) {
  const total = loadList(PAYMENT_KEY)
    .filter(payment => payment.studentId === studentId && payment.state === state)
    .reduce((sum, payment) => sum + Number(payment.amount), 0);
  return roundMoney(total);
}

function getAccount(studentId) {
  const fee = loadList(FEE_KEY).find(item => item.studentId === studentId);
  const tuition = fee ? Number(fee.tuition) : 0;
  const paid = sumPayments(studentId, "Confirmed");
  const pending = sumPayments(studentId, "Pending");
  const balance = roundMoney(tuition - paid);
  let status = "Outstanding";

  if (tuition <= 0) status = "Not Billed";
  else if (balance <= 0) status = "Paid";
  else if (pending >= balance) status = "Pending";

  return { tuition, paid, pending, balance, status };
}

function matchesSearch(student, text) {
  const query = text.trim().toLowerCase();
  return student.name.toLowerCase().includes(query) ||
    student.id.toLowerCase().includes(query);
}

function addCell(row, text) {
  const cell = document.createElement("td");
  cell.textContent = text;
  row.appendChild(cell);
  return cell;
}

function addStatusCell(row, status) {
  const badge = document.createElement("span");
  badge.className = "status-pill " + status.toLowerCase().replace(" ", "-");
  badge.textContent = status;
  addCell(row, "").appendChild(badge);
  return badge;
}
