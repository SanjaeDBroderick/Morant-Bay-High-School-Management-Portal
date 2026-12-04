/* Administrator tuition ledger and payment management */
const previousStatuses = new Map();

function showMessage(text, isError = false) {
  const message = document.querySelector("#finance-message");
  message.textContent = text;
  message.classList.toggle("finance-message-error", isError);
}

function fillStudentLists() {
  ["#tuition-student", "#payment-student"].forEach(selector => {
    const select = document.querySelector(selector);
    const previousId = select.value;
    select.replaceChildren();
    loadList(FINANCE_STUDENT_KEY).forEach(student => {
      select.add(new Option(`${student.name} - ${student.id}`, student.id));
    });
    if ([...select.options].some(option => option.value === previousId)) select.value = previousId;
  });
}

function renderLedger() {
  const search = document.querySelector("#ledger-search").value;
  const filter = document.querySelector("#ledger-status").value;
  const body = document.querySelector("#ledger-body");
  const students = loadList(FINANCE_STUDENT_KEY);
  let billed = 0;
  let collected = 0;
  let owed = 0;
  body.replaceChildren();

  students.forEach(student => {
    const account = getAccount(student.id);
    billed += account.tuition;
    collected += account.paid;
    owed += Math.max(account.balance, 0);

    const oldStatus = previousStatuses.get(student.id);
    const changed = oldStatus !== undefined && oldStatus !== account.status;
    if (!matchesSearch(student, search) || (filter && account.status !== filter)) return;

    const row = document.createElement("tr");
    [
      student.id, student.name, formatMoney(account.tuition), formatMoney(account.paid),
      formatMoney(account.pending), formatMoney(account.balance)
    ].forEach(value => addCell(row, value));
    const badge = addStatusCell(row, account.status);
    if (changed) badge.classList.add("status-flash");
    body.appendChild(row);
  });

  students.forEach(student => previousStatuses.set(student.id, getAccount(student.id).status));
  document.querySelector("#total-billed").textContent = formatMoney(billed);
  document.querySelector("#total-collected").textContent = formatMoney(collected);
  document.querySelector("#total-owed").textContent = formatMoney(owed);
  document.querySelector("#ledger-empty").hidden = body.children.length > 0;
}

function addActionButton(cell, label, handler) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", handler);
  cell.appendChild(button);
}

function renderPayments() {
  const students = loadList(FINANCE_STUDENT_KEY);
  const payments = loadList(PAYMENT_KEY);
  const body = document.querySelector("#payment-body");
  body.replaceChildren();

  [...payments].reverse().forEach(payment => {
    const student = students.find(item => item.id === payment.studentId);
    const row = document.createElement("tr");
    addCell(row, payment.date);
    addCell(row, student ? `${student.name} - ${student.id}` : `${payment.studentId} (not in registry)`);
    addCell(row, formatMoney(payment.amount));
    addCell(row, payment.method);
    addCell(row, payment.state);
    const actions = addCell(row, "");
    actions.className = "no-print";
    const group = document.createElement("div");
    group.className = "table-actions";
    actions.appendChild(group);
    if (payment.state === "Pending") {
      addActionButton(group, "Confirm", () => confirmPayment(payment.id));
    }
    addActionButton(group, "Delete", () => deletePayment(payment.id));
    body.appendChild(row);
  });
  document.querySelector("#payment-empty").hidden = payments.length > 0;
}

function renderUnlinkedWarning() {
  const ids = loadList(FINANCE_STUDENT_KEY).map(student => student.id);
  const unlinked = [...loadList(FEE_KEY), ...loadList(PAYMENT_KEY)]
    .map(record => record.studentId)
    .filter(id => !ids.includes(id));
  const warning = document.querySelector("#unlinked-warning");
  warning.hidden = unlinked.length === 0;
  warning.textContent = "Finance records exist for IDs not in the student registry: " +
    [...new Set(unlinked)].join(", ") + ". They are left out of the totals. Check before reusing these IDs.";
}

function refreshLedgerPage() {
  fillStudentLists();
  renderLedger();
  renderPayments();
  renderUnlinkedWarning();
}

function saveTuition(event) {
  event.preventDefault();
  const form = event.target;
  const studentId = document.querySelector("#tuition-student").value;
  const tuition = roundMoney(Number(document.querySelector("#tuition-amount").value));
  if (!studentId || !Number.isFinite(tuition) || tuition <= 0) {
    showMessage("Choose a student and enter a tuition above zero.", true);
    return;
  }

  const account = getAccount(studentId);
  if (tuition < roundMoney(account.paid + account.pending)) {
    showMessage("Tuition cannot be less than the payments already recorded.", true);
    return;
  }
  const fees = loadList(FEE_KEY);
  const fee = fees.find(item => item.studentId === studentId);
  if (fee) fee.tuition = tuition;
  else fees.push({ studentId, tuition });
  saveList(FEE_KEY, fees);
  form.reset();
  refreshLedgerPage();
  showMessage("Tuition saved.");
}

function recordPayment(event) {
  event.preventDefault();
  const form = event.target;
  const studentId = document.querySelector("#payment-student").value;
  const amount = roundMoney(Number(document.querySelector("#payment-amount").value));
  const date = document.querySelector("#payment-date").value;
  if (!studentId || !date || !Number.isFinite(amount) || amount <= 0) {
    showMessage("Complete all payment fields with an amount above zero.", true);
    return;
  }

  const account = getAccount(studentId);
  if (account.tuition <= 0) {
    showMessage("Set this student's tuition first.", true);
    return;
  }
  const room = Math.max(roundMoney(account.balance - account.pending), 0);
  if (amount > room) {
    showMessage(`Payment is too high. Maximum allowed: ${formatMoney(room)}`, true);
    return;
  }

  const payments = loadList(PAYMENT_KEY);
  const id = payments.reduce((highest, payment) => Math.max(highest, payment.id), 0) + 1;
  payments.push({
    id,
    studentId,
    date,
    amount,
    method: document.querySelector("#payment-method").value,
    state: document.querySelector("#payment-state").value
  });
  saveList(PAYMENT_KEY, payments);
  form.reset();
  refreshLedgerPage();
  showMessage("Payment recorded.");
}

function confirmPayment(paymentId) {
  const payments = loadList(PAYMENT_KEY);
  const payment = payments.find(item => item.id === paymentId);
  if (!payment) return;
  payment.state = "Confirmed";
  saveList(PAYMENT_KEY, payments);
  refreshLedgerPage();
  showMessage("Payment confirmed.");
}

function deletePayment(paymentId) {
  if (!window.confirm("Delete this payment?")) return;
  saveList(PAYMENT_KEY, loadList(PAYMENT_KEY).filter(payment => payment.id !== paymentId));
  refreshLedgerPage();
  showMessage("Payment deleted.");
}

if (checkAccess(["administrator"])) {
  seedFinanceData();
  document.querySelector("#tuition-form").addEventListener("submit", saveTuition);
  document.querySelector("#payment-form").addEventListener("submit", recordPayment);
  document.querySelector("#ledger-search").addEventListener("input", renderLedger);
  document.querySelector("#ledger-status").addEventListener("change", renderLedger);
  document.querySelector("#print-ledger").addEventListener("click", () => window.print());
  window.addEventListener("storage", refreshLedgerPage);
  refreshLedgerPage();
}
