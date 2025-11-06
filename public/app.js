const api = {
  register: '/api/auth/register',
  login: '/api/auth/login',
  me: '/api/auth/me',
  projects: '/api/projects'
};

// Token handling
function getToken(){ return localStorage.getItem('token') || null; }
function setToken(t){ localStorage.setItem('token', t); }
function clearToken(){ localStorage.removeItem('token'); }

// UI elements
const authRow = document.getElementById('authRow');
const dashboard = document.getElementById('dashboard');
const navLogin = document.getElementById('navLogin');
const navRegister = document.getElementById('navRegister');
const navLogout = document.getElementById('navLogout');

function showDashboard(){
  authRow.classList.add('d-none');
  dashboard.classList.remove('d-none');
  navLogout.classList.remove('d-none');
  navLogin.classList.add('d-none');
  navRegister.classList.add('d-none');
}

function showAuth(){
  dashboard.classList.add('d-none');
  authRow.classList.remove('d-none');
  navLogout.classList.add('d-none');
  navLogin.classList.remove('d-none');
  navRegister.classList.remove('d-none');
}

// Nav actions
navLogout.addEventListener('click', ()=>{
  clearToken();
  showAuth();
});

navLogin.addEventListener('click', ()=>{
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

navRegister.addEventListener('click', ()=>{
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
});

// Register
document.getElementById('registerBtn').addEventListener('click', async ()=>{
  const full_name = document.getElementById('regFullName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const username = document.getElementById('regUsername').value.trim();
  const password = document.getElementById('regPassword').value;
  const confirmPassword = document.getElementById('regConfirm').value;
  const msg = document.getElementById('registerMsg');
  msg.innerHTML = '';

  if(!full_name || !email || !username || !password || !confirmPassword){
    msg.innerHTML = '<span class="text-danger">All fields are required.</span>'; return;
  }
  if(password.length < 6){
    msg.innerHTML = '<span class="text-danger">Password must be at least 6 characters.</span>'; return;
  }
  if(password !== confirmPassword){
    msg.innerHTML = '<span class="text-danger">Passwords do not match.</span>'; return;
  }

  const res = await fetch(api.register, {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ full_name, email, username, password, confirmPassword })
  });
  const data = await res.json();
  if(res.ok){
    msg.innerHTML = '<span class="text-success">Registered successfully. You can login now.</span>';
  } else {
    msg.innerHTML = '<span class="text-danger">' + (data.error || (data.errors && data.errors[0]?.msg) || 'Error') + '</span>';
  }
});

// Login
document.getElementById('loginBtn').addEventListener('click', async ()=>{
  const identifier = document.getElementById('loginIdentifier').value.trim();
  const password = document.getElementById('loginPassword').value;
  const msg = document.getElementById('loginMsg');
  msg.innerHTML = '';

  if(!identifier || !password){
    msg.innerHTML = '<span class="text-danger">Please enter username/email and password.</span>'; return;
  }

  const res = await fetch(api.login, {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ identifier, password })
  });
  const data = await res.json();
  if(res.ok){
    setToken(data.token);
    await loadProfile();
    await loadProjects();
    showDashboard();
    msg.innerHTML = '';
  } else {
    msg.innerHTML = '<span class="text-danger">' + (data.error || (data.errors && data.errors[0]?.msg) || 'Invalid credentials') + '</span>';
  }
});

// Profile
async function loadProfile(){
  const token = getToken();
  const res = await fetch(api.me, { headers: { 'Authorization': 'Bearer ' + token } });
  const box = document.getElementById('profileBox');
  if(res.ok){
    const u = await res.json();
    box.innerHTML = `<div><strong>${escapeHtml(u.full_name)}</strong></div>
      <div class="small">${escapeHtml(u.email)} · @${escapeHtml(u.username)}</div>
      <div class="small text-muted">Joined: ${new Date(u.created_at).toLocaleString()}</div>`;
  } else {
    box.innerHTML = '<span class="text-danger">Failed to load profile.</span>';
  }
}

// Projects
async function loadProjects(){
  const res = await fetch(api.projects);
  const list = document.getElementById('projects');
  const data = await res.json();
  list.innerHTML = '';
  if(!Array.isArray(data) || data.length===0){
    list.innerHTML = '<p class="text-muted">No projects yet.</p>'; return;
  }
  data.forEach(p => {
    const progress = Math.min(100, Math.round((p.raised / p.goal) * 100));
    const el = document.createElement('div');
    el.className = 'border rounded p-2 mb-2';
    el.innerHTML = `
      <div class="d-flex justify-content-between">
        <div><strong>${escapeHtml(p.title)}</strong><div class="text-muted">${escapeHtml(p.description||'')}</div></div>
        <div>
          <button class="btn btn-sm btn	success me-1" data-id="${p._id}" data-action="invest">Invest</button>
          <button class="btn btn-sm btn-danger" data-id="${p._id}" data-action="delete">Delete</button>
        </div>
      </div>
      <div class="mt-2">
        <div class="progress" style="height:12px"><div class="progress-bar" role="progressbar" style="width:${progress}%;" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100">${progress}%</div></div>
        <div class="mt-1 small">Raised: ₹${p.raised} / ₹${p.goal}</div>
      </div>`;
    list.appendChild(el);
  });
}

// Create project
document.getElementById('createProjectBtn').addEventListener('click', async ()=>{
  const title = document.getElementById('pTitle').value.trim();
  const description = document.getElementById('pDesc').value.trim();
  const goal = Number(document.getElementById('pGoal').value);
  const msg = document.getElementById('pMsg');
  msg.innerHTML = '';
  if(!title || !goal){ msg.innerHTML = '<span class="text-danger">Title and goal required.</span>'; return; }
  const res = await fetch(api.projects, {
    method:'POST',
    headers: { 'Content-Type':'application/json', 'Authorization': 'Bearer ' + getToken() },
    body: JSON.stringify({ title, description, goal })
  });
  if(res.ok){
    document.getElementById('pTitle').value='';
    document.getElementById('pDesc').value='';
    document.getElementById('pGoal').value='';
    msg.innerHTML = '<span class="text-success">Project created.</span>';
    loadProjects();
  } else {
    const d = await res.json();
    msg.innerHTML = '<span class="text-danger">' + (d.error || 'Error creating project') + '</span>';
  }
});

// Invest/Delete handlers (delegated)
document.getElementById('projects').addEventListener('click', async (e)=>{
  const btn = e.target.closest('button[data-action]');
  if(!btn) return;
  const id = btn.getAttribute('data-id');
  const action = btn.getAttribute('data-action');
  if(action === 'invest'){
    const amount = Number(prompt('Enter amount to invest (₹)') || '0');
    if(!amount || amount<=0) return alert('Invalid amount');
    const res = await fetch(`${api.projects}/${id}/invest`, {
      method:'POST',
      headers: { 'Content-Type':'application/json', 'Authorization': 'Bearer ' + getToken() },
      body: JSON.stringify({ amount })
    });
    if(res.ok) loadProjects(); else alert('Investment failed');
  } else if(action === 'delete'){
    if(!confirm('Delete this project? Only the owner can delete.')) return;
    const res = await fetch(`${api.projects}/${id}`, {
      method:'DELETE',
      headers: { 'Authorization': 'Bearer ' + getToken() }
    });
    if(res.ok) loadProjects(); else alert('Delete failed');
  }
});

document.getElementById('refreshBtn').addEventListener('click', loadProjects);

// helpers
function escapeHtml(s){ return String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

// boot
(async function init(){
  const token = getToken();
  if(token){
    try{
      await loadProfile();
      await loadProjects();
      showDashboard();
    } catch(e){
      clearToken();
      showAuth();
    }
  } else {
    showAuth();
  }
})();