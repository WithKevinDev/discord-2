/* ================= SERVER MANAGEMENT / AUTOMOD ================= */
function ensureServerMgmt(s){
  if(!s)return null;
  if(!Array.isArray(s.roles))s.roles=[];
  if(!s.memberRoles||typeof s.memberRoles!=='object')s.memberRoles={};
  if(!Array.isArray(s.kicked))s.kicked=[];
  if(!Array.isArray(s.banned))s.banned=[];
  if(!Array.isArray(s.audit))s.audit=[];
  if(!Array.isArray(s.invites))s.invites=[];
  if(typeof s.boosts!=='number')s.boosts=0;
  if(!s.strikes||typeof s.strikes!=='object')s.strikes={};
  if(!s.mutedUntil||typeof s.mutedUntil!=='object')s.mutedUntil={};
  if(!s.automod||typeof s.automod!=='object')s.automod={enabled:true,action:'delete',words:[],blockLinks:false,blockInvites:true,mentionLimit:5,spamLimit:5,spamWindow:5};
  return s;
}
function auditLog(action){
  if(state.mode!=='server')return;
  const s=ensureServerMgmt(SERVERS[state.server]); if(!s)return;
  s.audit.push({time:nowTime(),by:YOU.name,action:String(action)});
  if(s.audit.length>120)s.audit=s.audit.slice(-120);
}
function allServerUsers(){
  const ids=['you'];
  MEMBERS.forEach(function(g){ g.ids.forEach(function(id){ if(ids.indexOf(id)<0)ids.push(id); }); });
  accountUsernames().forEach(function(id){ if(ids.indexOf(id)<0)ids.push(id); });
  return ids.filter(function(id){return userOf(id);});
}
function roleColorFor(uid){
  if(state.mode!=='server')return null;
  const s=SERVERS[state.server]; if(!s||!s.memberRoles)return null;
  const rids=s.memberRoles[uid]||[]; if(!rids.length)return null;
  const role=(s.roles||[]).find(function(r){return r.id===rids[0];});
  return role?role.color:null;
}
function isBlockedMember(uid){
  const s=SERVERS[state.server]; if(!s)return false;
  ensureServerMgmt(s);
  return (s.kicked||[]).indexOf(uid)>-1||(s.banned||[]).indexOf(uid)>-1;
}
function armButton(btn,label){
  if(!btn||btn.dataset.arm==='1')return false;
  btn.dataset.arm='1'; btn.dataset.orig=btn.textContent; btn.textContent=label; return true;
}
function kickMember(uid,btn){
  if(uid==='you'){ toast('You cannot kick yourself.','err'); return; }
  if(btn&&!armButton(btn,'Click again to kick'))return;
  const s=ensureServerMgmt(SERVERS[state.server]); const u=userOf(uid);
  if(s.kicked.indexOf(uid)<0)s.kicked.push(uid);
  s.banned=s.banned.filter(function(x){return x!==uid;});
  auditLog('kicked '+(u?u.name:uid));
  closeProfile(); renderAll(); toast((u?u.name:uid)+' kicked from the server','err');
}
function banMember(uid,btn){
  if(uid==='you'){ toast('You cannot ban yourself.','err'); return; }
  if(btn&&!armButton(btn,'Click again to BAN'))return;
  const s=ensureServerMgmt(SERVERS[state.server]); const u=userOf(uid);
  if(s.banned.indexOf(uid)<0)s.banned.push(uid);
  s.kicked=s.kicked.filter(function(x){return x!==uid;});
  auditLog('banned '+(u?u.name:uid));
  closeProfile(); renderAll(); toast((u?u.name:uid)+' banned 🚫','err');
}
function readdMember(uid,kind){
  const s=ensureServerMgmt(SERVERS[state.server]); const u=userOf(uid);
  if(kind==='ban') s.banned=s.banned.filter(function(x){return x!==uid;});
  else s.kicked=s.kicked.filter(function(x){return x!==uid;});
  auditLog((kind==='ban'?'unbanned ':'re-added ')+(u?u.name:uid));
  renderAll(); if(document.getElementById('srvSetContent'))renderServerSettings();
  toast((u?u.name:uid)+' is back ✓','ok');
}
function createRoleFromSettings(){
  const s=ensureServerMgmt(SERVERS[state.server]);
  const nameEl=document.getElementById('rName'), colorEl=document.getElementById('rColor');
  const name=nameEl?nameEl.value.trim():'';
  if(!name){ toast('Name the role first.','err'); return; }
  const role={id:'r'+Date.now().toString(36),name:name,color:colorEl?colorEl.value:'#5865f2'};
  s.roles.push(role); auditLog('created role '+name);
  renderServerSettings(); toast('Role "'+name+'" created 🎨','ok');
}
function deleteRole(roleId,btn){
  if(btn&&!armButton(btn,'Confirm delete'))return;
  const s=ensureServerMgmt(SERVERS[state.server]);
  const role=s.roles.find(function(r){return r.id===roleId;});
  s.roles=s.roles.filter(function(r){return r.id!==roleId;});
  Object.keys(s.memberRoles).forEach(function(uid){ s.memberRoles[uid]=s.memberRoles[uid].filter(function(id){return id!==roleId;}); });
  auditLog('deleted role '+(role?role.name:roleId));
  renderServerSettings(); renderAll();
}
function toggleRoleAssign(uid,roleId){
  const s=ensureServerMgmt(SERVERS[state.server]);
  if(!Array.isArray(s.memberRoles[uid]))s.memberRoles[uid]=[];
  const i=s.memberRoles[uid].indexOf(roleId);
  const role=s.roles.find(function(r){return r.id===roleId;});
  const u=userOf(uid);
  if(i>-1){ s.memberRoles[uid].splice(i,1); }
  else { s.memberRoles[uid].push(roleId); auditLog('gave '+(role?role.name:'role')+' to '+(u?u.name:uid)); }
  saveState(); renderServerSettings(); renderAll();
}
/* ---- channel settings ---- */
let CHS=null;
function findChannel(chId){
  const s=SERVERS[state.server]; if(!s)return null;
  for(const c of s.cats){ const ch=c.items.find(function(x){return x.id===chId;}); if(ch)return {ch:ch,cat:c}; }
  return null;
}
function openChannelSettings(chId){
  if(state.mode!=='server'){ toast('Open a server first.','err'); return; }
  const found=findChannel(chId); if(!found)return;
  const ch=found.ch; CHS={id:chId,nsfw:!!ch.nsfw,annc:!!ch.announcement};
  const slowOpts=[[0,'Off'],[5,'5 seconds'],[10,'10 seconds'],[30,'30 seconds'],[60,'1 minute']];
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal small">'
    +'<div class="modal-head"><h3>'+(ch.voice?'🔊':'#')+' Channel Settings</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="set-body">'
    +'<div><label>Channel name</label><input type="text" id="chsName" value="'+esc(ch.name)+'" maxlength="60"></div>'
    +(ch.voice?'':'<div><label>Channel topic</label><input type="text" id="chsTopic" value="'+esc(ch.topic||'')+'" maxlength="120" placeholder="What is this channel about?"></div>')
    +(ch.voice?'':'<div><label>Slowmode</label><select id="chsSlow">'+slowOpts.map(function(o){return '<option value="'+o[0]+'" '+((ch.slowmode||0)===o[0]?'selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></div>')
    +(ch.voice?'':'<div class="set-row" style="border:none;padding:4px 0"><div><h4 style="color:var(--bright);font-size:.95rem">NSFW channel</h4><p style="color:var(--muted);font-size:.85rem">Age-restricted channel (demo flag)</p></div><button class="tgl '+(ch.nsfw?'on':'')+'" id="chsNsfw" onclick="CHS.nsfw=!CHS.nsfw;this.classList.toggle(\'on\',CHS.nsfw)"></button></div>')
    +(ch.voice?'':'<div class="set-row" style="border:none;padding:4px 0"><div><h4 style="color:var(--bright);font-size:.95rem">📣 Announcement channel</h4><p style="color:var(--muted);font-size:.85rem">Shows a megaphone instead of #</p></div><button class="tgl '+(ch.announcement?'on':'')+'" onclick="CHS.annc=!CHS.annc;this.classList.toggle(\'on\',CHS.annc)"></button></div>')
    +'<button class="btn btn-primary" style="justify-content:center" onclick="saveChannelSettings()">Save Changes</button>'
    +'<button class="danger-btn" id="delChanBtn" onclick="deleteChannelFromSettings(this)">Delete Channel</button>'
    +'</div></div></div>';
}
function saveChannelSettings(){
  const found=findChannel(CHS.id); if(!found){ closeModal(); return; }
  const ch=found.ch;
  const nameEl=document.getElementById('chsName'); const name=nameEl?nameEl.value.trim():'';
  if(!name){ toast('Channel name cannot be empty.','err'); return; }
  const renamed=ch.name!==name;
  ch.name=ch.voice?name:name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||name;
  if(!ch.voice){
    const t=document.getElementById('chsTopic'); if(t)ch.topic=t.value.trim();
    const sl=document.getElementById('chsSlow'); if(sl)ch.slowmode=+sl.value;
    ch.nsfw=!!CHS.nsfw;
    ch.announcement=!!CHS.annc;
  }
  if(renamed)auditLog('renamed a channel to '+ch.name);
  closeModal(); renderAll(); toast('Channel updated ✓','ok');
}
function deleteChannelFromSettings(btn){
  if(btn&&!armButton(btn,'Click again to DELETE channel'))return;
  const found=findChannel(CHS.id); if(!found){ closeModal(); return; }
  const ch=found.ch;
  found.cat.items=found.cat.items.filter(function(x){return x.id!==ch.id;});
  const key=state.server+':'+ch.id; delete MESSAGES[key];
  auditLog('deleted channel '+ch.name);
  if(state.channel===ch.id){
    const s=SERVERS[state.server];
    const firstText=s.cats.flatMap(function(c){return c.items;}).find(function(x){return !x.voice;});
    state.channel=firstText?firstText.id:'general';
    if(firstText&&!MESSAGES[state.server+':'+firstText.id])MESSAGES[state.server+':'+firstText.id]=[];
  }
  closeModal(); renderAll(); toast('Channel deleted 🗑️','err');
}
/* ---- category settings ---- */
let CATSET_IDX=0;
function openCategorySettings(ci){
  const s=SERVERS[state.server]; if(!s)return;
  CATSET_IDX=ci; const cat=s.cats[ci];
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal small">'
    +'<div class="modal-head"><h3>Category Settings</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="set-body">'
    +'<div><label>Category name</label><input type="text" id="catName" value="'+esc(cat.label)+'" maxlength="40"></div>'
    +'<button class="btn btn-primary" style="justify-content:center" onclick="saveCategorySettings()">Save Changes</button>'
    +'<button class="danger-btn" id="delCatBtn" onclick="deleteCategory(this)">Delete Category (channels move up)</button>'
    +'</div></div></div>';
}
function saveCategorySettings(){
  const s=SERVERS[state.server]; const el=document.getElementById('catName');
  const name=el?el.value.trim():'';
  if(!name){ toast('Category name cannot be empty.','err'); return; }
  const old=s.cats[CATSET_IDX].label; s.cats[CATSET_IDX].label=name;
  auditLog('renamed category '+old+' → '+name);
  closeModal(); renderAll(); toast('Category updated ✓','ok');
}
function deleteCategory(btn){
  if(btn&&!armButton(btn,'Click again to DELETE category'))return;
  const s=SERVERS[state.server];
  if(s.cats.length<=1){ toast('A server needs at least one category.','err'); return; }
  const cat=s.cats[CATSET_IDX];
  const target=s.cats.find(function(c,i){return i!==CATSET_IDX;});
  cat.items.forEach(function(ch){ target.items.push(ch); });
  const old=cat.label; s.cats.splice(CATSET_IDX,1);
  auditLog('deleted category '+old+' (channels moved)');
  closeModal(); renderAll(); toast('Category deleted','err');
}
/* ---- message edit/delete ---- */
let EDITMSG_ID=null;
function editMessage(mid){
  const m=findMsg(mid); if(!m)return;
  EDITMSG_ID=mid;
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal small">'
    +'<div class="modal-head"><h3>✏️ Edit Message</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="set-body"><label>Message</label><textarea id="editMsgText" maxlength="2000">'+esc(m.text||'')+'</textarea>'
    +'<button class="btn btn-primary" style="justify-content:center" onclick="saveEditMessage()">Save</button></div></div></div>';
  setTimeout(function(){const t=document.getElementById('editMsgText'); if(t){t.focus(); t.setSelectionRange(t.value.length,t.value.length);}},50);
}
function saveEditMessage(){
  const m=findMsg(EDITMSG_ID); const t=document.getElementById('editMsgText');
  if(m&&t&&t.value.trim()){ m.text=t.value.trim(); m.edited=true; }
  closeModal(); renderMessages(); saveState(); toast('Message edited ✓','ok');
}
function deleteMessage(mid){
  const list=currentList(); const idx=list.findIndex(function(x){return x.id===mid;});
  if(idx<0)return;
  const m=list[idx]; list.splice(idx,1);
  if(state.mode==='server')auditLog('deleted a message by '+(userOf(m.user)?userOf(m.user).name:m.user));
  renderMessages(); saveState(); toast('Message deleted 🗑️');
}
/* ---- AutoMod engine ---- */
function automodNotice(text){
  currentList().push({id:'m'+(++idSeq),user:'modbot',time:nowTime(),text:text,reactions:[]});
}
function mutedRemainingSec(s){
  if(!s||!s.mutedUntil)return 0;
  const until=s.mutedUntil[YOU.username]||0;
  return Math.max(0,Math.ceil((until-Date.now())/1000));
}
function automodCheck(text){
  const result={ok:true,reasons:[],mutedLeft:0};
  if(state.mode!=='server'||!SERVERS[state.server])return result;
  const s=ensureServerMgmt(SERVERS[state.server]); const am=s.automod;
  const left=mutedRemainingSec(s);
  if(left>0){ result.ok=false; result.mutedLeft=left; result.reasons=['You are timed out for '+left+'s']; return result; }
  if(!am.enabled)return result;
  const t=String(text||''); const low=t.toLowerCase();
  (am.words||[]).forEach(function(w){ const word=String(w).trim().toLowerCase(); if(word&&low.indexOf(word)>-1)result.reasons.push('blocked word "'+word+'"'); });
  if(am.blockLinks&&/(https?:\/\/|www\.)/i.test(t))result.reasons.push('links are not allowed here');
  if(am.blockInvites&&/(discord\.gg\/|discord\.com\/invite|discordapp\.com\/invite|discord\.com\/channels\/)/i.test(t))result.reasons.push('server invites are not allowed');
  const mentions=(t.match(/@/g)||[]).length;
  if(am.mentionLimit&&mentions>am.mentionLimit)result.reasons.push('too many mentions ('+mentions+'/'+am.mentionLimit+')');
  const key=state.server+':'+state.channel+':'+YOU.username;
  if(!state._spamTimes)state._spamTimes={};
  const now=Date.now(); const win=(am.spamWindow||5)*1000;
  state._spamTimes[key]=(state._spamTimes[key]||[]).filter(function(x){return now-x<win;});
  state._spamTimes[key].push(now);
  if(am.spamLimit&&state._spamTimes[key].length>am.spamLimit)result.reasons.push('spam ('+state._spamTimes[key].length+' messages in '+am.spamWindow+'s)');
  if(result.reasons.length)result.ok=false;
  return result;
}
function handleAutomodViolation(check){
  const s=ensureServerMgmt(SERVERS[state.server]); const am=s.automod;
  const reason=check.reasons.join(', ');
  auditLog('AutoMod ['+am.action+'] '+YOU.name+': '+reason);
  if(am.action==='warn'){
    s.strikes[YOU.username]=(s.strikes[YOU.username]||0)+1;
    const strikes=s.strikes[YOU.username];
    if(strikes>=3){
      s.mutedUntil[YOU.username]=Date.now()+60000;
      automodNotice('🛡️ '+YOU.name+' hit 3 strikes — timed out for 60s ('+reason+').');
      s.strikes[YOU.username]=0;
      toast('AutoMod: 3 strikes — timed out 60s 🚫','err');
    } else {
      automodNotice('🛡️ '+YOU.name+', warning '+strikes+'/3: '+reason+'. Please keep it clean.');
      toast('AutoMod warning '+strikes+'/3 — '+reason,'err');
    }
    return 'warn';
  }
  if(am.action==='timeout'){
    s.mutedUntil[YOU.username]=Date.now()+60000;
    automodNotice('🛡️ '+YOU.name+' was timed out for 60s ('+reason+').');
    toast('AutoMod: timed out 60s — '+reason,'err');
    return 'block';
  }
  automodNotice('🛡️ Deleted a message from '+YOU.name+' ('+reason+').');
  toast('AutoMod deleted your message: '+reason,'err');
  return 'block';
}
function slowmodeBlockLeft(){
  if(state.mode!=='server')return 0;
  const found=findChannel(state.channel); if(!found||found.ch.voice||!found.ch.slowmode)return 0;
  if(!state._lastSent)state._lastSent={};
  const key=state.server+':'+state.channel+':'+YOU.username;
  const last=state._lastSent[key]||0;
  const left=Math.ceil((last+found.ch.slowmode*1000-Date.now())/1000);
  return left>0?left:0;
}
function markSentNow(){
  if(!state._lastSent)state._lastSent={};
  state._lastSent[state.server+':'+state.channel+':'+YOU.username]=Date.now();
}
/* ---- tabbed server settings ---- */
let SRVSET_TAB='overview', SRV_AM=null;
function openServerSettings(){
  if(state.mode!=='server'){ toast('Open a server first.','err'); return; }
  ensureServerMgmt(SERVERS[state.server]);
  SRVSET_TAB='overview'; renderServerSettings();
}
function setServerTab(t){ SRVSET_TAB=t; renderServerSettings(); }
function renderServerSettings(){
  const s=ensureServerMgmt(SERVERS[state.server]); if(!s)return;
  const tabs=[['overview','Overview'],['roles','Roles'],['members','Members'],['automod','🛡️ AutoMod'],['audit','Audit Log']];
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal settings-modal">'
    +'<div class="modal-head"><h3>⚙️ Server Settings — '+esc(s.name)+'</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="srv-tabs">'+tabs.map(function(t){return '<button class="srv-tab '+(SRVSET_TAB===t[0]?'on':'')+'" onclick="setServerTab(\''+t[0]+'\')">'+t[1]+'</button>';}).join('')+'</div>'
    +'<div class="set-content" id="srvSetContent">'+serverSettingsSectionHTML(SRVSET_TAB,s)+'</div>'
    +'</div></div>';
}
function serverSettingsSectionHTML(tab,s){
  if(tab==='overview'){
    EDIT_SRVR=EDIT_SRVR||{image:s.iconImage||null,emoji:s.emoji||'',grad:s.grad||SERVER_GRADS[0]};
    if(!EDIT_SRVR||EDIT_SRVR._for!==state.server){ EDIT_SRVR={image:s.iconImage||null,emoji:s.emoji||'',grad:s.grad||SERVER_GRADS[0],_for:state.server}; }
    const multi=Object.keys(SERVERS).length>1;
    return '<h2>Overview</h2><p class="set-sub">Server identity, icon and danger actions. You are the owner in this demo.</p>'
      +'<label class="f-label">Server Icon</label>'
      +'<div style="display:flex;gap:16px;align-items:center"><div class="icon-prev" id="esPrev"></div><div><button class="up-btn" onclick="pickFile(\'editServer\')">⬆ Upload icon image</button><p style="color:var(--muted2);font-size:.76rem;margin-top:7px">PNG/JPG shown as a circle</p></div></div>'
      +'<label class="f-label">Server name</label><input type="text" id="esName" value="'+esc(s.name)+'" maxlength="60" oninput="syncEditServerState()">'
      +'<label class="f-label">Emoji icon (optional)</label><input type="text" id="esEmoji" value="'+esc(s.emoji||'')+'" maxlength="4" oninput="syncEditServerState()">'
      +'<label class="f-label">Theme color</label>'+swatchesHTML(EDIT_SRVR.grad,'setEditGrad')
      +'<label class="f-label">Server Banner</label>'
      +(s.bannerImage?'<div class="srv-banner" style="border-radius:12px;margin-bottom:10px"><img src="'+s.bannerImage+'" alt=""></div>':'<p style="color:var(--muted2);font-size:.85rem;margin-bottom:10px">No banner — the sidebar top stays clean.</p>')
      +'<div style="display:flex;gap:9px"><button class="up-btn" onclick="pickFile(\'serverBanner\')">⬆ Upload banner image</button>'+(s.bannerImage?'<button class="up-btn" onclick="removeServerBanner()">Remove banner</button>':'')+'</div>'
      +'<label class="f-label">Description</label><textarea id="esDesc" maxlength="280">'+esc(s.description||'')+'</textarea>'
      +'<div class="set-row"><div><h4>🚀 Server Boosts</h4><p>'+(s.boosts||0)+' boosts · Level '+(s.boosts>=14?3:s.boosts>=7?2:s.boosts>=2?1:0)+' (2/7/14 boosts per level)</p></div><button class="up-btn" onclick="boostServer()">Boost</button></div>'
      +'<div style="margin-top:18px"><button class="btn btn-primary" onclick="saveServerSettings()">Save Changes</button></div>'
      +'<label class="f-label" style="color:#f38688">Danger Zone</label>'
      +'<div class="set-row" style="border:none"><div><h4>Delete server</h4><p>Permanently deletes this server and all its channels/messages in this demo. Use “Reset demo data” in User Settings to restore the defaults.</p></div><button class="danger-btn" id="delServerBtn" onclick="deleteServer()" '+(multi?'':'disabled style="opacity:.5"')+'>Delete Server</button></div>'
      +(multi?'':'<p style="color:var(--muted2);font-size:.85rem">Create another server first — you cannot delete your last one.</p>');
  }
  if(tab==='roles'){
    const roleRows=s.roles.map(function(r){
      const members=Object.keys(s.memberRoles).filter(function(uid){return (s.memberRoles[uid]||[]).indexOf(r.id)>-1;});
      return '<div class="set-row"><div><h4><span style="display:inline-block;width:11px;height:11px;border-radius:50%;background:'+esc(r.color)+';margin-right:8px"></span>'+esc(r.name)+'</h4><p>'+members.length+' member(s)</p></div><button class="mini-danger" onclick="deleteRole(\''+r.id+'\',this)">Delete</button></div>';
    }).join('');
    const assignRows=allServerUsers().filter(function(uid){return s.kicked.indexOf(uid)<0&&s.banned.indexOf(uid)<0;}).map(function(uid){
      const u=userOf(uid);
      const chips=s.roles.map(function(r){
        const on=(s.memberRoles[uid]||[]).indexOf(r.id)>-1;
        return '<button class="role-chip '+(on?'on':'')+'" onclick="toggleRoleAssign(\''+uid+'\',\''+r.id+'\')"><i style="background:'+esc(r.color)+'"></i>'+esc(r.name)+'</button>';
      }).join(' ')||'<span style="color:var(--muted2);font-size:.85rem">Create a role first</span>';
      return '<div class="set-row"><div style="display:flex;gap:11px;align-items:center">'+avatarHTML(uid)+'<b style="color:'+(roleColorFor(uid)||u.color)+'">'+esc(u.name)+'</b></div><div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">'+chips+'</div></div>';
    }).join('');
    return '<h2>Roles</h2><p class="set-sub">Create roles, recolor member names, and assign with one click. The first role a member has colors their name.</p>'
      +'<div style="display:grid;grid-template-columns:1fr auto auto;gap:10px;align-items:end"><div><label class="f-label" style="margin-top:0">Role name</label><input type="text" id="rName" maxlength="32" placeholder="VIP"></div><div><label class="f-label" style="margin-top:0">Color</label><input type="color" id="rColor" value="#5865f2"></div><button class="btn btn-primary" onclick="createRoleFromSettings()">＋ Create Role</button></div>'
      +(roleRows||'<p style="color:var(--muted);padding:14px 0">No roles yet.</p>')
      +'<label class="f-label">Assign roles</label>'+assignRows;
  }
  if(tab==='members'){
    const rows=allServerUsers().map(function(uid){
      const u=userOf(uid);
      const kicked=s.kicked.indexOf(uid)>-1, banned=s.banned.indexOf(uid)>-1;
      let acts='';
      if(uid==='you') acts='<span style="color:var(--muted2);font-size:.85rem">You (owner)</span>';
      else if(banned) acts='<button class="mini-warn" onclick="readdMember(\''+uid+'\',\'ban\')">Unban</button>';
      else if(kicked) acts='<button class="mini-warn" onclick="readdMember(\''+uid+'\',\'kick\')">Re-add</button>';
      else acts='<button class="mini-warn" onclick="kickMember(\''+uid+'\',this)">Kick</button> <button class="mini-danger" onclick="banMember(\''+uid+'\',this)">Ban</button>';
      const strikes=s.strikes[uid]||0;
      return '<div class="set-row"><div style="display:flex;gap:11px;align-items:center">'+avatarHTML(uid)+'<div><b style="color:'+(roleColorFor(uid)||u.color)+'">'+esc(u.name)+'</b><p style="color:var(--muted2);font-size:.8rem">@'+esc(uid==='you'?YOU.username:uid)+(strikes?' · ⚠️ '+strikes+'/3 strikes':'')+(banned?' · 🚫 banned':kicked?' · kicked':'')+'</p></div></div><div>'+acts+'</div></div>';
    }).join('');
    return '<h2>Members</h2><p class="set-sub">Kick or ban members. Kicked/banned bots stop replying and disappear from the member list until re-added.</p>'+rows;
  }
  if(tab==='automod'){
    const am=s.automod;
    SRV_AM=Object.assign({},am);
    function tgl(key,label,desc){
      return '<div class="set-row"><div><h4>'+label+'</h4><p>'+desc+'</p></div><button class="tgl '+(SRV_AM[key]?'on':'')+'" onclick="SRV_AM.'+key+'=!SRV_AM.'+key+';this.classList.toggle(\'on\',SRV_AM.'+key+');saveAutomod(true)"></button></div>';
    }
    return '<h2>🛡️ AutoMod</h2><p class="set-sub">Automatic moderation for this server. Blocked messages are handled instantly and written to the audit log.</p>'
      +tgl('enabled','Enable AutoMod','Turn server moderation on or off')
      +'<label class="f-label">Action when a rule is broken</label><select id="amAction">'
      +[['delete','Delete message + notice'],['warn','Warn (3 strikes = 60s timeout)'],['timeout','Timeout member for 60s']].map(function(o){return '<option value="'+o[0]+'" '+(am.action===o[0]?'selected':'')+'>'+o[1]+'</option>';}).join('')+'</select>'
      +'<label class="f-label">Blocked words (one per line, or comma separated)</label><textarea id="amWords" placeholder="badword1&#10;spamword">'+esc((am.words||[]).join('\n'))+'</textarea>'
      +tgl('blockLinks','Block links','Delete messages containing URLs')
      +tgl('blockInvites','Block server invites','Delete discord.gg / invite links')
      +'<label class="f-label">Max @mentions per message</label><input type="number" id="amMentions" min="0" max="50" value="'+(am.mentionLimit!=null?am.mentionLimit:5)+'">'
      +'<label class="f-label">Spam limit — max messages per '+(am.spamWindow||5)+'s window</label><input type="number" id="amSpam" min="2" max="30" value="'+(am.spamLimit!=null?am.spamLimit:5)+'">'
      +'<div style="margin-top:18px"><button class="btn btn-primary" onclick="saveAutomod()">Save AutoMod Settings</button></div>'
      +'<div class="set-info" style="margin-top:18px"><span>🧪</span><span>Try it: block the word <b>badword</b>, save, then send “this badword here” in any channel.</span></div>';
  }
  if(tab==='audit'){
    const rows=s.audit.slice().reverse().map(function(a){
      return '<div class="audit-row"><time>'+esc(a.time)+'</time><span><b>'+esc(a.by)+'</b> — '+esc(a.action)+'</span></div>';
    }).join('');
    return '<h2>Audit Log</h2><p class="set-sub">Everything moderation and management did in this server (latest first).</p>'
      +(rows||'<p style="color:var(--muted)">No activity logged yet. Rename a channel, kick someone, or let AutoMod catch a message.</p>');
  }
  return '';
}
function saveAutomod(silent){
  const s=ensureServerMgmt(SERVERS[state.server]); if(!s||!SRV_AM)return;
  const actionEl=document.getElementById('amAction'), wordsEl=document.getElementById('amWords');
  const menEl=document.getElementById('amMentions'), spamEl=document.getElementById('amSpam');
  if(actionEl)SRV_AM.action=actionEl.value;
  if(wordsEl)SRV_AM.words=wordsEl.value.split(/[\n,]+/).map(function(w){return w.trim().toLowerCase();}).filter(Boolean);
  if(menEl)SRV_AM.mentionLimit=Math.max(0,parseInt(menEl.value,10)||0);
  if(spamEl)SRV_AM.spamLimit=Math.max(2,parseInt(spamEl.value,10)||5);
  s.automod=Object.assign({},SRV_AM);
  if(!silent){ auditLog('updated AutoMod settings'); toast('AutoMod settings saved 🛡️','ok'); }
  saveState();
}
