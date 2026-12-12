/* ================= TOKENS / CONSOLE API / HELPERS ================= */
function genToken(){
  const bytes=new Uint8Array(18);
  try{ crypto.getRandomValues(bytes); }catch(e){ for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(Math.random()*256); }
  return 'D2.'+Array.from(bytes).map(function(b){return b.toString(16).padStart(2,'0');}).join('');
}
function genIdNum(){ return String(Math.floor(1e17+Math.random()*9e17)); }
function fakeId(uid){ let h=0; const s=String(uid); for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0; return String(100000000000000000+(h%899999999999999999)); }
function userIdOf(uid){
  if(uid==='you')return YOU.idnum||fakeId(YOU.username||'you');
  const a=ACCOUNTS[uid]; if(a)return a.idnum||fakeId(uid);
  return fakeId(uid);
}
function accountByToken(t){
  const tok=String(t||'').trim();
  return Object.values(ACCOUNTS).find(function(a){return a.token&&a.token===tok;})||null;
}
function tokenLogin(t){
  const a=accountByToken(t);
  if(!a){
    if(window.console)console.error('%cDiscord²%cInvalid token.','font-weight:bold;color:#f23f43','color:#dbdee1');
    showAuthError('That token does not match any account on this device. (Demo tokens only — real Discord tokens are NOT accepted.)');
    toast('Invalid token 🚫','err');
    return false;
  }
  loginSuccess(a.username);
  return true;
}
window.Discord2={
  login:function(t){ return tokenLogin(t); },
  logout:function(){ logout(); },
  whoami:function(){ const a=ACCOUNTS[YOU.username]; return a?{username:YOU.username,name:YOU.name,email:YOU.email,id:a.idnum,token:a.token}:null; },
  help:function(){ console.log('%cDiscord² console API','font-weight:bold;font-size:14px','\nDiscord2.login("D2.TOKEN")  sign in with a session token\nDiscord2.whoami()          current account + token\nDiscord2.logout()          log out\nTokens: Settings > Password & Security. Demo tokens only — never paste a real Discord token.'); }
};
window.loginWithToken=function(t){ return tokenLogin(t); };
function copyText(txt,label){
  function done(){ toast((label||'Copied')+' ✓','ok'); }
  function fallback(){
    const ta=document.createElement('textarea'); ta.value=txt; document.body.appendChild(ta); ta.select();
    try{ document.execCommand('copy'); done(); }catch(e){ toast('Copy failed — select it manually','err'); }
    ta.remove();
  }
  if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(txt).then(done).catch(fallback); }
  else fallback();
}
let _actx=null;
function playPop(){
  if(!(YOU.prefs&&YOU.prefs.soundFx))return;
  try{
    _actx=_actx||new (window.AudioContext||window.webkitAudioContext)();
    const o=_actx.createOscillator(), g=_actx.createGain();
    o.type='sine'; o.frequency.value=660;
    g.gain.setValueAtTime(.07,_actx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,_actx.currentTime+.18);
    o.connect(g); g.connect(_actx.destination);
    o.start(); o.stop(_actx.currentTime+.2);
  }catch(e){}
}
function isBlocked(uid){
  const a=ACCOUNTS[YOU.username];
  return !!(a&&Array.isArray(a.blocked)&&a.blocked.indexOf(uid)>-1);
}
function toggleBlock(uid){
  const a=ACCOUNTS[YOU.username]; if(!a)return;
  if(!Array.isArray(a.blocked))a.blocked=[];
  const u=userOf(uid); const i=a.blocked.indexOf(uid);
  if(i>-1){ a.blocked.splice(i,1); toast('Unblocked '+(u?u.name:uid)+ ' ✓','ok'); }
  else { a.blocked.push(uid); if(state.mode==='server')auditLog('blocked '+(u?u.name:uid)); toast('Blocked '+(u?u.name:uid)+' 🚫','err'); }
  saveAccounts(); closeProfile(); renderAll();
}
function revealMsg(mid){ state.revealed[mid]=true; renderMessages(); }
function removeFriend(uid){
  const prefs=YOU.prefs||defaultPrefs(); YOU.prefs=prefs;
  if(!Array.isArray(prefs.hiddenFriends))prefs.hiddenFriends=[];
  if(prefs.hiddenFriends.indexOf(uid)<0)prefs.hiddenFriends.push(uid);
  saveCurrentAccount(); const u=userOf(uid);
  toast('Removed '+(u?u.name:uid)+' from friends','err'); renderAll();
}
function addFriendById(uid){
  const prefs=YOU.prefs||defaultPrefs(); YOU.prefs=prefs;
  if(Array.isArray(prefs.hiddenFriends))prefs.hiddenFriends=prefs.hiddenFriends.filter(function(x){return x!==uid;});
  saveCurrentAccount(); const u=userOf(uid);
  toast('Friends with '+(u?u.name:uid)+' ✓','ok'); renderAll();
}
function findUserIdByName(name){
  const q=String(name||'').trim().toLowerCase(); if(!q)return null;
  if(USERS[q])return q;
  const bot=Object.keys(USERS).find(function(k){return USERS[k].name.toLowerCase()===q;}); if(bot)return bot;
  if(ACCOUNTS[q])return q;
  const acct=Object.keys(ACCOUNTS).find(function(k){return (ACCOUNTS[k].displayName||'').toLowerCase()===q;}); return acct||null;
}
function exportMyData(){
  const a=ACCOUNTS[YOU.username]||{};
  const data={exportedAt:new Date().toISOString(),account:{username:YOU.username,name:YOU.name,email:YOU.email,provider:a.provider,created:a.created,idnum:a.idnum,profile:YOU.profile,prefs:YOU.prefs,customStatus:YOU.customStatus||''},servers:Object.keys(SERVERS),messages:MESSAGES,dms:DMS};
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob); const link=document.createElement('a');
  link.href=url; link.download='discord2-my-data.json'; document.body.appendChild(link); link.click(); link.remove();
  setTimeout(function(){URL.revokeObjectURL(url);},2000);
  toast('Data exported ⬇️','ok');
}
function toggleTokenVis(btn){
  const f=document.getElementById('tokField'); if(!f)return;
  const show=f.type==='password'; f.type=show?'text':'password'; btn.textContent=show?'🙈 Hide':'👁️ Show';
}
function copyToken(){ copyText(YOU.token||(ACCOUNTS[YOU.username]||{}).token||'','Session token'); }
function regenToken(btn){
  if(btn&&!armButton(btn,'Click again: old token dies'))return;
  const a=ACCOUNTS[YOU.username]; if(!a)return;
  a.token=genToken(); YOU.token=a.token; saveAccounts(); rerenderSettings();
  console.log('New Discord² token:',a.token);
  toast('New token generated 🔑 — old one no longer works','ok');
}
function updateTitle(){
  let total=0;
  Object.values(SERVERS).forEach(function(s){ (s.cats||[]).forEach(function(c){ (c.items||[]).forEach(function(ch){ if(ch.unread)total+=ch.unread; }); }); });
  const suffix=state.mode==='home'?'Friends':('#'+state.channel);
  document.title=(total?'('+total+') ':'')+'Discord² | '+suffix;
}
function updateHash(){
  try{ if(state.mode==='server')history.replaceState(null,'','#'+state.server+'/'+state.channel); }catch(e){}
}
function applyHashRoute(){
  const h=(location.hash||'').slice(1);
  if(h.indexOf('invite/')===0){ joinInviteCode(h.slice(7)); return; }
  if(!h)return;
  const parts=h.split('/'); const sid=parts[0], ch=parts[1];
  if(SERVERS[sid]){ selectServer(sid); if(ch){ const f=findChannel(ch); if(f&&!f.ch.voice)selectChannel(ch); } }
}
function genInviteCode(){
  const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s='';
  for(let i=0;i<6;i++)s+=chars[Math.floor(Math.random()*chars.length)];
  return s;
}
function joinInviteCode(code){
  const c=String(code||'').trim().toUpperCase();
  for(const sid of Object.keys(SERVERS)){
    const s=ensureServerMgmt(SERVERS[sid]);
    const inv=(s.invites||[]).find(function(i){return i.code===c;});
    if(inv){
      if(inv.max&&inv.uses>=inv.max){ toast('That invite has expired 🚫','err'); return true; }
      inv.uses++; selectServer(sid); saveState();
      toast('Joined '+s.name+' via invite 🎉','ok');
      return true;
    }
  }
  toast('Invite not found or expired.','err');
  return true;
}
function openInviteModal(serverId,channelId){
  INV_SERVER=serverId||state.server;
  const s=ensureServerMgmt(SERVERS[INV_SERVER]); if(!s)return;
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal small">'
    +'<div class="modal-head"><h3>✉️ Invite to '+esc(s.name)+'</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="set-body">'
    +'<p style="color:var(--muted);font-size:.9rem;line-height:1.55">Generate an invite link for this server'+(channelId?' channel':'')+'. Anyone with the link on this site can join instantly.</p>'
    +'<div><label>Max uses</label><select id="invMax"><option value="0">No limit</option><option value="1">1 use</option><option value="5">5 uses</option><option value="25">25 uses</option></select></div>'
    +'<div><label>Expiry (demo label)</label><select id="invExp"><option>Never</option><option>1 day</option><option>7 days</option></select></div>'
    +'<button class="btn btn-primary" style="justify-content:center" onclick="generateInvite()">Generate Link</button>'
    +'<div id="invOut"></div>'
    +'</div></div></div>';
}
let INV_SERVER=null;
function generateInvite(){
  const s=ensureServerMgmt(SERVERS[INV_SERVER]); if(!s)return;
  const maxEl=document.getElementById('invMax'); const max=maxEl?parseInt(maxEl.value,10)||0:0;
  const code=genInviteCode();
  s.invites.push({code:code,uses:0,max:max,by:YOU.username,created:Date.now()});
  saveState();
  const link=encodeURI(location.href.split('#')[0]+'#invite/'+code);
  const out=document.getElementById('invOut');
  if(out)out.innerHTML='<label style="font-size:.72rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted2);display:block;margin:14px 0 8px">Your invite link</label><div class="token-code">'+esc(link)+'</div><button class="btn btn-primary" style="width:100%;justify-content:center;margin-top:12px" onclick="copyText(\''+link+'\',\'Invite link\')">Copy Link</button>';
  toast('Invite generated ✉️','ok');
}
function boostServer(){
  if(state.mode!=='server')return;
  const s=ensureServerMgmt(SERVERS[state.server]);
  const prevLvl=(s.boosts||0)>=14?3:(s.boosts||0)>=7?2:(s.boosts||0)>=2?1:0;
  s.boosts=(s.boosts||0)+1;
  const lvl=s.boosts>=14?3:s.boosts>=7?2:s.boosts>=2?1:0;
  if(lvl>prevLvl){ if(typeof confettiBurst==='function')confettiBurst(window.innerWidth/2,window.innerHeight/3,70); if(typeof checkAchievement==='function')checkAchievement('boost'); }
  auditLog('boosted the server (x'+s.boosts+', level '+lvl+')');
  saveState();
  if(document.getElementById('srvSetContent')&&SRVSET_TAB==='overview')renderServerSettings();
  toast('🚀 Boosted! '+s.boosts+' boosts · Level '+lvl,'ok');
}
function markChannelRead(sid,chId){
  const s=SERVERS[sid]; if(!s)return;
  s.cats.forEach(function(c){ c.items.forEach(function(ch){ if(ch.id===chId)ch.unread=0; }); });
  saveState(); renderAll(); toast('Marked as read ✓');
}
function markServerRead(sid){
  const s=SERVERS[sid]; if(!s)return;
  s.cats.forEach(function(c){ c.items.forEach(function(ch){ ch.unread=0; }); });
  s.unread=0; saveState(); renderAll(); toast('Server marked as read ✓','ok');
}
function toggleChannelFlag(chId,key,label){
  const f=findChannel(chId); if(!f)return;
  f.ch[key]=!f.ch[key]; saveState(); renderAll();
  toast(label+': '+f.ch.name+' '+(f.ch[key]?'✓':'off'));
}
function toggleChannelFav(chId){ toggleChannelFlag(chId,'fav','Favourite'); }
function toggleChannelPin(chId){ toggleChannelFlag(chId,'pinned','Pinned'); }
function toggleChannelMute(chId){ toggleChannelFlag(chId,'muted','Muted'); }
function setChannelSlowmode(chId,v){
  const f=findChannel(chId); if(!f)return;
  f.ch.slowmode=v; auditLog('set slowmode on '+f.ch.name+' to '+(v?v+'s':'off'));
  saveState(); renderAll(); toast('Slowmode: '+(v?v+'s':'off')+' ✓','ok');
}
function moveChannelTo(chId,catIdx){
  const f=findChannel(chId); if(!f)return;
  const s=SERVERS[state.server];
  const target=s.cats[catIdx]; if(!target)return;
  f.cat.items=f.cat.items.filter(function(x){return x.id!==chId;});
  target.items.push(f.ch);
  auditLog('moved channel '+f.ch.name+' to '+target.label);
  saveState(); renderAll(); toast('Moved to '+target.label+' ✓','ok');
}
function duplicateChannel(chId){
  const f=findChannel(chId); if(!f)return;
  const s=SERVERS[state.server];
  const copy=JSON.parse(JSON.stringify(f.ch));
  const allIds=s.cats.flatMap(function(c){return c.items;}).map(function(x){return x.id;});
  let base=copy.id, n=2;
  while(allIds.indexOf(copy.id)>-1){ copy.id=base+'-'+(n++); }
  if(Array.isArray(copy.users))copy.users=[];
  copy.unread=0;
  const idx=f.cat.items.indexOf(f.ch);
  f.cat.items.splice(idx+1,0,copy);
  if(!copy.voice)MESSAGES[state.server+':'+copy.id]=[{id:'m'+(++idSeq),user:'modbot',time:nowTime(),text:'📌 Duplicated from #'+f.ch.name,reactions:[]}];
  auditLog('duplicated channel '+f.ch.name);
  saveState(); renderAll(); toast('Channel duplicated ⧉','ok');
}
function createThreadFromMessage(mid){
  const m=findMsg(mid); if(!m||!m.text)return;
  const f=findChannel(state.channel); if(!f||f.ch.voice)return;
  const s=SERVERS[state.server];
  const tid='thread-'+(++idSeq);
  const name='🧵 '+m.text.slice(0,20);
  f.cat.items.push({id:tid,name:name,topic:'Thread from '+YOU.name});
  MESSAGES[state.server+':'+tid]=[{id:'m'+(++idSeq),user:m.user,time:m.time,text:m.text,reactions:[],reply:m.reply||null}];
  auditLog('created a thread: '+name);
  saveState(); renderAll(); selectChannel(tid);
  toast('Thread created 🧵','ok');
}
function openChannelNotif(chId){
  NOTIF_CH=chId;
  const f=findChannel(chId); const cur=f?(f.ch.notifMode||'all'):'all';
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal small">'
    +'<div class="modal-head"><h3>🔔 Notification Settings</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="set-body"><label>Notify me for this channel</label><select id="notifModeSel">'
    +[['all','All messages'],['mentions','Only @mentions'],['nothing','Nothing']].map(function(o){return '<option value="'+o[0]+'" '+(cur===o[0]?'selected':'')+'>'+o[1]+'</option>';}).join('')
    +'</select><button class="btn btn-primary" style="justify-content:center" onclick="saveChannelNotif()">Save</button></div></div></div>';
}
let NOTIF_CH=null;
function saveChannelNotif(){
  const f=findChannel(NOTIF_CH); const sel=document.getElementById('notifModeSel');
  if(f&&sel){ f.ch.notifMode=sel.value; saveState(); }
  closeModal(); toast('Notification settings saved 🔔','ok');
}
function openCreateCategory(){
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal small">'
    +'<div class="modal-head"><h3>Create Category</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="set-body"><label>Category name</label><input type="text" id="newCatName" maxlength="40" placeholder="e.g. Announcements">'
    +'<button class="btn btn-primary" style="justify-content:center" onclick="createCategoryFromModal()">Create Category</button></div></div></div>';
  setTimeout(function(){const i=document.getElementById('newCatName'); if(i)i.focus();},50);
}
function createCategoryFromModal(){
  const el=document.getElementById('newCatName'); const name=el?el.value.trim():'';
  if(!name){ toast('Name the category first.','err'); return; }
  const s=SERVERS[state.server]; s.cats.push({label:name,items:[]});
  auditLog('created category '+name);
  closeModal(); renderAll(); toast('Category "'+name+'" created ✓','ok');
}
function removeServerBanner(){
  const s=SERVERS[state.server]; if(!s)return;
  s.bannerImage=null; saveState(); renderAll();
  if(document.getElementById('srvSetContent'))renderServerSettings();
  toast('Server banner removed');
}
/* ---- reply quoting ---- */
function replyToQuote(mid){
  const m=findMsg(mid); if(!m)return;
  const u=userOf(m.user);
  state.replyTo={id:mid,userId:m.user,user:u?u.name:m.user,text:m.text||'(media)'};
  renderReplyBar();
  document.getElementById('msgInput').focus();
}
function renderReplyBar(){
  const bar=document.getElementById('replyBar'); if(!bar)return;
  if(!state.replyTo){ bar.classList.add('hidden'); bar.innerHTML=''; return; }
  bar.classList.remove('hidden');
  bar.innerHTML='↩ Replying to <b>'+esc(state.replyTo.user)+'</b><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:420px">'+esc(state.replyTo.text.slice(0,80))+'</span><button onclick="cancelReply()" title="Cancel reply">✕</button>';
}
function cancelReply(){ state.replyTo=null; renderReplyBar(); }
function addReactEmoji(mid,e){
  const m=findMsg(mid); if(!m)return;
  let r=m.reactions.find(function(x){return x.e===e;});
  if(!r){ m.reactions.push({e:e,n:1,mine:true}); }
  else if(!r.mine){ r.n++; r.mine=true; }
  renderMessages(); saveState();
}
function openLightbox(src){
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div style="max-width:min(900px,94vw);text-align:center;animation:popIn .2s ease both">'
    +'<img src="'+src+'" alt="attachment" style="max-width:100%;max-height:78vh;border-radius:14px;box-shadow:0 30px 80px rgba(0,0,0,.7)">'
    +'<div style="margin-top:14px;display:flex;gap:10px;justify-content:center"><a class="btn btn-primary btn-sm" href="'+src+'" download="discord2-image.png">⬇ Download</a><button class="btn btn-ghost btn-sm" onclick="closeModal()">Close</button></div>'
    +'</div></div>';
}
const STICKERS=['🚀','🔥','👑','🎉','💀','🐸','🌻','⚡','🎮','💎','🏆','😈','✨','🍿','🎬','👻'];
function openStickerModal(){
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal small">'
    +'<div class="modal-head"><h3>🖼️ Stickers</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="set-body"><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">'
    +STICKERS.map(function(e){return '<button class="sticker-btn" onclick="sendSticker(\''+e+'\')">'+e+'</button>';}).join('')
    +'</div></div></div></div>';
}
function sendSticker(e){
  if(state.mode==='server'){
    const sl=slowmodeBlockLeft();
    if(sl>0){ closeModal(); toast('⏳ Slowmode — wait '+sl+'s','err'); return; }
    const s=ensureServerMgmt(SERVERS[state.server]); const left=mutedRemainingSec(s);
    if(left>0){ closeModal(); toast('🛡️ You are timed out — '+left+'s left','err'); return; }
  }
  closeModal();
  currentList().push({id:'m'+(++idSeq),user:'you',time:nowTime(),text:'',sticker:e,reactions:[]});
  markSentNow(); renderMessages(); saveState(); botReply();
}
function openPollModal(){
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal small">'
    +'<div class="modal-head"><h3>📊 Create Poll</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="set-body">'
    +'<div><label>Question</label><input type="text" id="pollQ" maxlength="120" placeholder="What should we do on Friday?"></div>'
    +'<div id="pollOpts"><label style="font-size:.72rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted2);display:block;margin-bottom:8px">Options</label>'
    +'<input type="text" class="pollopt-input" maxlength="60" placeholder="Option 1" style="margin-bottom:8px;width:100%;background:var(--rail);border:1px solid rgba(255,255,255,.09);border-radius:9px;padding:11px 13px;outline:none;color:var(--bright)">'
    +'<input type="text" class="pollopt-input" maxlength="60" placeholder="Option 2" style="margin-bottom:8px;width:100%;background:var(--rail);border:1px solid rgba(255,255,255,.09);border-radius:9px;padding:11px 13px;outline:none;color:var(--bright)"></div>'
    +'<button class="up-btn" id="pollAddBtn" onclick="addPollOption(this)">＋ Add option</button>'
    +'<button class="btn btn-primary" style="justify-content:center" onclick="createPollFromModal()">Post Poll</button>'
    +'</div></div></div>';
  setTimeout(function(){const i=document.getElementById('pollQ'); if(i)i.focus();},50);
}
function addPollOption(btn){
  const wrap=document.getElementById('pollOpts'); if(!wrap)return;
  const count=wrap.querySelectorAll('.pollopt-input').length;
  if(count>=4){ btn.classList.add('hidden'); return; }
  const inp=document.createElement('input');
  inp.type='text'; inp.className='pollopt-input'; inp.maxLength=60; inp.placeholder='Option '+(count+1);
  inp.style.cssText='margin-bottom:8px;width:100%;background:var(--rail);border:1px solid rgba(255,255,255,.09);border-radius:9px;padding:11px 13px;outline:none;color:var(--bright)';
  wrap.appendChild(inp);
  if(count+1>=4)btn.classList.add('hidden');
}
function createPollFromModal(){
  const qEl=document.getElementById('pollQ'); const q=qEl?qEl.value.trim():'';
  const opts=Array.from(document.querySelectorAll('.pollopt-input')).map(function(i){return i.value.trim();}).filter(Boolean);
  if(!q||opts.length<2){ toast('Ask a question and add at least 2 options.','err'); return; }
  currentList().push({id:'m'+(++idSeq),user:'you',time:nowTime(),text:'',poll:{q:q,opts:opts.map(function(t){return {t:t,v:0};}),voted:null},reactions:[]});
  closeModal(); markSentNow(); renderMessages(); saveState(); botReply();
  toast('Poll posted 📊','ok');
  if(typeof checkAchievement==='function')checkAchievement('poll-made');
}
let FWD_ID=null;
function openForwardModal(mid){
  FWD_ID=mid;
  const dms=Object.keys(DMS).map(function(uid){ const u=userOf(uid); if(!u)return '';
    return '<button class="search-result" onclick="forwardTo(\'dm\',\''+uid+'\')">'+avatarHTML(uid)+'<span><b style="color:'+u.color+'">'+esc(u.name)+'</b><small>Direct Message</small></span></button>'; }).join('');
  let chans='';
  Object.entries(SERVERS).forEach(function(pair){ const sid=pair[0],s=pair[1];
    ensureServerMgmt(s);
    s.cats.forEach(function(c){ c.items.forEach(function(ch){ if(!ch.voice)chans+='<button class="search-result" onclick="forwardTo(\'chan\',\''+sid+':'+ch.id+'\')"><span style="font-size:1.2rem">#</span><span><b>'+esc(s.name)+' / #'+esc(ch.name)+'</b><small>Text channel</small></span></button>'; }); });
  });
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal small">'
    +'<div class="modal-head"><h3>↪ Forward Message</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="set-body" style="max-height:60vh;overflow-y:auto"><label>Direct messages</label>'+(dms||'<p style="color:var(--muted)">No DMs yet</p>')
    +'<label style="margin-top:14px">Channels</label>'+chans+'</div></div></div>';
}
function forwardTo(kind,key){
  const src=findMsg(FWD_ID); if(!src){ closeModal(); return; }
  let list=null;
  if(kind==='dm'){ if(!DMS[key])DMS[key]=[]; list=DMS[key]; }
  else { if(!MESSAGES[key])MESSAGES[key]=[]; list=MESSAGES[key]; }
  const copy={id:'m'+(++idSeq),user:'you',time:nowTime(),reactions:[]};
  if(src.text)copy.text=src.text;
  if(src.img)copy.img=src.img;
  if(src.sticker)copy.sticker=src.sticker;
  if(src.embed)copy.embed=JSON.parse(JSON.stringify(src.embed));
  if(src.poll){ copy.poll=JSON.parse(JSON.stringify(src.poll)); copy.poll.voted=null; }
  list.push(copy);
  closeModal(); saveState();
  toast('Message forwarded ↪','ok');
}
function handleCommand(v){
  const parts=v.trim().split(/\s+/); const cmd=parts[0].toLowerCase();
  function reply(text){ currentList().push({id:'m'+(++idSeq),user:'modbot',time:nowTime(),text:text,reactions:[]}); }
  if(cmd==='!help'){ reply('🤖 Commands:\n!help — this list\n!8ball <question> — magic 8-ball\n!roll [dN] / !roll 2d6 — dice\n!coinflip — heads or tails\n!remind <minutes> <text> — reminder\n!clear — clear this chat (mod)'); return true; }
  if(cmd==='!8ball'){
    const ans=['Yes, definitely.','Nope.','Maybe — ask again later.','Signs point to yes.','Absolutely not.','The void says yes.','Unlikely.','It is certain.','Don’t count on it.','Ask Mika.'];
    reply('🎱 '+(parts.slice(1).join(' ')||'your question')+'\n→ '+ans[Math.floor(Math.random()*ans.length)]); return true;
  }
  if(cmd==='!roll'){
    const expr=parts[1]||'d100'; const m=expr.match(/^(\d*)d(\d+)$/i);
    if(m){ const n=Math.min(10,parseInt(m[1]||'1',10)||1), sides=parseInt(m[2],10)||100; const rolls=[]; let tot=0;
      for(let i=0;i<n;i++){ const r=1+Math.floor(Math.random()*sides); rolls.push(r); tot+=r; }
      reply('🎲 '+expr+': '+rolls.join(' + ')+(n>1?' = '+tot:''));
    } else reply('🎲 Usage: !roll d20 or !roll 2d6');
    return true;
  }
  if(cmd==='!coinflip'){ reply('🪙 '+(Math.random()<.5?'Heads!':'Tails!')); return true; }
  if(cmd==='!remind'){
    const mins=Math.min(120,Math.max(1,parseInt(parts[1],10)||1));
    const text=parts.slice(2).join(' ')||'do the thing';
    const destKey=state.mode==='home'?'dm:'+state.dmUser:state.server+':'+state.channel;
    reply('⏰ Reminder set for '+mins+'m: '+text);
    setTimeout(function(){
      const list=destKey.indexOf('dm:')===0?(DMS[destKey.slice(3)]||[]):(MESSAGES[destKey]||[]);
      list.push({id:'m'+(++idSeq),user:'modbot',time:nowTime(),text:'⏰ Reminder: '+text,reactions:[]});
      const viewing=(state.mode==='home'&&state.view==='dm'&&destKey==='dm:'+state.dmUser)||(state.mode==='server'&&destKey===state.server+':'+state.channel);
      if(viewing)renderMessages();
      saveState(); playPop();
    },mins*60000);
    return true;
  }
  if(cmd==='!clear'){
    const list=currentList(); const n=list.length; list.length=0;
    reply('🧹 Chat cleared by '+YOU.name+' ('+n+' messages removed).');
    if(state.mode==='server')auditLog('cleared chat with !clear ('+n+' messages)');
    return true;
  }
  return false;
}
const SHOP_ITEMS=[
  {kind:'deco',id:'galaxy',name:'Galaxy Ring',price:300,desc:'Purple-blue cosmic glow ring',preview:'🌌',cls:'deco-galaxy'},
  {kind:'deco',id:'fire',name:'Fire Ring',price:250,desc:'Flickering flame ring',preview:'🔥',cls:'deco-fire'},
  {kind:'fx',id:'prism',name:'Prism Frame',price:400,desc:'Fast rainbow frame glow',preview:'🌈',cls:'pfx-prism'},
  {kind:'fx',id:'comet',name:'Comet Banner',price:350,desc:'Shooting comet across your banner',preview:'☄️',cls:'pfx-comet'},
];
function openShop(){
  const prefs=YOU.prefs||defaultPrefs(); YOU.prefs=prefs;
  const owned=prefs.ownedCosmetics||[];
  const items=SHOP_ITEMS.map(function(it,i){
    const key=it.kind+':'+it.id; const has=owned.indexOf(key)>-1;
    const preview=it.kind==='deco'
      ?'<span class="av '+it.cls+'" style="width:52px;height:52px;background:linear-gradient(135deg,#5865f2,#00a8fc)">'+esc(YOU.ini)+'</span>'
      :'<div class="'+it.cls+'" style="width:100%;height:100%;background:linear-gradient(135deg,#232428,#2e2f5e);display:grid;place-items:center;font-size:1.5rem">'+it.preview+'</div>';
    return '<div class="shop-item"><div class="prev" style="background:rgba(255,255,255,.03)">'+preview+'</div><h4>'+it.name+'</h4><p>'+it.desc+'</p>'
      +(has?'<button class="btn btn-ghost btn-sm" disabled style="opacity:.6">Owned ✓</button>':'<button class="btn btn-primary btn-sm" onclick="buyCosmetic(\''+it.kind+'\',\''+it.id+'\','+it.price+')">🪙 '+it.price+' Orbs</button>')
      +'</div>';
  }).join('');
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal">'
    +'<div class="modal-head"><h3>🛒 Shop</h3><span style="display:flex;align-items:center;gap:10px"><b style="color:#fbbf24">🪙 '+(prefs.orbs||0)+' Orbs</b><button class="icon-btn" onclick="closeModal()">✕</button></span></div>'
    +'<div class="set-content" style="padding:22px 26px"><p class="set-sub" style="margin-bottom:18px">Cosmetics flip straight onto your profile. Earn Orbs from Quests.</p><div class="shop-grid">'+items+'</div></div>'
    +'</div></div>';
}
function buyCosmetic(kind,id,price){
  const prefs=YOU.prefs||defaultPrefs(); YOU.prefs=prefs;
  const key=kind+':'+id;
  if(!Array.isArray(prefs.ownedCosmetics))prefs.ownedCosmetics=[];
  if(prefs.ownedCosmetics.indexOf(key)>-1){ toast('Already owned ✓'); return; }
  if((prefs.orbs||0)<price){ toast('Not enough Orbs — claim the Quest in Quests 🎯','err'); return; }
  prefs.orbs-=price; prefs.ownedCosmetics.push(key);
  saveCurrentAccount(); openShop();
  toast('Unlocked! Equip it in Profiles 🎉','ok');
  if(typeof confettiBurst==='function')confettiBurst(window.innerWidth/2,window.innerHeight/3,50);
  if(typeof checkAchievement==='function')checkAchievement('shopper');
}
function openQuests(){
  const prefs=YOU.prefs||defaultPrefs(); YOU.prefs=prefs;
  const claimed=!!prefs.questClaimed;
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal small">'
    +'<div class="modal-head"><h3>🎯 Quests</h3><b style="color:#fbbf24">🪙 '+(prefs.orbs||0)+' Orbs</b></div>'
    +'<div class="set-body">'
    +'<div style="background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09);border-radius:14px;padding:18px"><b style="color:var(--bright)">✨ Daily explorer</b><p style="color:var(--muted);font-size:.88rem;margin-top:5px;line-height:1.55">Play Discord² for 15 minutes with the client open and win 700 Orbs. (Demo: claim instantly.)</p>'
    +'<div class="quest-bar"><i style="width:'+(claimed?100:35)+'%"></i></div>'
    +(claimed?'<button class="btn btn-ghost" style="width:100%;justify-content:center" disabled>Claimed ✓ +500 Orbs</button>':'<button class="btn btn-primary" style="width:100%;justify-content:center" onclick="claimQuest()">Claim 500 Orbs</button>')
    +'</div><button class="up-btn" onclick="closeModal()">Close</button></div></div></div>';
}
function claimQuest(){
  const prefs=YOU.prefs||defaultPrefs(); YOU.prefs=prefs;
  if(prefs.questClaimed){ toast('Already claimed today.'); return; }
  prefs.questClaimed=true; prefs.orbs=(prefs.orbs||0)+500;
  saveCurrentAccount(); openQuests(); playPop();
  toast('+500 Orbs claimed 🪙','ok');
  if(typeof confettiBurst==='function')confettiBurst(window.innerWidth/2,window.innerHeight/3,60);
  if(typeof checkAchievement==='function')checkAchievement('quest-claimed');
}
function openNitroModal(){
  const isNitro=YOU.prefs&&YOU.prefs.plan==='nitro';
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal">'
    +'<div class="modal-head"><h3>💎 Nitro²</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="set-content" style="padding:24px 26px"><p class="set-sub">Demo Nitro — no real payments. Current plan: <b style="color:var(--bright)">'+(isNitro?'Nitro² active 💎':'Free')+'</b></p>'
    +'<div class="shop-grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">'
    +'<div class="shop-item"><div class="prev" style="background:linear-gradient(135deg,#5865f2,#9b5cff);color:#fff;font-weight:900;font-size:1.2rem">Nitro²</div><h4>Nitro²</h4><p>Profile flair badge, boosts and bragging rights (demo).</p>'+(isNitro?'<button class="btn btn-ghost btn-sm" disabled>Active ✓</button>':'<button class="btn btn-primary btn-sm" onclick="setPlan(\'nitro\');closeModal()">Upgrade (demo)</button>')+'</div>'
    +'<div class="shop-item"><div class="prev" style="background:linear-gradient(135deg,#ec4899,#f59e0b);color:#fff;font-weight:900;font-size:1.2rem">Gift</div><h4>Gift Nitro²</h4><p>Send a demo Nitro² gift to your inventory.</p><button class="btn btn-primary btn-sm" onclick="claimGift();closeModal()">Gift (demo)</button></div>'
    +'</div></div></div></div>';
}
const DISCOVERABLE=[
  {name:'Pixel Tavern',emoji:'🎮',grad:'linear-gradient(135deg,#7c3aed,#2563eb)',desc:'Cozy gaming tavern. Game nights every Friday.',members:'12.4k members'},
  {name:'Moonbase Devs',emoji:'🌙',grad:'linear-gradient(135deg,#0ea5e9,#6366f1)',desc:'Indie devs shipping tiny games that mostly work.',members:'3.1k members'},
  {name:'Creator Hub',emoji:'🎬',grad:'linear-gradient(135deg,#ec4899,#f59e0b)',desc:'Clips, edits and creator collabs.',members:'48k members'},
  {name:'Anime Corner',emoji:'🌸',grad:'linear-gradient(135deg,#f472b6,#a855f7)',desc:'Watch parties and manga nights.',members:'7.7k members'},
];
function openDiscover(){
  const cards=DISCOVERABLE.map(function(d,i){
    return '<div class="shop-item"><div class="prev" style="background:'+d.grad+';font-size:2rem">'+d.emoji+'</div><h4>'+esc(d.name)+'</h4><p>'+esc(d.desc)+'<br><b style="color:var(--muted2)">'+d.members+'</b></p><button class="btn btn-primary btn-sm" onclick="joinDiscover('+i+')">Join Server</button></div>';
  }).join('');
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal">'
    +'<div class="modal-head"><h3>🧭 Discover Servers</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="set-content" style="padding:22px 26px"><p class="set-sub" style="margin-bottom:18px">Public communities you can jump into right now (demo catalog).</p><div class="shop-grid">'+cards+'</div></div>'
    +'</div></div>';
}
function joinDiscover(i){
  const d=DISCOVERABLE[i]; if(!d)return;
  const id='s'+Date.now().toString(36);
  SERVERS[id]={name:d.name,icon:d.emoji,emoji:d.emoji,iconImage:null,grad:d.grad,description:d.desc,owner:YOU.username||'you',custom:true,unread:0,
    cats:[{label:'Text Channels',items:[{id:'general',name:'general',topic:d.desc},{id:'announcements',name:'announcements',topic:'news'}]},{label:'Voice Channels',items:[{id:'lounge',name:'Lounge',voice:true,users:[]}]}]};
  MESSAGES[id+':general']=[{id:'m'+(++idSeq),user:'modbot',time:nowTime(),text:'🎉 Welcome to '+d.name+'! You joined via Discover.',reactions:[]}];
  MESSAGES[id+':announcements']=[{id:'m'+(++idSeq),user:'modbot',time:nowTime(),text:'📢 Be kind, have fun, no spam (AutoMod is watching).',reactions:[]}];
  closeModal(); selectServer(id); auditLog('joined via Discover');
  toast('Joined '+d.name+' 🎉','ok');
}
function openSearchModal(){
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal" style="width:min(640px,94vw)">'
    +'<div class="modal-head" style="gap:12px"><span style="font-size:1.2rem">🔎</span><input id="gSearch" type="text" placeholder="Search messages, channels, people, servers…" style="flex:1;background:transparent;border:none;outline:none;font-size:1.05rem;color:var(--bright)" oninput="renderSearchResults(this.value)"><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="set-content" id="searchResults" style="padding:14px 18px;max-height:56vh"></div>'
    +'</div></div>';
  renderSearchResults('');
  setTimeout(function(){const i=document.getElementById('gSearch'); if(i)i.focus();},50);
}
function jumpToChannel(sid,chid){ closeModal(); selectServer(sid); selectChannel(chid); }
function jumpToMessage(sid,chid,mid){
  closeModal(); selectServer(sid); selectChannel(chid);
  setTimeout(function(){ const el=document.querySelector('[data-mid="'+mid+'"]'); if(el){ el.scrollIntoView({block:'center'}); el.classList.add('flash'); } },80);
}
function renderSearchResults(q){
  const box=document.getElementById('searchResults'); if(!box)return;
  q=String(q||'').trim().toLowerCase();
  let html='';
  if(!q){
    html='<p style="color:var(--muted2);font-size:.85rem;padding:6px 4px 12px">Type to search everything. Jump straight to a channel, person or message.</p>';
    Object.entries(SERVERS).slice(0,4).forEach(function(pair){ const s=pair[1];
      html+='<button class="search-result" onclick="selectServer(\''+pair[0]+'\');closeModal()"><span style="font-size:1.2rem">'+esc(s.icon||s.name[0])+'</span><span><b>'+esc(s.name)+'</b><small>Server</small></span></button>';
    });
    box.innerHTML=html; return;
  }
  let count=0;
  Object.entries(SERVERS).forEach(function(pair){ const sid=pair[0],s=pair[1];
    if(s.name.toLowerCase().indexOf(q)>-1&&count<5){ count++; html+='<button class="search-result" onclick="selectServer(\''+sid+'\');closeModal()"><span style="font-size:1.2rem">'+esc(s.icon||s.name[0])+'</span><span><b>'+esc(s.name)+'</b><small>Server</small></span></button>'; }
    ensureServerMgmt(s);
    s.cats.forEach(function(c){ c.items.forEach(function(ch){ if(!ch.voice&&ch.name.toLowerCase().indexOf(q)>-1&&count<14){ count++; html+='<button class="search-result" onclick="jumpToChannel(\''+sid+'\',\''+ch.id+'\')"><span style="font-size:1.2rem">#</span><span><b>#'+esc(ch.name)+'</b><small>'+esc(s.name)+'</small></span></button>'; } }); });
  });
  const userIds=Object.keys(USERS).filter(function(k){return k!=='modbot';}).concat(accountUsernames());
  userIds.forEach(function(uid){ const u=userOf(uid); if(u&&u.name.toLowerCase().indexOf(q)>-1&&count<18){ count++; html+='<button class="search-result" onclick="closeModal();openProfile(\''+uid+'\')">'+avatarHTML(uid)+'<span><b style="color:'+u.color+'">'+esc(u.name)+'</b><small>@'+esc(uid)+'</small></span></button>'; } });
  let msgCount=0;
  Object.entries(MESSAGES).forEach(function(pair){ const key=pair[0],arr=pair[1];
    const sep=key.indexOf(':'); const sid=key.slice(0,sep), chid=key.slice(sep+1);
    arr.forEach(function(m){ if(msgCount>=10||count>=24)return;
      if(m.text&&m.text.toLowerCase().indexOf(q)>-1){ msgCount++; count++; const u=userOf(m.user);
        html+='<button class="search-result" onclick="jumpToMessage(\''+sid+'\',\''+chid+'\',\''+m.id+'\')">'+avatarHTML(m.user)+'<span style="min-width:0"><b style="color:'+(u?u.color:'#fff')+'">'+esc(u?u.name:m.user)+'</b><small>#'+esc(chid)+' · “'+esc(m.text.slice(0,70))+'”</small></span></button>'; } });
  });
  if(!html)html='<p style="color:var(--muted);padding:14px 6px">No results for “'+esc(q)+'”. The void says hi.</p>';
  box.innerHTML=html;
}
function openShortcutsModal(){
  const rows=[['Ctrl + K','Global search'],['Alt + 1…9','Switch server'],['Ctrl + B','Toggle channel sidebar'],['Ctrl + Shift + M','Mute / unmute mic'],['?','This shortcuts list'],['Esc','Close menus & modals'],['Enter','Send message'],['Shift + Enter','New line'],['Right-click','Context menus everywhere']];
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal small">'
    +'<div class="modal-head"><h3>⌨️ Keyboard Shortcuts</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="set-body">'+rows.map(function(r){return '<div class="set-row" style="border:none;padding:7px 0"><b style="color:var(--bright)">'+r[0]+'</b><span style="color:var(--muted)">'+r[1]+'</span></div>';}).join('')+'</div></div></div>';
}
function exportTokenHelp(){}
/* ---- context menus ---- */
let CTX_ITEMS=[];
function ctxItemHTML(it,i,parentIdx){
  if(it.sep)return '<div class="ctx-sep"></div>';
  const path=parentIdx!=null?parentIdx+'-'+i:String(i);
  return '<div class="ctx-item '+(it.danger?'danger':'')+(it.disabled?' disabled':'')+'" data-ctxpath="'+path+'"><span>'+(it.icon||'')+'</span><span>'+esc(it.label)+'</span>'
    +(it.sub?'<span class="arr">▸</span><span class="ctx-sub">'+it.sub.map(function(s,j){return ctxItemHTML(s,j,i);}).join('')+'</span>':'')
    +'</div>';
}
function showContextMenu(x,y,items){
  closeContextMenu();
  items=items.filter(Boolean);
  if(!items.length)return;
  CTX_ITEMS=items;
  const menu=document.createElement('div');
  menu.className='ctx-menu'; menu.id='ctxMenu';
  menu.innerHTML=items.map(function(it,i){return ctxItemHTML(it,i,null);}).join('');
  document.body.appendChild(menu);
  menu.style.left=Math.min(x,Math.max(8,innerWidth-250))+'px';
  menu.style.top=Math.min(y,Math.max(8,innerHeight-menu.offsetHeight-10))+'px';
  menu.addEventListener('click',function(e){
    const el=e.target.closest('[data-ctxpath]'); if(!el)return;
    const parts=el.dataset.ctxpath.split('-');
    let it=CTX_ITEMS[+parts[0]];
    if(parts.length>1&&it&&it.sub)it=it.sub[+parts[1]];
    if(it&&it.onclick&&!it.disabled){ const fn=it.onclick; closeContextMenu(); fn(); }
  });
}
function closeContextMenu(){ const m=document.getElementById('ctxMenu'); if(m)m.remove(); }
document.addEventListener('click',function(e){ if(!e.target.closest||!e.target.closest('#ctxMenu'))closeContextMenu(); });
window.addEventListener('scroll',function(){ closeContextMenu(); },true);
function channelCtxItems(chId,catIdx){
  const f=findChannel(chId); if(!f)return[];
  const ch=f.ch; const s=SERVERS[state.server];
  const items=[
    {icon:'✓',label:'Mark as Read',onclick:function(){markChannelRead(state.server,chId);}},
    {icon:ch.fav?'⭐':'☆',label:ch.fav?'Remove from Favourites':'Add to Favourites',onclick:function(){toggleChannelFav(chId);}},
    {icon:'✉️',label:'Invite to Channel',onclick:function(){openInviteModal(state.server,chId);}},
    {icon:'↗',label:'Open in New Tab',onclick:function(){window.open(location.href.split('#')[0]+'#'+state.server+'/'+chId,'_blank');}},
    {icon:'📌',label:ch.pinned?'Unpin Channel':'Pin Channel to Top',onclick:function(){toggleChannelPin(chId);}},
    {icon:'🔗',label:'Copy Link',onclick:function(){copyText(location.href.split('#')[0]+'#'+state.server+'/'+chId,'Channel link');}},
    {sep:true},
    {icon:ch.muted?'🔔':'🔇',label:ch.muted?'Unmute Channel':'Mute Channel',onclick:function(){toggleChannelMute(chId);}},
    {icon:'🔔',label:'Notification Settings',onclick:function(){openChannelNotif(chId);}},
    {icon:'↕',label:'Move to…',sub:s.cats.map(function(c,i){return {label:(i===catIdx?'✓ ':'')+c.label,disabled:i===catIdx,onclick:function(){moveChannelTo(chId,i);}};})},
    {sep:true},
    {icon:'⚙️',label:'Edit Channel',onclick:function(){openChannelSettings(chId);}},
    {icon:'⧉',label:'Duplicate Channel',onclick:function(){duplicateChannel(chId);}},
    {icon:'＋',label:ch.voice?'Create Voice Channel':'Create Text Channel',onclick:function(){openCreateChannel(catIdx);}},
  ];
  if(!ch.voice){
    items.push({icon:'⏱',label:'Slowmode',sub:[0,5,10,30,60].map(function(v){return {label:(v===0?'Off':v+'s')+((ch.slowmode||0)===v?' ✓':''),onclick:function(){setChannelSlowmode(chId,v);}};})});
  }
  items.push({sep:true});
  items.push({icon:'🗑️',label:'Delete Channel',danger:true,onclick:function(){openChannelSettings(chId);}});
  items.push({icon:'ID',label:'Copy Channel ID',onclick:function(){copyText(fakeId(chId),'Channel ID');}});
  return items;
}
function messageCtxItems(m){
  const items=[
    {icon:'↩',label:'Reply',onclick:function(){replyToQuote(m.id);}},
    {icon:'😀',label:'Add Reaction',sub:['🔥','❤️','😀','👀','🎉','💀'].map(function(e){return {label:e+' React '+e,onclick:function(){addReactEmoji(m.id,e);}};})},
  ];
  if(m.user==='you'&&m.text)items.push({icon:'✏️',label:'Edit Message',onclick:function(){editMessage(m.id);}});
  items.push({icon:'📌',label:state.pinned[m.id]?'Unpin Message':'Pin Message',onclick:function(){ if(state.pinned[m.id]){delete state.pinned[m.id]; toast('Message unpinned');} else pinMsg(m.id); }});
  if(m.text)items.push({icon:'⧉',label:'Copy Text',onclick:function(){copyText(m.text,'Message text');}});
  items.push({icon:'↪',label:'Forward…',onclick:function(){openForwardModal(m.id);}});
  if(m.text)items.push({icon:'🧵',label:'Create Thread',onclick:function(){createThreadFromMessage(m.id);}});
  if(m.img)items.push({icon:'🖼️',label:'View Image',onclick:function(){openLightbox(m.img);}});
  items.push({icon:'🚩',label:'Report Message',onclick:function(){ if(state.mode==='server')auditLog('message reported by '+YOU.name); toast('Thanks — our mods will review it (demo) 🚩','ok'); }});
  items.push({sep:true});
  items.push({icon:'🗑️',label:'Delete Message',danger:true,onclick:function(){deleteMessage(m.id);}});
  return items;
}
function userCtxItems(uid){
  const u=userOf(uid); if(!u)return[];
  const prefs=YOU.prefs||{};
  const hidden=(prefs.hiddenFriends||[]).indexOf(uid)>-1;
  const items=[];
  items.push({icon:'👤',label:'View Profile',onclick:function(){openProfile(uid);}});
  if(uid!=='you'){
    items.push({icon:'💬',label:'Message @'+uid,onclick:function(){openDM(uid);}});
    items.push({icon:'📞',label:'Start Voice Call',onclick:function(){startCall(uid);}});
    items.push(hidden?{icon:'➕',label:'Add Friend',onclick:function(){addFriendById(uid);}}:{icon:'👥',label:'Remove Friend',danger:true,onclick:function(){removeFriend(uid);}});
    items.push({icon:state.mutedUsers[uid]?'🔔':'🔇',label:(state.mutedUsers[uid]?'Unmute':'Mute')+' Member',onclick:function(){ state.mutedUsers[uid]=!state.mutedUsers[uid]; toast((state.mutedUsers[uid]?'Muted ':'Unmuted ')+u.name); }});
    items.push({icon:'🚫',label:(isBlocked(uid)?'Unblock ':'Block ')+u.name+'',danger:!isBlocked(uid),onclick:function(){toggleBlock(uid);}});
  }
  items.push({icon:'⧉',label:'Copy Username',onclick:function(){copyText(uid,'Username');}});
  items.push({icon:'ID',label:'Copy User ID',onclick:function(){copyText(userIdOf(uid),'User ID');}});
  if(state.mode==='server'&&uid!=='you'){
    items.push({sep:true});
    items.push({icon:'👢',label:'Kick Member…',danger:true,onclick:function(){openProfile(uid);}});
    items.push({icon:'🚫',label:'Ban Member…',danger:true,onclick:function(){openProfile(uid);}});
  }
  return items;
}
function serverCtxItems(sid){
  if(sid==='__home')return [
    {icon:'👥',label:'Friends',onclick:function(){openHome();}},
    {icon:'🔎',label:'Search (Ctrl+K)',onclick:function(){openSearchModal();}},
    {icon:'⚙️',label:'User Settings',onclick:function(){openSettings('account');}},
  ];
  const s=SERVERS[sid]; if(!s)return[];
  return [
    {icon:'✓',label:'Mark Server as Read',onclick:function(){markServerRead(sid);}},
    {icon:'✉️',label:'Invite People',onclick:function(){openInviteModal(sid,null);}},
    {icon:'↗',label:'Open in New Tab',onclick:function(){window.open(location.href.split('#')[0]+'#'+sid+'/general','_blank');}},
    {icon:'⭐',label:s.fav?'Unpin Server':'Pin Server to Top',onclick:function(){ s.fav=!s.fav; saveState(); renderAll(); toast(s.fav?'Server pinned ⭐':'Server unpinned'); }},
    {icon:'🚀',label:'Boost Server',onclick:function(){ if(state.server===sid)boostServer(); else { state.server=sid; boostServer(); } }},
    {icon:'⚙️',label:'Server Settings',onclick:function(){ state.server=sid; state.mode='server'; renderAll(); openServerSettings(); }},
    {icon:'⧉',label:'Copy Server ID',onclick:function(){copyText(fakeId(sid),'Server ID');}},
    {sep:true},
    {icon:'🚪',label:'Leave / Delete Server',danger:true,onclick:function(){ state.server=sid; state.mode='server'; renderAll(); openServerSettings(); }},
  ];
}
function dmCtxItems(uid){
  const u=userOf(uid); if(!u)return[];
  return [
    {icon:'💬',label:'Message',onclick:function(){openDM(uid);}},
    {icon:'👤',label:'View Profile',onclick:function(){openProfile(uid);}},
    {icon:'✓',label:'Mark as Read',onclick:function(){toast('Marked as read ✓');}},
    {icon:'✕',label:'Close DM',onclick:function(){ closeDM(uid); }},
    {icon:'🚫',label:(isBlocked(uid)?'Unblock ':'Block ')+u.name,danger:!isBlocked(uid),onclick:function(){toggleBlock(uid);}},
  ];
}
function closeDM(uid){
  const prefs=YOU.prefs||defaultPrefs(); YOU.prefs=prefs;
  if(!Array.isArray(prefs.hiddenDMs))prefs.hiddenDMs=[];
  if(prefs.hiddenDMs.indexOf(uid)<0)prefs.hiddenDMs.push(uid);
  saveCurrentAccount();
  if(state.view==='dm'&&state.dmUser===uid){ state.view='friends'; }
  renderAll(); toast('DM closed');
}
function categoryCtxItems(idx){
  const s=SERVERS[state.server]; if(!s||!s.cats[idx])return[];
  return [
    {icon:'＋',label:'Create Channel',onclick:function(){openCreateChannel(idx);}},
    {icon:'⚙️',label:'Edit Category',onclick:function(){openCategorySettings(idx);}},
    {icon:'🗑️',label:'Delete Category',danger:true,onclick:function(){openCategorySettings(idx);}},
  ];
}
document.addEventListener('contextmenu',function(e){
  if(!e.target.closest)return;
  let el=null;
  if(el=e.target.closest('.ch-item')){ e.preventDefault(); showContextMenu(e.clientX,e.clientY,channelCtxItems(el.dataset.chid,+el.dataset.catidx)); return; }
  if(el=e.target.closest('.msg')){ const m=findMsg(el.dataset.mid); if(m){ e.preventDefault(); showContextMenu(e.clientX,e.clientY,messageCtxItems(m)); } return; }
  if(el=e.target.closest('.mem-item[data-uid]')){ e.preventDefault(); showContextMenu(e.clientX,e.clientY,userCtxItems(el.dataset.uid)); return; }
  if(el=e.target.closest('[data-dmuid]')){ e.preventDefault(); showContextMenu(e.clientX,e.clientY,dmCtxItems(el.dataset.dmuid)); return; }
  if(el=e.target.closest('#myAvatar')||e.target.closest('.user-panel .me')){ e.preventDefault(); showContextMenu(e.clientX,e.clientY,userCtxItems('you')); return; }
  if(el=e.target.closest('.side-label[data-catidx]')){ e.preventDefault(); showContextMenu(e.clientX,e.clientY,categoryCtxItems(+el.dataset.catidx)); return; }
  if(el=e.target.closest('#serverRail .sbtn[data-serverid]')){ e.preventDefault(); showContextMenu(e.clientX,e.clientY,serverCtxItems(el.dataset.serverid)); return; }
});
document.addEventListener('keydown',function(e){
  const tag=(e.target.tagName||'').toLowerCase();
  const typing=tag==='input'||tag==='textarea'||tag==='select'||e.target.isContentEditable;
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){ e.preventDefault(); openSearchModal(); return; }
  if(typing)return;
  if(e.key==='?'){ openShortcutsModal(); }
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='b'){ e.preventDefault(); document.body.classList.toggle('side-collapsed'); }
  if(e.ctrlKey&&e.shiftKey&&e.key.toLowerCase()==='m'){ e.preventDefault(); toggleMic(document.getElementById('micBtn')); }
  if(e.altKey&&/^[1-9]$/.test(e.key)){ const ids=Object.keys(SERVERS); const id=ids[+e.key-1]; if(id){ e.preventDefault(); selectServer(id); } }
});
const _msgInputPaste=document.getElementById('msgInput');
_msgInputPaste.addEventListener('paste',function(e){
  const items=e.clipboardData&&e.clipboardData.items; if(!items)return;
  for(const it of items){
    if(it.type.indexOf('image/')===0){
      const f=it.getAsFile(); if(f)fileToResizedDataURL(f,1000).then(addImageMessage).catch(function(){toast('Could not paste that image.','err');});
    }
  }
});
