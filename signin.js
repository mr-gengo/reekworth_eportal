// REEKWEORTH - signin.js | Staff / Learner Toggle + Login
var role = 'staff';

function setRole(r){
  role = r;
  document.getElementById('staffBtn').className = r === 'staff' ? 'active' : '';
  document.getElementById('learnerBtn').className = r === 'learner' ? 'active' : '';
  document.getElementById('learnerExtra').style.display = r === 'learner' ? 'block' : 'none';
  document.getElementById('userLabel').textContent = r === 'learner' ? 'LEARNER NAME OR EMAIL' : 'SCHOOL EMAIL OR USERNAME';
  document.getElementById('signBtn').textContent = r === 'learner' ? 'Sign In to Learner Portal' : 'Sign In to Staff Workspace';
  document.getElementById('username').placeholder = r === 'learner' ? 'e.g. Patience Gutu' : 'your.name@reekworth.ac.zw';
}

function togglePass(){
  var p = document.getElementById('password');
  p.type = p.type === 'password' ? 'text' : 'password';
}

function doLogin(){
  var u = document.getElementById('username').value.trim();
  var p = document.getElementById('password').value.trim();
  var cls = document.getElementById('learnerClass') ? document.getElementById('learnerClass').value.trim() : '';

  if(!u || !p){ alert('Enter username and password'); return; }

  if(role === 'staff'){
    // Demo staff password - change to ADMIN_PASSWORD in Vercel later
    if(p === 'reekworth2026'){
      localStorage.setItem('reek_user', JSON.stringify({ role:'staff', name: u }));
      window.location.href = '/admin.html';
    } else {
      alert('Wrong staff password. Demo: reekworth2026');
    }
  } else {
    // LEARNER LOGIN
    if(!cls){ alert('Enter your class e.g. Form 2A'); return; }
    // For now any learner can login - later check against Turso DB
    localStorage.setItem('reek_user', JSON.stringify({ role:'learner', name: u, className: cls }));
    // Learner goes home, subjects panel auto-opens (see app.js)
    window.location.href = '/?learner=1';
  }
}

// Enter key submits
document.addEventListener('DOMContentLoaded', function(){
  var pass = document.getElementById('password');
  if(pass) pass.addEventListener('keyup', function(e){ if(e.key === 'Enter') doLogin(); });
});