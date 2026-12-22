// REEKWEORTH - app.js | Handles Subjects Panel, Search, Login State, Exams
// Works on: index.html, admin.html, results.html, exam.html

// ---------- SUBJECTS PANEL ----------
function toggleSubjects(){
  var panel = document.getElementById('subjectsPanel');
  var arrow = document.getElementById('arrowIcon');
  if(!panel) return;
  if(panel.style.display === 'none' || panel.style.display === ''){
    panel.style.display = 'block';
    if(arrow) arrow.textContent = '▲';
    panel.scrollIntoView({behavior:'smooth'});
  } else {
    panel.style.display = 'none';
    if(arrow) arrow.textContent = '▼';
  }
}

function filterSubjects(){
  var input = document.getElementById('subjectSearch');
  if(!input) return;
  var q = input.value.toLowerCase();
  var cards = document.querySelectorAll('.subject-card');
  var found = 0;
  cards.forEach(function(card){
    var name = card.getAttribute('data-name') || card.textContent.toLowerCase();
    if(name.toLowerCase().includes(q)){ card.style.display='block'; found++; }
    else { card.style.display='none'; }
  });
  var no = document.getElementById('noResult');
  if(no) no.style.display = found === 0 ? 'block' : 'none';
}

// ---------- LOGIN STATE ----------
function getUser(){
  try { return JSON.parse(localStorage.getItem('reek_user') || 'null'); }
  catch(e){ return null; }
}
function logout(){
  localStorage.removeItem('reek_user');
  window.location.href = '/login.html';
}
function showUserBar(){
  var user = getUser();
  var bar = document.getElementById('userBar');
  if(!bar || !user) return;
  if(user.role === 'learner'){
    bar.innerHTML = '👋 Hello, <b>'+user.name+'</b> • '+ (user.className||'') + ' | <a href="/results.html">My Results</a> | <a href="#" onclick="logout()">Logout</a>';
    bar.style.display = 'block';
    // Auto-open subjects panel for learner
    var panel = document.getElementById('subjectsPanel');
    if(panel && window.location.pathname === '/'){
      panel.style.display = 'block';
      var arrow = document.getElementById('arrowIcon');
      if(arrow) arrow.textContent = '▲';
    }
  } else if(user.role === 'staff'){
    bar.innerHTML = '🎓 Staff: <b>'+user.name+'</b> | <a href="/admin.html">Teacher Portal</a> | <a href="#" onclick="logout()">Logout</a>';
    bar.style.display = 'block';
  }
}

// ---------- EXAMS + QUESTIONS (localStorage demo, replace with API later) ----------
function getExams(){ return JSON.parse(localStorage.getItem('reek_exams') || '[]'); }
function getQuestions(){ return JSON.parse(localStorage.getItem('reek_questions') || '[]'); }
function getAttempts(){ return JSON.parse(localStorage.getItem('reek_attempts') || '[]'); }

// ---------- INIT ----------
document.addEventListener('DOMContentLoaded', function(){
  showUserBar();
  // Auto set year in footer if exists
  var y = document.getElementById('yearNow');
  if(y) y.textContent = new Date().getFullYear();
});