/* ================= MEMBERS + PROFILE ================= */
function renderMembers(){
  const el=$('#memberList');
  if(state.mode==='home'){
    el.innerHTML='<div class="mem-cat">Active Now</div>'+['mika','kai','rin'].map(function(uid){ const u=USERS[uid];
      return '<button class="mem-item" data-profile data-uid="'+uid+'" onclick="openProfile(\''+uid+'\')">'+avatarHTML(uid)+'<span><b class="'+dnsClass(uid)+' '+npClass(uid)+'" style="color:'+(roleColorFor(uid)||u.color)+'">'+esc(u.name)+'</b><span>'+esc(u.activity||'')+'</span></span></button>'; }).join('')
      +'<p style="color:var(--muted2);font-size:.82rem;line-height:1.55;padding:12px 8px">When a friend starts an activity — like playing a game or hanging on a stage — it shows up here.</p>';
    return;
  }
  const memberGroups=MEMBERS.map(function(g){return {cat:g.cat,ids:g.ids.slice(),crown:g.crown};});
  const accts=accountUsernames();
  if(accts.length) memberGroups.splice(1,0,{cat:'Members — '+accts.length,ids:accts});
  el.innerHTML=memberGroups.map(function(g){
    return '<div class="mem-cat">'+g.cat+'</div>'+g.ids.map(function(uid){ const u=userOf(uid); if(!u)return ''; if(state.mode==='server'&&SERVERS[state.server]){ const sc=ensureServerMgmt(SERVERS[state.server]); if(sc.kicked.indexOf(uid)>-1||sc.banned.indexOf(uid)>-1)return ''; } const off=u.status==='offline';
      return '<button class="mem-item '+(off?'off':'')+'" data-profile data-uid="'+uid+'" onclick="openProfile(\''+uid+'\')">'+avatarHTML(uid)+'<span><b class="'+dnsClass(uid)+' '+npClass(uid)+'" style="color:'+(roleColorFor(uid)||u.color)+'">'+esc(u.name)+'</b><span>'+(off?'Offline':esc(u.activity||''))+'</span></span>'+(g.crown&&uid==='mika'?'<span class="crown">👑</span>':'')+'</button>';
    }).join('');
  }).join('');
}
function urlify(text){
  return esc(text).replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>')
    .replace(/(^|\s)(discord\.gg\/[^\s<]+)/g,'$1<a href="https://$2" target="_blank" rel="noopener">$2</a>');
}
function memberSinceText(uid,p){
  if(p.since) return p.since;
  const a=ACCOUNTS[uid==='you'?YOU.username:uid];
  if(a&&a.created){ const d=new Date(a.created); return d.getDate()+' '+d.toLocaleString('en-GB',{month:'short'})+' '+d.getFullYear(); }
  return 'Jan 2021';
}
function profileCardHTML(uid){
  const u=userOf(uid); if(!u) return '';
  const p=Object.assign(defaultProfile(),u.profile||{});
  const isYou=uid==='you';
  const banner=p.bannerImage?'<img src="'+p.bannerImage+'" alt="">':'';
  const themeObj=PROFILE_THEMES.find(function(t){return t.id===p.bannerGrad;});
  const bannerStyle=p.bannerImage?'':' style="background:'+themeCss(p.bannerGrad)+(themeObj&&themeObj.animated?';background-size:280% 280%':'')+'"';
  const bannerClass='pf-banner'+(themeObj&&themeObj.animated&&!p.bannerImage?' pf-banner-anim':'');
  let badges=(p.badges||[]).slice();
  const acct=ACCOUNTS[isYou?YOU.username:uid];
  if(acct&&acct.prefs&&acct.prefs.plan==='nitro'&&badges.indexOf('💎 Nitro²')<0) badges.unshift('💎 Nitro²');
  if(acct&&acct.provider==='google'&&badges.indexOf('Google')<0) badges.push('G Google');
  if(!badges.length) badges=['⭐ Member'];
  const statusText=u.status==='online'?'Online':u.status==='idle'?'Idle':u.status==='dnd'?'Do Not Disturb':'Offline';
  let html='<div class="pf-card pfx-'+esc(p.effect||'none')+'">'
    +'<div class="'+bannerClass+'"'+bannerStyle+'>'+banner+'</div>'
    +(typeof particlesHTML==='function'?particlesHTML(p.effect,uid):'')
    +'<div class="pf-body">'
    +'<div class="av pf-av'+decoClass(uid)+'" style="background:'+(u.avatarImage?'transparent':u.grad)+'">'+avatarInner(uid)+'</div>'
    +'<div class="pf-name"><span class="'+dnsClass(uid)+'" style="color:'+(roleColorFor(uid)||u.color)+'">'+esc(u.name)+'</span></div>'
    +'<div class="pf-handle">@'+esc(isYou?YOU.username:uid)+(p.pronouns?' • '+esc(p.pronouns):'')+' · '+statusText+'</div><div class="pf-title-line"></div>'
    +'<div class="pf-badges">'+badges.map(function(b){return '<span class="badge-chip">'+esc(b)+'</span>';}).join('')+'</div>';
  if(p.nameplate&&p.nameplate!=='none'){
    html+='<div class="np-bar np-'+esc(p.nameplate)+'"><span class="av" style="background:'+(u.avatarImage?'transparent':u.grad)+'">'+avatarInner(uid)+'</span><span class="'+dnsClass(uid)+'">'+esc(u.name)+'</span><span style="margin-left:auto;opacity:.75;font-size:.75rem">NAMEPLATE</span></div>';
  }
  if(isYou){
    html+='<div class="pf-actions"><button class="msg-btn" onclick="openSettings(\'profiles\')">✏️ Edit Profile</button></div>';
  } else {
    const slot=$('#profileSlot'); const isMuted=slot&&slot.dataset['m_'+uid]==='1';
    html+='<div class="pf-actions"><button class="msg-btn" onclick="closeProfile();openDM(\''+uid+'\')">💬 Message</button>'
      +'<button class="icon-btn" title="Start a call" onclick="closeProfile();startCall(\''+uid+'\')">📞</button>'
      +'<button class="icon-btn" title="'+(isMuted?'Unmute':'Mute')+'" onclick="toggleMemberMute(\''+uid+'\',this)">'+(isMuted?'🔔':'🔕')+'</button></div>';
    if(state.mode==='server'&&SERVERS[state.server]){
      html+='<div class="pf-actions"><button class="mini-warn" style="flex:1" onclick="kickMember(\''+uid+'\',this)">👢 Kick</button><button class="mini-danger" style="flex:1" onclick="banMember(\''+uid+'\',this)">🚫 Ban</button></div>';
    }
    html+='<div class="pf-actions"><button class="mini-danger" style="flex:1;background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.14);color:var(--text)" onclick="toggleBlock(\''+uid+'\')">'+(isBlocked(uid)?'Unblock':'Block')+' @'+esc(uid)+'</button></div>';
  }
  if(p.bio) html+='<div class="pf-card2"><h5>Bio</h5><p>'+urlify(p.bio).replace(/\n/g,'<br>')+'</p></div>';
  if(u.activity&&!isYou) html+='<div class="pf-card2"><h5>Currently</h5><p>'+esc(u.activity)+'</p></div>';
  html+='<div class="pf-card2"><h5>Member Since</h5><p>'+esc(memberSinceText(uid,p))+'</p><p style="margin-top:6px;color:var(--muted2);font-size:.78rem">User ID: '+esc(userIdOf(uid))+' <a href="#" onclick="copyText(\''+userIdOf(uid)+'\',\'User ID\');return false">copy</a></p></div>';
  if(p.connections&&p.connections.length){
    html+='<div class="pf-card2"><h5>Connections</h5>'+p.connections.map(function(c){
      const href=/^https?:\/\//.test(c.url)?c.url:'https://'+c.url;
      return '<a class="pf-conn" href="'+esc(href)+'" target="_blank" rel="noopener"><span>'+esc(c.icon||'🔗')+'</span><span>'+esc(c.label)+'</span><span class="ext">↗</span></a>';
    }).join('')+'</div>';
  }
  html+='</div></div>';
  return html;
}
function openProfile(uid){
  if(uid==='you'){ openSettings('profiles'); return; }
  const u=userOf(uid); if(!u)return; const slot=$('#profileSlot');
  if(slot.dataset.open===uid){ closeProfile(); return; }
  slot.innerHTML='<div class="profile-pop">'+profileCardHTML(uid)+'</div>';
  slot.dataset.open=uid;
}
function toggleMemberMute(uid,btn){ const slot=$('#profileSlot'); const now=slot.dataset['m_'+uid]!=='1'; slot.dataset['m_'+uid]=now?'1':'0'; btn.textContent=(now?'Unmute':'Mute')+' @'+uid; const u=userOf(uid); toast((now?'Muted ':'Unmuted ')+(u?u.name:uid), now?'err':'ok'); }
function closeProfile(){ const s=$('#profileSlot'); s.innerHTML=''; delete s.dataset.open; }
document.addEventListener('keydown',function(e){ if(e.key==='Escape'){ closeProfile(); closeModal(); const p=$('#pinnedPop'); if(p)p.classList.add('hidden'); }});
