/* ================= ACCOUNTS (local demo auth) ================= */
let ACCOUNTS = {};
const LS_ACC='d2v2_accounts', LS_SES='d2v2_session', LS_SRVR='d2v2_servers', LS_MSG='d2v2_messages', LS_DMS='d2v2_dms';
function loadJSON(key,fallback){ try{ const v=localStorage.getItem(key); return v?JSON.parse(v):fallback; }catch(e){ return fallback; } }
function hashPw(pw,salt){ let h=5381; const s=String(pw)+':'+salt; for(let i=0;i<s.length;i++){ h=((h<<5)+h+s.charCodeAt(i))>>>0; } return 'h'+h.toString(36); }
function saveAccounts(){ try{ localStorage.setItem(LS_ACC,JSON.stringify(ACCOUNTS)); }catch(e){} }
function createAccount(username,displayName,email,password,provider){
  const uname=String(username).trim().toLowerCase();
  ACCOUNTS[uname]={username:uname,displayName:String(displayName||username).trim(),email:String(email||'').trim().toLowerCase(),passHash:hashPw(password,uname),provider:provider||'local',avatar:null,grad:gradForKey(uname),status:'online',created:Date.now(),profile:defaultProfile(),prefs:defaultPrefs(),token:genToken(),idnum:genIdNum(),blocked:[],customStatus:''};
  saveAccounts(); return uname;
}
function findAccount(id){
  const key=String(id||'').trim().toLowerCase();
  if(ACCOUNTS[key]) return ACCOUNTS[key];
  const byEmail=Object.values(ACCOUNTS).find(function(a){return a.email===key;});
  return byEmail||null;
}
function applyAccount(username){
  const a=ACCOUNTS[username]; if(!a) return false;
  a.profile=Object.assign(defaultProfile(),a.profile||{}); a.prefs=Object.assign(defaultPrefs(),a.prefs||{});
  if(!a.token)a.token=genToken(); if(!a.idnum)a.idnum=genIdNum(); if(!Array.isArray(a.blocked))a.blocked=[]; if(a.customStatus==null)a.customStatus='';
  if(Array.isArray(a.prefs.ownedCosmetics)){ ['deco:sparkles','deco:flames','deco:snow','deco:hearts','deco:electric','fx:hearts','fx:leaves','fx:bubbles','fx:vortex','fx:rocks','fx:mastery','deco:butterflies','deco:wings','deco:halo','deco:horns','deco:starorbit','deco:leavesring','deco:bubblesring','fx:butterflies','fx:petals','fx:coins','fx:lightning','fx:fireflies','fx:nebula','fx:storm'].forEach(function(k){ if(a.prefs.ownedCosmetics.indexOf(k)<0)a.prefs.ownedCosmetics.push(k); }); }
  saveAccounts();
  YOU.username=username; YOU.name=a.displayName||username; YOU.email=a.email||''; YOU.avatarImage=a.avatar||null; YOU.ini=initialsOf(YOU.name);
  YOU.profile=a.profile; YOU.prefs=a.prefs; YOU.token=a.token; YOU.idnum=a.idnum; YOU.customStatus=a.customStatus||'';
  state.myStatus=a.status||'online'; applyPrefs();
  localStorage.setItem(LS_SES,username);
  const dot=document.getElementById('myDot'); if(dot)dot.style.background=STATUS_COLOR[state.myStatus]||STATUS_COLOR.online;
  const lab=document.getElementById('myStatusLabel'); if(lab)lab.textContent={online:'Online',idle:'Idle',dnd:'Do Not Disturb',offline:'Invisible'}[state.myStatus];
  updateMyAvatarUI(); return true;
}
function saveCurrentAccount(){
  if(!YOU.username||!ACCOUNTS[YOU.username])return;
  const a=ACCOUNTS[YOU.username]; a.displayName=YOU.name; a.avatar=YOU.avatarImage; a.status=state.myStatus; a.profile=YOU.profile; a.prefs=YOU.prefs; a.token=YOU.token||a.token; a.customStatus=YOU.customStatus||''; saveAccounts();
}
function applyPrefs(){
  const p=YOU.prefs||defaultPrefs();
  document.body.dataset.theme=p.theme||'dark';
  if(p.accent&&p.accent!=='blurple') document.body.dataset.accent=p.accent; else document.body.dataset.accent=p.accent||'blurple';
  document.documentElement.style.setProperty('--msgfs',((p.fontScale||100)/100*0.93)+'rem');
  document.body.classList.toggle('compact',!!p.compact);
  document.body.classList.toggle('reduce-motion',!!p.reduceMotion);
}
function loginSuccess(username){
  if(!applyAccount(username)){ showAuthError('Could not start session. Try again.'); return; }
  document.getElementById('authView').classList.add('hidden');
  renderAll(); toast('Welcome, '+YOU.name+' 🎉','ok');
  if(window.console&&console.log){
    console.log('%c Discord² %c logged in as '+YOU.username+' ','background:#5865f2;color:#fff;font-weight:bold;border-radius:4px;padding:2px 6px','color:#dbdee1');
    console.log('Token login (F12): Discord2.login("'+(YOU.token||'')+'")  ·  Discord2.help() for commands');
  }
  try{ applyHashRoute(); }catch(e){}
}
let authMode='login';
function toggleAuthMode(){
  authMode=authMode==='login'?'register':'login';
  document.getElementById('regFields').classList.toggle('hidden',authMode==='login');
  document.getElementById('authTitle').textContent=authMode==='login'?'Welcome back!':'Create an account';
  document.getElementById('authSub').textContent=authMode==='login'?"We're so excited to see you again!":'Join Discord² — it takes 10 seconds.';
  document.getElementById('authIdLabel').textContent=authMode==='login'?'Email or username':'Email';
  document.getElementById('authSubmitBtn').textContent=authMode==='login'?'Log In':'Register';
  document.getElementById('authSwitchText').innerHTML=authMode==='login'?'New here? <a onclick="toggleAuthMode()">Create an account</a>':'Already have an account? <a onclick="toggleAuthMode()">Log in</a>';
  hideAuthError();
}
function showAuthError(msg){ const e=document.getElementById('authError'); e.textContent=msg; e.classList.remove('hidden'); }
function hideAuthError(){ document.getElementById('authError').classList.add('hidden'); }
function authSubmit(){
  const email=document.getElementById('authEmail').value.trim();
  const pass=document.getElementById('authPass').value;
  if(authMode==='register'){
    const name=document.getElementById('authName').value.trim();
    const username=document.getElementById('authUsername').value.trim().toLowerCase();
    if(!name) return showAuthError('Please enter a display name.');
    if(!/^[a-z0-9_.]{3,24}$/.test(username)) return showAuthError('Username must be 3–24 characters: letters, numbers, _ or .');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showAuthError('Please enter a valid email address.');
    if(pass.length<6) return showAuthError('Password must be at least 6 characters.');
    if(ACCOUNTS[username]) return showAuthError('That username is taken. Try another.');
    if(findAccount(email)) return showAuthError('An account with that email already exists. Log in instead.');
    const uname=createAccount(username,name,email,pass,'local');
    loginSuccess(uname); toast('Account created for '+name+' ✓','ok');
  } else {
    if(!email||!pass) return showAuthError('Enter your email/username and password.');
    const a=findAccount(email);
    if(!a) return showAuthError('No account found for that email/username. Create one first.');
    if(a.passHash!==hashPw(pass,a.username)) return showAuthError('Password is incorrect. Try again.');
    loginSuccess(a.username);
  }
}
function demoLogin(){
  if(!ACCOUNTS['demo']) createAccount('demo','Demo User','demo@discord2.app','demo1234','demo');
  loginSuccess('demo');
}
function showGoogleStep(){ document.getElementById('authMain').classList.add('hidden'); document.getElementById('googleStep').classList.remove('hidden'); }
function hideGoogleStep(){ document.getElementById('googleStep').classList.add('hidden'); document.getElementById('authMain').classList.remove('hidden'); }
function googleCreate(){
  const name=document.getElementById('gName').value.trim();
  const email=document.getElementById('gEmail').value.trim().toLowerCase();
  const err=document.getElementById('googleError');
  function fail(m){ err.textContent=m; err.classList.remove('hidden'); }
  if(!name) return fail('Please enter your name.');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Please enter a valid Gmail address.');
  const existing=findAccount(email);
  if(existing){ hideGoogleStep(); return loginSuccess(existing.username); }
  let base=email.split('@')[0].replace(/[^a-z0-9_.]/g,'').slice(0,20)||'user';
  let uname=base, n=1;
  while(ACCOUNTS[uname]){ uname=base+(++n); }
  createAccount(uname,name,email,'google-'+Date.now(),'google');
  hideGoogleStep(); loginSuccess(uname); toast('Signed in with Google (demo) ✓','ok');
}
function logout(){
  try{ localStorage.removeItem(LS_SES); }catch(e){}
  location.reload();
}
function resetDemoData(){
  [LS_SRVR,LS_MSG,LS_DMS].forEach(function(k){ try{localStorage.removeItem(k);}catch(e){} });
  location.reload();
}
function initAuth(){
  ACCOUNTS=loadJSON(LS_ACC,{});
  const tok=localStorage.getItem('d2v2_token');
  if(tok){ const byTok=accountByToken(tok); if(byTok){ localStorage.setItem(LS_SES,byTok.username); } }
  const ses=localStorage.getItem(LS_SES);
  if(ses&&ACCOUNTS[ses]){ applyAccount(ses); document.getElementById('authView').classList.add('hidden'); }
  else document.getElementById('authView').classList.remove('hidden');
}
