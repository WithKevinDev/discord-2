/* Global search v2 — overrides openSearchModal/renderSearchResults from
   features.js (later classic-script function declarations win). Adds
   result-type filter chips: All / Messages / Channels / People. */
function openSearchModal(){
  state._searchFilter='all';
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal" style="width:min(640px,94vw)">'
    +'<div class="modal-head" style="gap:12px"><span style="font-size:1.2rem">🔎</span><input id="gSearch" type="text" placeholder="Search messages, channels, people, servers…" style="flex:1;background:transparent;border:none;outline:none;font-size:1.05rem;color:var(--bright)" oninput="renderSearchResults(this.value)"><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div style="display:flex;gap:8px;padding:12px 20px 4px">'
    +[['all','All'],['messages','💬 Messages'],['channels','Channels'],['people','👥 People']].map(function(f){return '<button class="search-chip '+(state._searchFilter===f[0]?'on':'')+'" data-sf="'+f[0]+'" onclick="setSearchFilter(\''+f[0]+'\')">'+f[1]+'</button>';}).join('')
    +'</div>'
    +'<div class="set-content" id="searchResults" style="padding:14px 18px;max-height:52vh"></div>'
    +'</div></div>';
  renderSearchResults('');
  setTimeout(function(){const i=document.getElementById('gSearch'); if(i)i.focus();},50);
}
function setSearchFilter(f){
  state._searchFilter=f;
  document.querySelectorAll('[data-sf]').forEach(function(el){ el.classList.toggle('on',el.dataset.sf===f); });
  const inp=document.getElementById('gSearch');
  renderSearchResults(inp?inp.value:'');
}
function renderSearchResults(q){
  const box=document.getElementById('searchResults'); if(!box)return;
  const sf=state._searchFilter||'all';
  q=String(q||'').trim().toLowerCase();
  let html='';
  if(!q){
    html='<p style="color:var(--muted2);font-size:.85rem;padding:6px 4px 12px">Type to search everything — or pick a filter above. Jump straight to a channel, person or message.</p>';
    if(sf==='all'||sf==='channels'){
      Object.entries(SERVERS).slice(0,4).forEach(function(pair){ const s=pair[1];
        html+='<button class="search-result" onclick="selectServer(\''+pair[0]+'\');closeModal()"><span style="font-size:1.2rem">'+esc(s.icon||s.name[0])+'</span><span><b>'+esc(s.name)+'</b><small>Server</small></span></button>';
      });
    }
    box.innerHTML=html; return;
  }
  let count=0;
  if(sf==='all'||sf==='channels'){
    Object.entries(SERVERS).forEach(function(pair){ const sid=pair[0],s=pair[1];
      if(s.name.toLowerCase().indexOf(q)>-1&&count<5){ count++; html+='<button class="search-result" onclick="selectServer(\''+sid+'\');closeModal()"><span style="font-size:1.2rem">'+esc(s.icon||s.name[0])+'</span><span><b>'+esc(s.name)+'</b><small>Server</small></span></button>'; }
      ensureServerMgmt(s);
      s.cats.forEach(function(c){ c.items.forEach(function(ch){ if(!ch.voice&&ch.name.toLowerCase().indexOf(q)>-1&&count<14){ count++; html+='<button class="search-result" onclick="jumpToChannel(\''+sid+'\',\''+ch.id+'\')"><span style="font-size:1.2rem">#</span><span><b>#'+esc(ch.name)+'</b><small>'+esc(s.name)+'</small></span></button>'; } }); });
    });
  }
  if(sf==='all'||sf==='people'){
    const userIds=Object.keys(USERS).filter(function(k){return k!=='modbot';}).concat(accountUsernames());
    userIds.forEach(function(uid){ const u=userOf(uid); if(u&&u.name.toLowerCase().indexOf(q)>-1&&count<18){ count++; html+='<button class="search-result" onclick="closeModal();openProfile(\''+uid+'\')">'+avatarHTML(uid)+'<span><b style="color:'+u.color+'">'+esc(u.name)+'</b><small>@'+esc(uid)+'</small></span></button>'; } });
  }
  if(sf==='all'||sf==='messages'){
    let msgCount=0;
    Object.entries(MESSAGES).forEach(function(pair){ const key=pair[0],arr=pair[1];
      const sep=key.indexOf(':'); const sid=key.slice(0,sep), chid=key.slice(sep+1);
      arr.forEach(function(m){ if(msgCount>=10||count>=24)return;
        if(m.text&&m.text.toLowerCase().indexOf(q)>-1){ msgCount++; count++; const u=userOf(m.user);
          html+='<button class="search-result" onclick="jumpToMessage(\''+sid+'\',\''+chid+'\',\''+m.id+'\')">'+avatarHTML(m.user)+'<span style="min-width:0"><b style="color:'+(u?u.color:'#fff')+'">'+esc(u?u.name:m.user)+'</b><small>#'+esc(chid)+' · “'+esc(m.text.slice(0,70))+'”</small></span></button>'; } });
    });
    Object.entries(DMS).forEach(function(pair){ const uid=pair[0],arr=pair[1];
      arr.forEach(function(m){ if(msgCount>=10||count>=24)return;
        if(m.text&&m.text.toLowerCase().indexOf(q)>-1){ msgCount++; count++; const u=userOf(m.user);
          html+='<button class="search-result" onclick="closeModal();openDM(\''+uid+'\')">'+avatarHTML(m.user)+'<span style="min-width:0"><b style="color:'+(u?u.color:'#fff')+'">'+esc(u?u.name:m.user)+'</b><small>DM · “'+esc(m.text.slice(0,60))+'”</small></span></button>'; } });
    });
  }
  if(!html)html='<p style="color:var(--muted);padding:14px 6px">No results for “'+esc(q)+'”'+(sf!=='all'?' in this filter':'')+'. The void says hi.</p>';
  box.innerHTML=html;
}
