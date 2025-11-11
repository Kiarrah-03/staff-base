const STORAGE_KEY = 'ems_employees_v1';
const USER_KEY = 'ems_user';

function $(id) { return document.getElementById(id); }
function fmtCurrency(v) { return '₱' + Number(v).toLocaleString(undefined, { maximumFractionDigits: 2 }); }

// SECTION DISPLAY
function show(section) {
  $('authSection').style.display = 'none';
  $('dashboardSection').style.display = 'none';
  $('mainApp').style.display = 'none';
  $(section).style.display = 'block';
}

// TOGGLE PASSWORD VISIBILITY
function togglePassword(inputId, btnId) {
  const input = $(inputId);
  const btn = $(btnId);
  const icon = btn.querySelector("i");

  btn.onclick = () => {
    const isHidden = input.type === "password";
    input.type = isHidden ? "text" : "password";
    icon.classList.toggle("fa-eye");
    icon.classList.toggle("fa-eye-slash");
  };
}

togglePassword('loginPass', 'toggleLoginPass');
togglePassword('regPass', 'toggleRegPass');

// SWITCH LOGIN / REGISTER
$('showRegister').onclick = () => { $('loginSection').style.display = 'none'; $('registerSection').style.display = 'block'; };
$('showLogin').onclick = () => { $('registerSection').style.display = 'none'; $('loginSection').style.display = 'block'; };

// REGISTER
$('registerBtn').onclick = () => {
  const u = $('regUser').value.trim(), p = $('regPass').value.trim();
  if (!u || !p) return alert('Fill all fields');
  if (p.length < 8) return alert('Password must be at least 8 characters long!');
  localStorage.setItem(USER_KEY, JSON.stringify({ u, p }));
  alert('Registered successfully! You can now log in.');
  $('registerSection').style.display = 'none'; $('loginSection').style.display = 'block';
};

// LOGIN
$('loginBtn').onclick = () => {
  const u = $('loginUser').value.trim(), p = $('loginPass').value.trim();
  const saved = JSON.parse(localStorage.getItem(USER_KEY) || '{}');
  if (u === saved.u && p === saved.p) {
    show('dashboardSection');
    updateDashboard();
    document.getElementById("sidebar").style.display = "block";
  } else {
    alert('Invalid username or password');
  }
};


// DASHBOARD
function updateDashboard() {
  const list = load();
  $('dashTotalEmployees').textContent = list.length;
  $('dashTotalSalary').textContent = fmtCurrency(list.reduce((s, x) => s + Number(x.salary), 0));
}

// STORAGE
function load() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; }
}
function save(list) { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }

// === AUTO-CALCULATE SALARIES WITH DEDUCTIONS ===
$('dailyRate').oninput = () => {
  const rate = Number($('dailyRate').value);
  if (!rate) { $('salary').value = ''; $('netSalary').value = ''; return; }

  const gross = rate * 30;
  const gsis = gross * 0.09;        // 9%
  const sss = gross * 0.045;        // 4.5%
  const philhealth = gross * 0.03;  // 3%
  const pagibig = 100;              // fixed ₱100
  const deductions = gsis + sss + philhealth + pagibig;
  const net = gross - deductions;

  $('salary').value = gross.toFixed(2);
  $('netSalary').value = net.toFixed(2);
};


// RENDER EMPLOYEES
function render() {
  const list = load();
  const tbody = $('employeeTbody');
  tbody.innerHTML = '';
  if (!list.length) { $('employeeTable').style.display = 'none'; $('empty').style.display = 'block'; return; }

  $('employeeTable').style.display = 'table';
  $('empty').style.display = 'none';

  for (const e of list) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
    <td>${e.name}</td>
    <td>${e.position}</td>
    <td>${fmtCurrency(e.salary)}</td>
    <td>${fmtCurrency(e.netSalary)}</td>
    <td>${e.status}</td>
    <td>
    <button class="editBtn" data-id="${e.id}">Edit</button>
    <button class="deleteBtn secondary" data-id="${e.id}">Delete</button>
  </td>`;
    tbody.appendChild(tr);
  }


  document.querySelectorAll('.editBtn').forEach(b => b.onclick = onEdit);
  document.querySelectorAll('.deleteBtn').forEach(b => b.onclick = onDelete);

  $('statCount').textContent = list.length;
  const avg = list.length ? list.reduce((s, x) => s + Number(x.salary), 0) / list.length : 0;
  $('statAvg').textContent = fmtCurrency(avg);
  updateDashboard();
}

// === ADD/EDIT EMPLOYEE ===
$('employeeForm').onsubmit = ev => {
  ev.preventDefault();

  const id = $('editingId').value;
  const n = $('name').value.trim(),
    age = $('age').value,
    gender = $('gender').value,
    address = $('address').value.trim(),
    contact = $('contact').value.trim(),
    position = $('position').value,
    daily = Number($('dailyRate').value),
    salary = Number($('salary').value),
    netSalary = Number($('netSalary').value);

  if (!n || !age || !gender || !address || !contact || !position || !daily) {
    return alert('Please fill out all fields.');
  }

  const list = load();
  if (id) {
    const i = list.findIndex(x => x.id === id);
    list[i] = { ...list[i], name: n, age, gender, address, contact, position, dailyRate: daily, salary, netSalary, status: "Active" };
  } else {
    list.push({
      id: 'EMP-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
      name: n, age, gender, address, contact, position, dailyRate: daily, salary, netSalary,
      status: "Active" // always Active for new employees
    });
  }

  save(list);
  resetForm();
  render();

  document.getElementById('employeeModal').style.display = 'none';
  Swal.fire('Saved!', 'Employee record has been saved.', 'success');
};

const brandLink = document.getElementById('brandLink');
if (brandLink) {
  brandLink.onclick = (e) => {
    e.preventDefault();
    show('dashboardSection');
    updateDashboard();
    document.getElementById('sidebar').style.display = 'block';
  };
}


// EDIT / DELETE / RESET
function onEdit(ev) {
  const id = ev.target.dataset.id;
  const e = load().find(x => x.id === id);
  if (!e) return;

  $('editingId').value = e.id;
  $('name').value = e.name;
  $('age').value = e.age;
  $('gender').value = e.gender;
  $('address').value = e.address;
  $('contact').value = e.contact;
  $('position').value = e.position;
  $('dailyRate').value = e.dailyRate;
  $('salary').value = e.salary;
  $('netSalary').value = e.netSalary;

  $('formTitle').textContent = 'Edit Employee';

  // open modal for editing
  $('employeeModal').style.display = 'flex';
}
function onDelete(ev) {
  const id = ev.target.dataset.id;
  Swal.fire({
    title: 'Are you sure?',
    text: 'Delete this record?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, delete it!'
  }).then((result) => {
    if (result.isConfirmed) {
      save(load().filter(x => x.id !== ev.target.dataset.id));
      render();
      Swal.fire('Deleted!', 'Employee has been removed.', 'success');
    }
  });
}
function resetForm() {
  $('employeeForm').reset();
  $('editingId').value = '';
  $('formTitle').textContent = 'Add Employee';
}
$('resetBtn').onclick = resetForm;

render();

const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");

menuToggle.onclick = () => {
  sidebar.classList.toggle("active");
};

// === MENU NAVIGATION ===
document.getElementById("menuDashboard").onclick = () => {
  show('dashboardSection');
  updateDashboard();
};


document.getElementById("menuEmployees").onclick = () => {
  show('mainApp');
};

// === LOGOUT ===
document.getElementById("logoutSidebar").onclick = () => {
  show('authSection');
  sidebar.classList.remove("active");
  sidebar.style.display = "none";
};


// === MODAL CONTROL ===
const modal = document.getElementById('employeeModal');
const openBtn = document.getElementById('openAddModal');
const closeBtn = document.getElementById('closeModal');

openBtn.onclick = () => {
  modal.style.display = 'flex';
};

closeBtn.onclick = () => {
  modal.style.display = 'none';
};

window.onclick = (event) => {
  if (event.target === modal) {
    modal.style.display = 'none';
  }
};

