/* ================= MAIN HEAD / CHAT ================= */
function hamburger(){ return '<button class="icon-btn hamb" onclick="document.getElementById(\'sideCol\').classList.toggle(\'open\')"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>'; }
function headExtras(){
  return '<span id="liveClock" style="color:var(--muted2);font-size:.82rem;font-weight:700;font-variant-numeric:tabular-nums;margin-right:4px"></span>'
  +'<label class="search-box"><input id="headSearch" placeholder="Search" value="'+esc(state.search)+'" oninput="state.search=this.value;renderMessages()"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#949ba4" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg></label>'
  +'<button class="icon-btn" data-pin-btn title="Pinned messages" onclick="togglePinned(event)"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 17v5m-6-16h12l-1.5 6h-9L6 6Zm3 6h6"/></svg></button>'
  +'<button class="icon-btn" title="Toggle member list" onclick="toggleMembers()"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg></button>'
  +'<button class="icon-btn" title="Start voice call" onclick="startCall()"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg></button>';
}
function renderMainHead(){
  const h=$('#mainHead');
  if(state.mode==='home' && state.view==='friends'){
    h.innerHTML=hamburger()+'<span style="font-size:1.1rem">👥</span><b>Friends</b>'
      +'<div style="display:flex;gap:4px;margin-left:14px;border-left:1px solid rgba(255,255,255,.12);padding-left:14px;overflow-x:auto">'
      +['online','all','pending'].map(function(v){return '<button class="f-tab '+(state.viewTab===v?'on':'')+'" onclick="setFriendTab(\''+v+'\')">'+v+'</button>';}).join('')
      +'<button class="f-tab add" onclick="setFriendTab(\'add\')">Add Friend</button></div><div class="head-right"><span id="liveClock" style="color:var(--muted2);font-size:.82rem;font-weight:700;font-variant-numeric:tabular-nums"></span></div>';
    return;
  }
  if(state.mode==='home' && state.view==='dm'){
    const u=userOf(state.dmUser)||{name:state.dmUser,activity:''};
    h.innerHTML=hamburger()+'<span style="color:var(--muted2);font-size:1.15rem">@</span><b>'+esc(u.name)+'</b><span class="topic">'+esc(u.activity||'')+'</span><div class="head-right">'+headExtras()+'</div>';
    return;
  }
  const s=SERVERS[state.server]; const items=s.cats.flatMap(function(c){return c.items;});
  const ch=items.find(function(c){return c.id===state.channel;});
  h.innerHTML=hamburger()+'<span class="hash">#</span><b>'+esc(ch?ch.name:state.channel)+'</b><span class="topic">'+esc(ch&&ch.topic||'')+'</span><div class="head-right">'+headExtras()+'</div>';
}
function toggleMembers(){
  const m=$('#memberList');
  const hidden=m.classList.contains('hidden');
  if(innerWidth<=1180 && hidden){ m.classList.remove('hidden'); m.style.cssText='position:absolute;right:0;top:48px;bottom:0;z-index:140;box-shadow:-16px 0 40px rgba(0,0,0,.5)'; }
  else if(innerWidth<=1180){ m.classList.add('hidden'); m.style.cssText=''; }
  else { m.classList.toggle('hidden'); }
}
function currentList(){ if(state.mode==='home'&&state.view==='dm') return DMS[state.dmUser]||[]; return MESSAGES[state.server+':'+state.channel]||[]; }
function ensureIds(){ currentList().forEach(function(m){ if(!m.id)m.id='m'+(++idSeq); if(m.poll&&m.poll.voted===undefined)m.poll.voted=null; }); }
function findMsg(mid){ return currentList().find(function(m){return m.id===mid;}); }
function renderMessages(){
  const scroll=$('#msgScroll'); const list=currentList();
  const q=state.search.trim().toLowerCase();
  const shown=q?list.filter(function(m){ return ((m.text||'')+' '+(userOf(m.user)?userOf(m.user).name:'')).toLowerCase().indexOf(q)>-1; }):list;
  const isDM = state.mode==='home';
  const dmName=isDM?((userOf(state.dmUser)||{}).name||state.dmUser):'';
  let html='<div class="welcome"><div class="big">'+(isDM?'@':'#')+'</div><h2>'+(isDM?'This is the beginning of your legendary conversation with '+esc(dmName):'Welcome to #'+esc(state.channel)+'!')+'</h2><p>'+(isDM?'Say hi. The typing indicator is already warming up.':'This is the very beginning of the legendary #'+esc(state.channel)+' channel.')+'</p></div><div class="day-sep">Today</div>';
  if(q&&!shown.length) html+='<p style="color:var(--muted);padding:18px 8px">No messages match “'+esc(state.search)+'”. The void says hi.</p>';
  const rows=shown.map(msgHTML);
  if(state._newDivider&&rows.length>2){ rows.splice(rows.length-2,0,'<div class="day-sep" style="color:#f23f43"><span style="background:rgba(242,63,67,.15);border:1px solid rgba(242,63,67,.4);padding:3px 12px;border-radius:99px">NEW</span></div>'); }
  state._newDivider=false;
  html+=rows.join('');
  scroll.innerHTML=html; scroll.scrollTop=scroll.scrollHeight;
  $('#msgInput').placeholder=isDM?'Message @'+dmName:'Message #'+state.channel;
}
function msgHTML(m){
  const usr=userOf(m.user);
  if(m.user!=='you'&&isBlocked(m.user)&&!state.revealed[m.id]){
    return '<div class="msg" data-mid="'+m.id+'"><div>'+avatarHTML(m.user)+'</div><div><div class="blocked-msg">🚫 Message from a blocked user <button onclick="revealMsg(\''+m.id+'\')">Reveal</button></div></div></div>';
  }
  let body='';
  if(m.reply) body+='<div class="reply-quote">↩ <b>'+esc(m.reply.user)+'</b> '+esc(String(m.reply.text||'').slice(0,90))+'</div>';
  if(m.text) body+='<div class="txt">'+esc(m.text).replace(/\n/g,'<br>').replace(/@(\w+)/g,'<span class="mention">@$1</span>')+(m.edited?'<span class="edit-note">(edited)</span>':'')+'</div>';
  if(m.embed){
    body+='<div class="embed"><div class="clip"><span class="tag2">'+m.embed.tag+'</span>'
      +'<button class="play-btn" onclick="toggleClip(this,\'prog-'+m.id+'\')" aria-label="Play clip"><svg width="24" height="24" viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5-13-7.5Z" fill="#1e1f22"/></svg></button>'
      +'<span class="dur">'+m.embed.dur+'</span><div class="prog"><i id="prog-'+m.id+'"></i></div></div>'
      +'<div class="meta"><b>'+esc(m.embed.title)+'</b><p>'+esc(m.embed.desc)+'</p></div></div>';
  }
  if(m.img){
    body+='<div class="embed"><img src="'+m.img+'" alt="attachment" onclick="openLightbox(this.src)" style="width:100%;max-height:340px;object-fit:cover;display:block;cursor:zoom-in"></div>';
  }
  if(m.sticker){
    body+='<div style="font-size:4.4rem;line-height:1.15;margin-top:2px">'+esc(m.sticker)+'</div>';
  }
  if(m.image){
    body+='<div class="embed"><div class="clip" style="height:170px"><span class="tag2">📎 ATTACHMENT</span></div><div class="meta"><b>clip.png</b><p>Sent from Discord² demo — looking sharp.</p></div></div>';
  }
  if(m.poll){
    const total=m.poll.opts.reduce(function(a,o){return a+o.v;},0); const voted=m.poll.voted;
    body+='<div class="poll-box" data-poll-for="'+m.id+'"><h4>🗳️ Poll</h4><div class="pq">'+esc(m.poll.q)+'</div>'
      +m.poll.opts.map(function(o,i){ return '<button class="poll-opt" onclick="votePoll(\''+m.id+'\','+i+')"><span class="bar poll-bar" style="width:'+(voted!=null?Math.round(o.v/total*100):0)+'%"></span><span>'+esc(o.t)+(voted===i?' ✓':'')+'</span><b class="poll-pct">'+(voted!=null?Math.round(o.v/total*100)+'%':'')+'</b></button>'; }).join('')
      +'<small class="poll-total" style="color:var(--muted2);font-weight:600">'+(voted!=null?total.toLocaleString()+' votes · poll ends Friday':'Tap an option to vote')+'</small></div>';
  }
  if(m.gif){
    body+='<div class="gif-msg" style="background:'+esc(m.gif.g)+'"><span>'+esc(m.gif.e)+'</span></div>';
  }
  if(m.code) body+='<div class="code-box">'+esc(m.code)+'</div>';
  const reacts=(m.reactions||[]).map(function(r,i){ return '<button class="react '+(r.mine?'mine':'')+'" onclick="toggleReact(\''+m.id+'\','+i+',event)">'+r.e+' '+r.n+'</button>'; }).join('');
  return '<div class="msg" data-mid="'+m.id+'"><div data-profile onclick="openProfile(\''+m.user+'\')">'+avatarHTML(m.user)+'</div>'
    +'<div style="min-width:0"><div class="who"><b class="'+dnsClass(m.user)+'" style="color:'+(roleColorFor(m.user)||usr.color)+'" data-profile onclick="openProfile(\''+m.user+'\')">'+esc(usr.name)+'</b><time>'+m.time+'</time></div>'
    + body + (reacts?'<div class="reactions">'+reacts+'</div>':'') + '</div>'
    + '<div class="msg-tools"><button title="Add reaction" onclick="addReact(\''+m.id+'\')">😀</button><button title="Reply" onclick="replyToQuote(\''+m.id+'\')">↩</button><button title="Pin" onclick="pinMsg(\''+m.id+'\')">📌</button>'+(m.user==='you'&&m.text?'<button title="Edit" onclick="editMessage(\''+m.id+'\')">✏️</button>':'')+'<button title="Delete message" onclick="deleteMessage(\''+m.id+'\')">🗑️</button></div></div>';
}
function toggleReact(mid,i,ev){ const m=findMsg(mid); if(!m)return; const r=m.reactions[i]; if(r.mine){r.n--;r.mine=false;}else{r.n++;r.mine=true; if(ev&&typeof spawnReactBurst==='function')spawnReactBurst(ev.clientX,ev.clientY-10,r.e); if(typeof checkAchievement==='function')checkAchievement('first-react');} if(r.n<=0)m.reactions.splice(i,1); renderMessages(); }
function addReact(mid){ const m=findMsg(mid); if(!m)return; let r=m.reactions.find(function(x){return x.e==='❤️';}); if(!r)m.reactions.push({e:'❤️',n:1,mine:true}); else if(!r.mine){r.n++;r.mine=true;} renderMessages(); }
function votePoll(mid,i){ const m=findMsg(mid); if(!m||!m.poll)return; if(m.poll.voted!=null)m.poll.opts[m.poll.voted].v--; m.poll.opts[i].v++; m.poll.voted=i; renderMessages(); toast('Vote counted ✓','ok'); if(typeof checkAchievement==='function')checkAchievement('poll-voted'); }
function pinMsg(mid){ const m=findMsg(mid); if(!m)return; state.pinned[mid]=m; toast('Message pinned 📌','ok'); }
function replyTo(name){ const inp=$('#msgInput'); inp.value='@'+name+' '+inp.value; inp.focus(); }
function attachFake(){ pickFile('attach'); }
function insertText(t){ const inp=$('#msgInput'); inp.value+=t; inp.focus(); inp.dispatchEvent(new Event('input')); }
function toggleEmoji(e){ e.stopPropagation(); $('#emojiPop').classList.toggle('hidden'); }
function unpinMsg(mid){ delete state.pinned[mid]; const p=document.getElementById('pinnedPop'); if(p)p.classList.add('hidden'); toast('Message unpinned'); }
function togglePinned(e){
  e.stopPropagation(); const p=$('#pinnedPop'); const pins=Object.values(state.pinned);
  p.innerHTML='<h4>📌 Pinned Messages — '+pins.length+'</h4>'+(pins.length?pins.map(function(m){ const u=userOf(m.user); return '<div class="pin-item"><b style="color:'+(roleColorFor(m.user)||u.color)+'">'+esc(u.name)+'</b> — '+esc((m.text||(m.poll?m.poll.q:'media')).slice(0,90))+' <button title="Unpin" style="float:right;color:var(--muted)" onclick="unpinMsg(\''+m.id+'\')">✕</button></div>'; }).join(''):'<div class="pin-item">Nothing pinned yet. Hover a message and hit 📌.</div>');
  p.classList.toggle('hidden');
}
const clipTimers={};
function toggleClip(btn,progId){
  const bar=document.getElementById(progId); const clipEl=btn.closest('.clip'); const durEl=clipEl?clipEl.querySelector('.dur'):null;
  const playSVG='<svg width="24" height="24" viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5-13-7.5Z" fill="#1e1f22"/></svg>';
  if(clipTimers[progId]){ clearInterval(clipTimers[progId]); delete clipTimers[progId]; btn.innerHTML=playSVG; if(durEl)durEl.textContent='0:47'; return; }
  if(bar)bar.style.width='0%'; btn.innerHTML='<span style="font-size:1.05rem;color:#1e1f22;font-weight:900">❚❚</span>'; let p=0;
  clipTimers[progId]=setInterval(function(){ p+=2; if(bar)bar.style.width=p+'%'; if(durEl)durEl.textContent='0:'+String(Math.floor(p/100*47)).padStart(2,'0');
    if(p>=100){ clearInterval(clipTimers[progId]); delete clipTimers[progId]; btn.innerHTML=playSVG; } },90);
}
function sendMessage(){
  const inp=$('#msgInput'); const v=inp.value.trim(); if(!v)return;
  const slowLeft=slowmodeBlockLeft();
  if(slowLeft>0){ toast('⏳ Slowmode is on — wait '+slowLeft+'s','err'); return; }
  const check=automodCheck(v);
  if(!check.ok&&check.mutedLeft){ toast('🛡️ You are timed out — '+check.mutedLeft+'s left','err'); return; }
  if(v.toLowerCase()==='discord2'){
    if(typeof confettiBurst==='function')confettiBurst(window.innerWidth/2,window.innerHeight/2,90);
    currentList().push({id:'m'+(++idSeq),user:'modbot',time:nowTime(),text:'🎉 You found the secret word! + style points',reactions:[]});
    if(typeof checkAchievement==='function')checkAchievement('secret-word');
    inp.value=''; inp.style.height='auto'; $('#sendBtn').classList.add('hidden'); cancelReply();
    renderMessages(); saveState();
    return;
  }
  if(v.charAt(0)==='!'&&handleCommand(v)){
    inp.value=''; inp.style.height='auto'; $('#sendBtn').classList.add('hidden'); cancelReply();
    renderMessages(); saveState(); playPop();
    return;
  }
  let action='delete';
  if(state.mode==='server'&&SERVERS[state.server]){ ensureServerMgmt(SERVERS[state.server]); action=SERVERS[state.server].automod.action||'delete'; }
  let posted=false;
  function pushMine(){
    const msg={id:'m'+(++idSeq),user:'you',time:nowTime(),text:v,reactions:[]};
    if(state.replyTo)msg.reply={user:state.replyTo.user,text:state.replyTo.text};
    currentList().push(msg); posted=true;
  }
  if(check.ok) pushMine();
  else if(action==='warn'){ pushMine(); handleAutomodViolation(check); }
  else handleAutomodViolation(check);
  if(posted){
    markSentNow();
    if(YOU.prefs){ YOU.prefs.msgCount=(YOU.prefs.msgCount||0)+1; saveCurrentAccount();
      if(YOU.prefs.msgCount===1)checkAchievement('first-message');
      if(YOU.prefs.msgCount===10)checkAchievement('msg-10');
      if(YOU.prefs.msgCount===50)checkAchievement('msg-50');
    }
  }
  if(posted)cancelReply();
  inp.value=''; inp.style.height='auto'; $('#sendBtn').classList.add('hidden');
  renderMessages(); saveState();
  if(posted){ playPop(); botReply(); }
}
function botReply(){
  let pool=['mika','kai','nova','luna','rin'];
  if(state.mode==='server'&&SERVERS[state.server]){ const sc=ensureServerMgmt(SERVERS[state.server]); pool=pool.filter(function(uid){return sc.kicked.indexOf(uid)<0&&sc.banned.indexOf(uid)<0&&!isBlocked(uid)&&!state.mutedUsers[uid];}); if(!pool.length)return; }
  let who;
  if(state.mode==='home'&&state.view==='dm'&&state.dmUser){
    who=state.dmUser;
    if(String(who).indexOf('grp_')===0){ const members=((userOf(who)||{}).members||[]).filter(function(id){return USERS[id]&&!isBlocked(id)&&!state.mutedUsers[id];}); who=members.length?members[Math.floor(Math.random()*members.length)]:who; }
  } else who=pool[Math.floor(Math.random()*pool.length)];
  if(state.mode==='home'&&state.view==='dm'&&!USERS[who]) return; /* real local account — no auto-reply, they reply when signed in as them */
  if(isBlocked(who)||state.mutedUsers[who])return;
  const bar=$('#typingBar'); $('#typingText').textContent=USERS[who].name+' is typing…'; bar.classList.remove('hidden');
  setTimeout(function(){ bar.classList.add('hidden');
    const reply=BOT_REPLIES[Math.floor(Math.random()*BOT_REPLIES.length)];
    currentList().push({id:'m'+(++idSeq),user:who,time:nowTime(),text:reply,reactions:[]}); renderMessages(); saveState(); playPop();
  },1100+Math.random()*700);
}
const msgInputEl=document.getElementById('msgInput');
msgInputEl.addEventListener('input',function(){ $('#sendBtn').classList.toggle('hidden',!msgInputEl.value.trim()); msgInputEl.style.height='auto'; msgInputEl.style.height=Math.min(msgInputEl.scrollHeight,120)+'px'; });
msgInputEl.addEventListener('keydown',function(e){ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); sendMessage(); } });
