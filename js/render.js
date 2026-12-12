/* ================= RENDER ALL ================= */
function renderAll(){
  if(state.mode==='server'&&SERVERS[state.server])ensureServerMgmt(SERVERS[state.server]);
  ensureIds();
  renderRail(); renderSideHead(); renderSidebar(); renderVoiceBox(); renderMembers();
  const isFriends=state.mode==='home'&&state.view==='friends';
  $('#chatCol').classList.toggle('hidden',isFriends);
  $('#friendsView').classList.toggle('hidden',!isFriends);
  renderMainHead();
  if(isFriends) renderFriends(); else { ensureIds(); renderMessages(); }
  updateMyAvatarUI();
  updateTitle();
  saveState();
}
document.getElementById('emojiGrid').innerHTML=EMOJIS.map(function(e){ return '<button onclick="insertText(\''+e+'\')">'+e+'</button>'; }).join('');
loadPersisted();
initAuth();
renderAll();
if(localStorage.getItem(LS_SES)){ try{ applyHashRoute(); }catch(e){} }
if(localStorage.getItem(LS_SES)) setTimeout(function(){ toast('Welcome back, '+YOU.name+' — click a server or DM to explore 🎉','ok'); },600);
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
  window.addEventListener('load',function(){ navigator.serviceWorker.register('sw.js').catch(function(){}); });
}
