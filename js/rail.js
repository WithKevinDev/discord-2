/* ================= RAIL ================= */
function renderRail(){
  let html='';
  html+='<button class="sbtn home '+(state.mode==='home'?'on':'')+'" data-tip="Direct Messages" data-serverid="__home" onclick="openHome()"><span class="pill"></span><svg width="27" height="27" viewBox="0 0 24 24" fill="none"><path d="M4 4h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-4 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" fill="#fff"/><circle cx="8.5" cy="11" r="1.6" fill="#5865f2"/><circle cx="15.5" cy="11" r="1.6" fill="#5865f2"/></svg></button>';
  html+='<div class="rail-sep"></div>';
  const railEntries=Object.entries(SERVERS).sort(function(a,b){return (b[1].fav?1:0)-(a[1].fav?1:0);});
  railEntries.forEach(function(pair){ const id=pair[0], s=pair[1];
    const on = state.mode==='server'&&state.server===id;
    html+='<button class="sbtn '+(on?'on':'')+(s.unread?' has-unread':'')+'" data-tip="'+esc(s.name)+'" data-serverid="'+id+'" onclick="selectServer(\''+id+'\')" style="background:'+((on&&!s.iconImage)?'':(s.iconImage?'#313338':s.grad))+'"><span class="pill"></span>'+serverIconHTML(s)+(s.unread?'<span class="badge">'+s.unread+'</span>':'')+'</button>';
  });
  html+='<button class="sbtn add" data-tip="Add a Server" onclick="openCreateServer()">+</button>';
  html+='<button class="sbtn add" data-tip="Explore Discoverable Servers" onclick="openDiscover()">🧭</button>';
  html+='<div class="spacer"></div>';
  html+='<button class="sbtn add" data-tip="Download Apps" onclick="toast(\'You are already in the app. Meta.\')">⬇</button>';
  $('#serverRail').innerHTML=html;
  bindRailTips();
}
function bindRailTips(){
  const tip=$('#railTip');
  document.querySelectorAll('#serverRail .sbtn').forEach(function(b){
    b.addEventListener('mouseenter',function(){ const r=b.getBoundingClientRect(); tip.textContent=b.dataset.tip; tip.style.left=(r.right+14)+'px'; tip.style.top=(r.top+r.height/2-16)+'px'; tip.classList.add('show'); });
    b.addEventListener('mouseleave',function(){ tip.classList.remove('show'); });
  });
}
function addServer(){ openCreateServer(); }
function openHome(){ state.mode='home'; closeSideMenu(); renderAll(); if(innerWidth<=860)$('#sideCol').classList.remove('open'); }
function selectServer(id){ state.server=id; state.mode='server'; state.view='chat'; state.channel='general'; SERVERS[id].unread=0; state.search=''; updateHash(); closeSideMenu(); renderAll(); if(innerWidth<=860)$('#sideCol').classList.remove('open'); }
