/* ================= FRIENDS / DMs ================= */
function openFriends(){ state.mode='home'; state.view='friends'; renderAll(); if(innerWidth<=860)$('#sideCol').classList.remove('open'); }
function openDM(uid){
  state.mode='home'; state.view='dm'; state.dmUser=uid; if(!DMS[uid])DMS[uid]=[];
  if(YOU.prefs&&Array.isArray(YOU.prefs.hiddenDMs)){ YOU.prefs.hiddenDMs=YOU.prefs.hiddenDMs.filter(function(x){return x!==uid;}); saveCurrentAccount(); }
  renderAll(); if(innerWidth<=860)$('#sideCol').classList.remove('open');
}
function setFriendTab(v){ state.viewTab=v; state.view='friends'; renderAll(); }
function renderFriends(){
  const wrap=$('#friendsView'); let list=FRIEND_EXTRA.concat(accountUsernames());
  if(state.viewTab==='online') list=list.filter(function(id){const usr=userOf(id);return usr&&usr.status!=='offline';});
  if(state.viewTab==='pending') list=[];
  const hiddenF=(YOU.prefs&&YOU.prefs.hiddenFriends)||[];
  list=list.filter(function(id){return hiddenF.indexOf(id)<0&&!isBlocked(id);});
  let html='<h2>Friends</h2><p class="sub">Looking for accounts you’ve blocked or ignored? Go to settings.</p>';
  if(state.viewTab==='add'){
    html+='<div class="add-friend"><input id="addFriendInput" placeholder="You can add friends with their username" onkeydown="if(event.key===\'Enter\')addFriend()"><button class="btn btn-primary" onclick="addFriend()">Send Friend Request</button></div>'
      +'<p style="color:var(--muted);font-size:.9rem">Tip: type any name and hit send — this is a demo, everyone is friendly here.</p><div id="pendingList" style="margin-top:14px"></div>';
  } else {
    html+='<div class="f-row" style="border-top:none;padding:2px 10px 12px"><b style="text-transform:uppercase;font-size:.74rem;letter-spacing:.07em;color:var(--muted2)">'+(state.viewTab==='all'?'All Friends':'Online')+' — '+list.length+'</b></div>';
    html+=list.length?list.map(function(uid){ const u=userOf(uid); if(!u)return '';
      return '<div class="f-row"><div data-profile onclick="openProfile(\''+uid+'\')">'+avatarHTML(uid)+'</div><div><b class="'+dnsClass(uid)+'" style="color:'+u.color+';cursor:pointer" data-profile onclick="openProfile(\''+uid+'\')">'+esc(u.name)+'</b><span class="role">'+esc(u.activity||(u.status==='offline'?'Offline':u.status))+' · @'+uid+'</span></div>'
      +'<div class="acts"><button class="act-btn" title="Message" onclick="openDM(\''+uid+'\')"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"/></svg></button>'
      +'<button class="act-btn" title="Start voice call" onclick="startCall(\''+uid+'\')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg></button></div></div>';
    }).join(''):'<p style="color:var(--muted);padding:14px 4px">No pending requests. Popular and mysterious.</p>';
  }
  wrap.innerHTML=html;
}
function addFriend(){
  const inp=document.getElementById('addFriendInput'); const v=inp?inp.value.trim():'';
  if(!v){ toast('Type a username first','err'); return; }
  const targetId=findUserIdByName(v);
  if(targetId){
    const prefs=YOU.prefs||defaultPrefs(); YOU.prefs=prefs;
    const wasHidden=Array.isArray(prefs.hiddenFriends)&&prefs.hiddenFriends.indexOf(targetId)>-1;
    if(wasHidden){ prefs.hiddenFriends=prefs.hiddenFriends.filter(function(x){return x!==targetId;}); saveCurrentAccount(); }
    toast(wasHidden?('Friends again with '+v+' ✓'):(v+' is already your friend ✓'),'ok');
    state.viewTab='online'; renderAll(); return;
  }
  const box=document.getElementById('pendingList');
  if(box){ box.innerHTML='<div class="f-row">'+avatarHTML('mika')+'<div><b>'+esc(v)+'</b><span class="role">Outgoing Friend Request — they will accept instantly, it is a demo</span></div><div class="acts"><button class="act-btn" title="Accept (demo)" onclick="toast(\'Request accepted — say hi in DMs 🎉\',\'ok\');state.viewTab=\'online\';renderAll()">✓</button></div></div>'; }
  toast('Friend request sent to '+v,'ok');
}
