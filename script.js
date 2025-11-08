const STORAGE_KEY = 'ems_employees_v1';
const USER_KEY = 'ems_user';

function $(id){ return document.getElementById(id); }
function fmtCurrency(v){ return '₱'+Number(v).toLocaleString(undefined,{maximumFractionDigits:2}); }

// SECTION DISPLAY
function show(section){
  $('authSection').style.display='none';
  $('dashboardSection').style.display='none';
  $('mainApp').style.display='none';
  $(section).style.display='block';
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
$('showRegister').onclick=()=>{ $('loginSection').style.display='none'; $('registerSection').style.display='block'; };
$('showLogin').onclick=()=>{ $('registerSection').style.display='none'; $('loginSection').style.display='block'; };

// REGISTER
$('registerBtn').onclick=()=>{
  const u=$('regUser').value.trim(), p=$('regPass').value.trim();
  if(!u||!p) return alert('Fill all fields');
  if(p.length < 8) return alert('Password must be at least 8 characters long!');
  localStorage.setItem(USER_KEY, JSON.stringify({u,p}));
  alert('Registered successfully! You can now log in.');
  $('registerSection').style.display='none'; $('loginSection').style.display='block';
};

// LOGIN
$('loginBtn').onclick=()=>{
  const u=$('loginUser').value.trim(), p=$('loginPass').value.trim();
  const saved=JSON.parse(localStorage.getItem(USER_KEY)||'{}');
if (u === saved.u && p === saved.p) {
  show('dashboardSection');
  updateDashboard();
  document.getElementById("sidebar").style.display = "block"; // show sidebar after login
} else {
  alert('Invalid username or password');
}
};


// DASHBOARD
function updateDashboard(){
  const list=load();
  $('dashTotalEmployees').textContent=list.length;
  $('dashTotalSalary').textContent=fmtCurrency(list.reduce((s,x)=>s+Number(x.salary),0));
}

// STORAGE
function load(){
  try{ return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }catch{return [];}
}
function save(list){ localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }

// AUTO-CALCULATE MONTHLY SALARY
$('dailyRate').oninput = () => {
  const rate = Number($('dailyRate').value);
  $('salary').value = rate ? (rate * 30).toFixed(2) : '';
};

// RENDER EMPLOYEES
function render(){
  const list = load();
  const tbody = $('employeeTbody');
  tbody.innerHTML='';
  if(!list.length){ $('employeeTable').style.display='none'; $('empty').style.display='block'; return; }

  $('employeeTable').style.display='table';
  $('empty').style.display='none';

for (const e of list) {
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td data-label="Name">${e.name}</td>
    <td data-label="Position">${e.position}</td>
    <td data-label="Daily Rate">${fmtCurrency(e.dailyRate)}</td>
    <td data-label="Monthly Salary">${fmtCurrency(e.salary)}</td>
    <td data-label="Status">${e.status}</td>
    <td data-label="Actions">
      <button class="editBtn" data-id="${e.id}">Edit</button>
      <button class="deleteBtn secondary" data-id="${e.id}">Delete</button>
    </td>`;
  tbody.appendChild(tr);
}


  document.querySelectorAll('.editBtn').forEach(b=>b.onclick=onEdit);
  document.querySelectorAll('.deleteBtn').forEach(b=>b.onclick=onDelete);

  $('statCount').textContent = list.length;
  const avg = list.length ? list.reduce((s,x)=>s+Number(x.salary),0)/list.length : 0;
  $('statAvg').textContent = fmtCurrency(avg);
  updateDashboard();
}

// ADD/EDIT
$('employeeForm').onsubmit=ev=>{
  Swal.fire({
  title: 'Save employee?',
  text: 'Do you want to save this employee record?',
  icon: 'question',
  showCancelButton: true,
  confirmButtonText: 'Save'
}).then((result) => {
  if (result.isConfirmed) {
    save(list);
    resetForm();
    render();
    Swal.fire('Saved!', 'Employee record has been saved.', 'success');
  }
});
  ev.preventDefault();
  const id=$('editingId').value;
  const n=$('name').value.trim(),p=$('position').value.trim();
  const daily=Number($('dailyRate').value),sal=Number($('salary').value),st=$('status').value;
  if(!n||!p||!daily) return alert('Fill all fields');

  const list=load();
  if(id){
    const i=list.findIndex(x=>x.id===id);
    list[i]={...list[i],name:n,position:p,dailyRate:daily,salary:sal,status:st};
  } else list.push({id:'EMP-'+Math.random().toString(36).substr(2,9).toUpperCase(),name:n,position:p,dailyRate:daily,salary:sal,status:st});
  save(list); resetForm(); render();
};

// EDIT / DELETE / RESET
function onEdit(ev){
  const e=load().find(x=>x.id===ev.target.dataset.id);
  $('editingId').value=e.id;
  $('name').value=e.name;
  $('position').value=e.position;
  $('dailyRate').value=e.dailyRate;
  $('salary').value=e.salary;
  $('status').value=e.status;
  $('formTitle').textContent='Edit Employee';
}
function onDelete(ev){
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
  save(load().filter(x=>x.id!==ev.target.dataset.id));render();
}
function resetForm(){
  $('employeeForm').reset();
  $('editingId').value='';
  $('formTitle').textContent='Add Employee';
}
$('resetBtn').onclick=resetForm;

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
  sidebar.style.display = "none"; // hide sidebar after logout
};
