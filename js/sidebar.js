/* ================= SIDEBAR ================= */
function renderSideHead(){
  const h=$('#sideHead');
  if(state.mode==='home'){ h.innerHTML='<span style="font-size:.92rem">Find or start a conversation</span>'; h.onclick=null; h.style.cursor='default'; }
  else { h.style.cursor='pointer'; h.onclick=function(e){toggleServerMenu(e);};
    h.innerHTML='<span>'+esc(SERVERS[state.server].name)+'</span><svg class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>'; }
}
function toggleServerMenu(e){ if(state.mode==='home')return; if(e)e.stopPropagation(); const m=$('#serverMenu'), h=$('#sideHead');
  if(m.classList.contains('hidden')){ const s=SERVERS[state.server];
    m.innerHTML='<button onclick="boostServer()">🚀 Boost Server</button>'
      +'<button onclick="openInviteModal(state.server,null)">✉️ Invite People</button>'
      +'<button onclick="openCreateCategory()">🗂️ Create Category</button>'
      +'<button onclick="openServerSettings()">⚙️ Server Settings</button>'
      +'<button class="danger" onclick="toast(\'You stayed. The demo needs you here 🫶\',\'err\');closeSideMenu()">🚪 Leave Server</button>';
    m.classList.remove('hidden'); h.classList.add('open');
  } else closeSideMenu(); }
function closeSideMenu(){ const m=$('#serverMenu'); if(m)m.classList.add('hidden'); $('#sideHead')?.classList.remove('open'); }
document.addEventListener('click',function(e){
  if(!e.target.closest('#serverMenu')&&!e.target.closest('#sideHead')) closeSideMenu();
  if(!e.target.closest('#emojiPop')&&!e.target.closest('[title="Emoji"]')) $('#emojiPop')?.classList.add('hidden');
  if(!e.target.closest('#pinnedPop')&&!e.target.closest('[data-pin-btn]')) $('#pinnedPop')?.classList.add('hidden');
  if(!e.target.closest('#profileSlot')&&!e.target.closest('[data-profile]')&&$('#profileSlot').dataset.open) closeProfile();
});

function renderSidebar(){
  const el=$('#sideScroll');
  const bannerEl=document.getElementById('srvBanner');
  if(bannerEl)bannerEl.innerHTML=(state.mode==='server'&&SERVERS[state.server]&&SERVERS[state.server].bannerImage)?'<div class="srv-banner"><img src="'+SERVERS[state.server].bannerImage+'" alt=""></div>':'';
  if(state.mode==='home'){
    let html='<div class="find-box" onclick="toast(\'Search is in the top bar of a chat 🔎\')"><span>🔎</span><span>Find or start a conversation</span></div>';
    html+='<button class="side-item '+(state.view==='friends'?'on':'')+'" onclick="openFriends()"><span style="font-size:1.1rem">👥</span>Friends</button>';
    html+='<button class="side-item" onclick="openNitroModal()"><span style="font-size:1.1rem">💎</span>Nitro<span style="margin-left:auto;background:#eb459e;color:#fff;font-size:.62rem;font-weight:800;padding:3px 7px;border-radius:99px">DEAL</span></button>';
    html+='<button class="side-item" onclick="openShop()"><span style="font-size:1.1rem">🛒</span>Shop</button>';
    html+='<button class="side-item" onclick="openQuests()"><span style="font-size:1.1rem">🎯</span>Quests</button>';
    html+='<div class="side-label"><span>Direct Messages</span><button class="plus" title="Create group DM" onclick="openGroupDMModal()">＋</button></div>';
    const hiddenDMs=(YOU.prefs&&YOU.prefs.hiddenDMs)||[];
    const dmIds=Array.from(new Set(Object.keys(DMS).concat(accountUsernames()))).filter(function(id){return hiddenDMs.indexOf(id)<0;});
    html+=dmIds.map(function(uid){ const u=userOf(uid); if(!u)return '';
      return '<button class="side-item '+(state.view==='dm'&&state.dmUser===uid?'on':'')+'" data-dmuid="'+uid+'" onclick="openDM(\''+uid+'\')">'+avatarHTML(uid)+'<span><b style="color:'+u.color+';font-size:.92rem">'+esc(u.name)+'</b><small>'+esc(u.activity||'Offline')+'</small></span></button>'; }).join('');
    el.innerHTML=html; return;
  }
  const s=SERVERS[state.server]; let html='';
  const favChannels=[];
  s.cats.forEach(function(c,ci){ c.items.forEach(function(ch){ if(ch.fav&&!ch.voice)favChannels.push({ch:ch,ci:ci}); }); });
  if(favChannels.length){
    html+='<div class="side-label"><span>⭐ Favourites</span></div>';
    favChannels.forEach(function(fv){ const ch=fv.ch;
      html+='<button class="ch-item '+(state.channel===ch.id?'on':'')+'" data-chid="'+ch.id+'" data-catidx="'+fv.ci+'" onclick="selectChannel(\''+ch.id+'\')"><span class="hash">'+(ch.announcement?'📣':'#')+'</span>'+esc(ch.name)+'<span class="ch-gear" role="button" title="Channel settings" onclick="event.stopPropagation();openChannelSettings(\''+ch.id+'\')">⚙️</span></button>';
    });
  }
  s.cats.forEach(function(cat,ci){
    html+='<div class="side-label" style="cursor:pointer" data-catidx="'+ci+'" onclick="toggleCat('+ci+')"><span>'+cat.label+'</span><span style="display:flex;gap:2px"><button class="plus" onclick="event.stopPropagation();openCategorySettings('+ci+')" title="Category settings">⚙</button><button class="plus" onclick="event.stopPropagation();openCreateChannel('+ci+')" title="Create channel">＋</button></span></div><div id="cat-'+ci+'">';
    const sortedItems=cat.items.slice().sort(function(a,b){return (b.pinned?1:0)-(a.pinned?1:0);});
    sortedItems.forEach(function(ch){
      if(ch.voice){
        const inVoice = state.voice && state.voice.channel===ch.id && state.voice.server===state.server;
        html+='<button class="ch-item" data-chid="'+ch.id+'" data-catidx="'+ci+'" onclick="joinVoice(\''+ch.id+'\',\''+esc(ch.name)+'\')"><span style="font-size:.85rem">🔊</span><span>'+esc(ch.name)+'</span><span class="vcount">'+ch.users.length+' in</span><span class="ch-gear" role="button" title="Channel settings" onclick="event.stopPropagation();openChannelSettings(\''+ch.id+'\')">⚙️</span></button>';
        if(inVoice){ ch.users.forEach(function(uid){ html+='<div class="ch-user speaking">'+avatarHTML(uid,24)+' '+esc(userOf(uid).name)+'</div>'; }); }
      } else {
        html+='<button class="ch-item '+(state.channel===ch.id?'on':'')+'" data-chid="'+ch.id+'" data-catidx="'+ci+'" onclick="selectChannel(\''+ch.id+'\')"><span class="hash">'+(ch.announcement?'📣':'#')+'</span>'+esc(ch.name)+(ch.nsfw?'<span class="nsfw-badge">18+</span>':'')+(ch.unread?'<span class="badge">'+ch.unread+'</span>':'')+'<span class="ch-gear" role="button" title="Channel settings" onclick="event.stopPropagation();openChannelSettings(\''+ch.id+'\')">⚙️</span></button>';
      }
    });
    html+='</div>';
  });
  el.innerHTML=html;
}
function toggleCat(i){ const c=$('#cat-'+i); if(c)c.classList.toggle('hidden'); }
function addChannel(ci){ openCreateChannel(ci); }
function selectChannel(id){ state.mode='server'; state.view='chat'; state.channel=id; const f=findChannel(id); if(f&&f.ch.unread>0)state._newDivider=true; if(f)f.ch.unread=0; updateHash(); renderAll(); if(innerWidth<=860)$('#sideCol').classList.remove('open'); }
