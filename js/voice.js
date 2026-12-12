/* ================= VOICE ================= */
function joinVoice(chId,name){
  const ch=SERVERS[state.server].cats.flatMap(function(c){return c.items;}).find(function(c){return c.id===chId;});
  if(state.voice&&state.voice.channel===chId&&state.voice.server===state.server){ openStage(name); return; }
  if(state.voice){ const old=SERVERS[state.voice.server].cats.flatMap(function(c){return c.items;}).find(function(c){return c.id===state.voice.channel;}); if(old)old.users=old.users.filter(function(u){return u!=='you';}); }
  state.voice={server:state.server,channel:chId,name:name};
  if(ch&&ch.users.indexOf('you')===-1)ch.users.push('you');
  renderAll(); openStage(name); toast('Connected to '+name+' 🔊','ok');
  if(YOU.prefs){ YOU.prefs.joinedVoice=true; saveCurrentAccount(); }
  if(typeof checkAchievement==='function')checkAchievement('voice-joined');
}
function leaveVoice(){
  if(state.voice&&SERVERS[state.voice.server]){ const ch=SERVERS[state.voice.server].cats.flatMap(function(c){return c.items;}).find(function(c){return c.id===state.voice.channel;}); if(ch)ch.users=ch.users.filter(function(u){return u!=='you';}); }
  state.voice=null; closeModal(); renderAll(); toast('Disconnected from voice');
}
function renderVoiceBox(){
  const slot=$('#voiceBoxSlot');
  if(!state.voice||state.mode!=='server'){ slot.innerHTML=''; return; }
  slot.innerHTML='<div class="voice-box"><b>🔊 Voice Connected</b><span>'+esc(state.voice.name)+'</span><div class="row"><button class="mini-btn" onclick="openStage(\''+esc(state.voice.name)+'\')">Open Stage</button><button class="mini-btn leave" onclick="leaveVoice()">Leave</button></div></div>';
}
function openStage(name){
  let people=[];
  if(state.voice&&state.voice.channel==='call'){ people=[state.dmUser||'mika'].filter(function(u){return userOf(u);}); }
  else if(state.voice){ const ch=SERVERS[state.voice.server].cats.flatMap(function(c){return c.items;}).find(function(c){return c.id===state.voice.channel;}); people=ch?ch.users.filter(function(u){return u!=='you'&&userOf(u);}):[]; }
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal">'
    +'<div class="modal-head"><h3>🔊 '+esc(name)+' <span style="color:var(--muted2);font-size:.82rem;font-weight:500">· '+(people.length+1)+' in here</span></h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="stage-grid" id="stageGrid">'
    + people.map(function(uid){ const u=userOf(uid); return '<div class="stage-tile" data-tile="'+uid+'" title="Click to spotlight" onclick="this.classList.toggle(\'spotlight\')">'+avatarHTML(uid,56)+'<span style="color:'+(roleColorFor(uid)||u.color)+'">'+esc(u.name)+'</span><span class="mic-state">'+(uid==='mika'?'🎙️':'🔇')+'</span></div>'; }).join('')
    + '<div class="stage-tile" data-tile="you" id="stageMyTile" title="Click to spotlight" onclick="this.classList.toggle(\'spotlight\')"><div class="fake-screen">🖥️<span>Screen share (demo)</span></div>'+avatarHTML('you',56)+'<span style="color:#c9d1ff">'+esc(YOU.name)+' (you)</span><span class="mic-state" id="stageMyMic">'+(state.muted?'🔇':'🎙️')+'</span></div>'
    + '</div><div class="stage-controls">'
    + '<button class="ctrl '+(state.muted?'off':'')+'" id="stageMic" title="Mute / unmute" onclick="toggleMic(this)">🎙️</button>'
    + '<button class="ctrl '+(state.deafened?'off':'')+'" id="stageDeaf" title="Deafen" onclick="toggleDeafen(this)">🎧</button>'
    + '<button class="ctrl" id="stageShare" title="Share your screen" onclick="this.classList.toggle(\'off\');toggleShareTile();toast(this.classList.contains(\'off\')?\'Screen share started (demo) 🖥️\':\'Screen share stopped\')">🖥️</button>'
    + '<button class="ctrl" id="stageCam" title="Camera (demo)" onclick="toggleCam(this)">📷</button>'
    + '<button class="ctrl" id="stagePitch" title="Voice changer (demo)" onclick="cyclePitch(this)">🗣️</button>'
    + '<button class="ctrl" id="stageBurstBtn" title="Party burst" onclick="stageBurst()">🎉</button>'
    + '<button class="ctrl leave" onclick="leaveVoice()">Leave</button>'
    + '</div><div style="text-align:center;padding:0 20px 20px"><span style="color:var(--muted2);font-size:.74rem;font-weight:800;letter-spacing:.08em">SOUNDBOARD</span><div style="display:flex;justify-content:center;gap:9px;margin-top:9px">'
    + '<button class="up-btn" onclick="playTone(\'airhorn\')">📣 Airhorn</button><button class="up-btn" onclick="playTone(\'party\')">🎉 Party</button><button class="up-btn" onclick="playTone(\'bruh\')">💀 Bruh</button><button class="up-btn" onclick="playTone(\'record\')">📼 Record scratch</button>'
    + '</div></div></div></div>';
  startSpeakingAnim();
}
function startSpeakingAnim(){
  stopSpeaking();
  window._spkT=setInterval(function(){
    document.querySelectorAll('[data-tile]').forEach(function(t){ t.classList.toggle('speaking',Math.random()<.35); });
    const m=document.getElementById('stageMyMic'); if(m&&!state.muted)m.textContent=Math.random()<.5?'🎙️':'🔇';
  },900);
}
function stopSpeaking(){ if(window._spkT)clearInterval(window._spkT); }
function closeModal(){ $('#modalSlot').innerHTML=''; stopSpeaking(); }
function startCall(uid){
  const who=uid||state.dmUser||'mika';
  const w=userOf(who); if(!w)return;
  state.voice={server:state.server,channel:'call',name:'Call with '+w.name};
  openStage(state.voice.name); toast('Calling '+w.name+'… (demo)');
}
function toggleMic(btn){
  state.muted=!state.muted;
  if(state.muted&&state.deafened){ state.deafened=false; toggleClassById('deafBtn',false); toggleClassById('stageDeaf',false); }
  toggleClassById('micBtn',state.muted); if(btn)btn.classList.toggle('off',state.muted);
  const s=document.getElementById('stageMyMic'); if(s)s.textContent=state.muted?'🔇':'🎙️';
  toast(state.muted?'Microphone muted 🔇':'Microphone on 🎙️');
}
function toggleDeafen(btn){
  state.deafened=!state.deafened;
  if(state.deafened&&!state.muted){ state.muted=true; toggleClassById('micBtn',true); toggleClassById('stageMic',true); const s=document.getElementById('stageMyMic'); if(s)s.textContent='🔇'; }
  toggleClassById('deafBtn',state.deafened); if(btn)btn.classList.toggle('off',state.deafened);
  toast(state.deafened?'Deafened 🎧 — voice paused':'Undeafened');
}
function toggleClassById(id,on){ const el=document.getElementById(id); if(el)el.classList.toggle('off',on); }
