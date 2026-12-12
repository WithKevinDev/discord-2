/* ================= SETTINGS ================= */
const SETTINGS_NAV = [
  {group:'User Settings',items:[['account','👤','Account'],['profiles','🖼️','Profiles'],['privacy','🛡️','Privacy & Safety'],['password','🔒','Password & Security']]},
  {group:'Billing',items:[['billing','💎','Nitro² & Billing']]},
  {group:'App Settings',items:[['appearance','🎨','Appearance'],['voice','🎙️','Voice & Video'],['notifications','🔔','Notifications'],['language','🌐','Language & Region']]},
];
function openSettings(section){
  state.setSection=section||'account';
  const navHTML=SETTINGS_NAV.map(function(g){
    return '<div class="set-group">'+g.group+'</div>'+g.items.map(function(it){
      return '<button class="set-item" data-setnav="'+it[0]+'" onclick="setSettingsSection(\''+it[0]+'\')"><span>'+it[1]+'</span><span>'+it[2]+'</span></button>';
    }).join('');
  }).join('')+'<div class="set-group">Account Actions</div>'
    +'<button class="set-item logout" onclick="logout()"><span>🚪</span><span>Log Out</span></button>';
  $('#modalSlot').innerHTML='<div class="modal-bg" onclick="if(event.target===this)closeModal()"><div class="modal settings-modal">'
    +'<div class="modal-head"><h3>⚙️ User Settings</h3><button class="icon-btn" onclick="closeModal()">✕</button></div>'
    +'<div class="set-layout">'
    +'<nav class="set-nav"><div class="set-nav-head">'+avatarHTML('you')+'<div><b id="navHeadName" class="'+dnsClass('you')+'">'+esc(YOU.name)+'</b><span>Edit Profiles ✏️</span></div></div>'
    +'<label class="set-search"><span>🔎</span><input id="setSearch" placeholder="Search settings" oninput="filterSettingsNav(this.value)"></label>'
    + navHTML
    +'</nav><section class="set-content" id="setContent"></section>'
    +'</div></div></div>';
  renderSettingsSection();
}
function setSettingsSection(s){ state.setSection=s; document.querySelectorAll('[data-setnav]').forEach(function(el){ el.classList.toggle('on',el.dataset.setnav===s); }); renderSettingsSection(); }
function rerenderSettings(){ const c=document.getElementById('setContent'); if(c)c.innerHTML=settingsSectionHTML(state.setSection||'account'); }
function renderSettingsSection(){
  document.querySelectorAll('[data-setnav]').forEach(function(el){ el.classList.toggle('on',el.dataset.setnav===(state.setSection||'account')); });
  rerenderSettings();
}
function filterSettingsNav(q){
  q=String(q||'').toLowerCase();
  document.querySelectorAll('[data-setnav]').forEach(function(el){ el.classList.toggle('hidden',el.textContent.toLowerCase().indexOf(q)<0); });
}
function refreshProfilePreview(){
  const el=document.getElementById('profilePreview');
  if(el) el.innerHTML=profileCardHTML('you');
  const nm=document.getElementById('navHeadName'); if(nm){ nm.textContent=YOU.name; nm.className=dnsClass('you'); }
}
function toggleHTML(key,label,desc){
  const on=!!YOU.prefs[key];
  return '<div class="set-row"><div><h4>'+label+'</h4>'+(desc?'<p>'+desc+'</p>':'')+'</div><button class="tgl '+(on?'on':'')+'" data-pref="'+key+'" onclick="togglePref(\''+key+'\')" aria-label="'+label+'"></button></div>';
}
function togglePref(key){
  YOU.prefs[key]=!YOU.prefs[key]; saveCurrentAccount(); applyPrefs(); rerenderSettings();
  if(key==='notifDesktop'&&YOU.prefs[key]&&window.Notification&&Notification.requestPermission){ try{ Notification.requestPermission(); }catch(e){} }
}
function setAppTheme(t){
  YOU.prefs.theme=t; saveCurrentAccount(); applyPrefs(); rerenderSettings(); toast('App theme: '+t+' 🎨','ok');
}
function setFontScale(v){
  YOU.prefs.fontScale=+v; saveCurrentAccount(); applyPrefs();
  const lab=document.getElementById('fontScaleVal'); if(lab)lab.textContent=v+'%';
}
function setPrefSelect(key,val){
  YOU.prefs[key]=val; saveCurrentAccount(); toast('Preference saved ✓','ok');
}
function settingsSectionHTML(section){
  const a=ACCOUNTS[YOU.username]||{};
  const p=YOU.profile||defaultProfile();
  const prefs=YOU.prefs||defaultPrefs();
  if(section==='account'){
    const sts=[['online','Online','#23a55a'],['idle','Idle','#f0b232'],['dnd','Do Not Disturb','#f23f43'],['offline','Invisible','#80848e']];
    return '<h2>Account</h2><p class="set-sub">Manage your account info, status and profile basics.</p>'
      +'<div class="set-info"><span>ℹ️</span><span>This is a demo account stored in your browser. Real cross-device accounts need the backend in the README.</span></div>'
      +'<label class="f-label">Display Name</label><input type="text" id="setName" value="'+esc(YOU.name)+'" maxlength="32">'
      +'<label class="f-label">Custom status</label><input type="text" id="custStatus" value="'+esc(YOU.customStatus||'')+'" maxlength="60" placeholder="e.g. building Discord² 🚀">'
      +'<label class="f-label">Username</label><input type="text" value="'+esc(YOU.username||'—')+'" disabled style="opacity:.6">'
      +'<label class="f-label">Email</label><input type="text" value="'+esc(YOU.email||'—')+'" disabled style="opacity:.6">'
      +'<label class="f-label">Signed in with</label><p style="color:var(--muted);font-size:.92rem">'+(a.provider==='google'?'Google (demo OAuth)':a.provider==='demo'?'Demo account':'Email & password')+'</p>'
      +'<div style="margin-top:16px"><button class="btn btn-primary" onclick="saveSettings()">Save Account Changes</button></div>'
      +'<label class="f-label">Status</label><div class="status-row">'+sts.map(function(s){ return '<button class="st-opt '+(state.myStatus===s[0]?'on':'')+'" data-st="'+s[0]+'" onclick="setMyStatus(\''+s[0]+'\');rerenderSettings()"><i style="background:'+s[2]+'"></i>'+s[1]+'</button>'; }).join('')+'</div>'
      +'<div class="set-row"><div><h4>Age Group</h4><p>Demo accounts are treated as 18+ for full feature access.</p></div><b style="color:var(--bright)">Adult</b></div>'
      +'<div class="set-row"><div><h4>Account Standing</h4><p>Your account is in good standing.</p></div><b style="color:#3dd27f">Good ✓</b></div>'
      +'<div class="set-row"><div><h4>🏆 Achievements ('+((prefs.achievements||[]).length)+')</h4><p>'+(((prefs.achievements||[]).map(function(id){return (typeof ACHIEVEMENT_LABELS!=='undefined'&&ACHIEVEMENT_LABELS[id])||id;}).join(' · '))||'None yet — send a message, claim a quest, join voice…')+'</p></div></div>'
      +'<div class="set-row"><div><h4>Download your data</h4><p>Export your account, profile and all messages as JSON.</p></div><button class="up-btn" onclick="exportMyData()">⬇ Export</button></div>'
      +'<div class="set-row" style="border-bottom:none"><div><h4>Close your account</h4><p>Permanently delete this demo account, profile and avatar.</p></div><button class="danger-btn" id="deleteAccBtn" style="background:var(--red);border-color:var(--red);color:#fff" onclick="deleteAccount(this)">Delete Account</button></div>';
  }
  if(section==='profiles'){
    const ownedCos=(prefs.ownedCosmetics||[]);
    const decoTiles=DECORATIONS.map(function(d){
      const locked=d.id!=='none'&&ownedCos.indexOf('deco:'+d.id)<0;
      const click=locked?"toast('🔒 Unlock Galaxy/Fire Rings in the Shop (sidebar)','err')":"setProfileField('decoration','"+d.id+"')";
      return '<button class="pick-tile '+(p.decoration===d.id?'on':'')+(locked?' locked-tile':'')+'" onclick="'+click+'"><span class="av'+(d.id!=='none'?' deco-'+d.id:'')+'" style="width:42px;height:42px;margin:0 auto 7px;background:linear-gradient(135deg,#5865f2,#00a8fc)">'+(typeof decoSVG==='function'?decoSVG(d.id):'')+esc(YOU.ini)+'</span><br>'+d.label+'</button>';
    }).join('');
    const styleTiles=NAME_STYLES.map(function(s){
      return '<button class="pick-tile '+(p.nameStyle===s.id?'on':'')+'" onclick="setProfileField(\'nameStyle\',\''+s.id+'\')"><span class="dns dns-'+s.id+'" style="font-size:1.02rem">Kevin</span><br>'+s.label+'</button>';
    }).join('');
    const themeTiles=PROFILE_THEMES.map(function(t){
      return '<button class="pick-tile '+(p.bannerGrad===t.id&&!p.bannerImage?'on':'')+'" onclick="setProfileField(\'bannerGrad\',\''+t.id+'\')"><span class="sw'+(t.animated?' pf-banner-anim':'')+'" style="background:'+t.css+(t.animated?';background-size:280% 280%':'')+'"></span>'+t.label+(t.animated?' 🌊':'')+'</button>';
    }).join('');
    const FX_GLYPH={sparkles:'✨',hearts:'💗',snow:'❄️',leaves:'🍃',bubbles:'🫧',vortex:'🌀',rocks:'🪨',mastery:'◆',fire:'🔥',stars:'★',rain:'🌧️',aurora:'🌌',pride:'🌈',prism:'🔮',comet:'☄️',glow:'💜',neon:'💙',ember:'🧡',gold:'💛'};
    const effectTiles=EFFECTS.map(function(e){
      const locked=e.id!=='none'&&ownedCos.indexOf('fx:'+e.id)<0;
      const click=locked?"toast('🔒 Unlock Prism/Comet in the Shop (sidebar)','err')":"setProfileField('effect','"+e.id+"')";
      return '<button class="pick-tile '+(p.effect===e.id?'on':'')+(locked?' locked-tile':'')+'" onclick="'+click+'"><span class="sw pfx-'+e.id+'" style="background:#2b2d31;display:grid;place-items:center;font-size:1.15rem">'+(FX_GLYPH[e.id]||'')+'</span>'+e.label+'</button>';
    }).join('');
    const npTiles=NAMEPLATES.map(function(n){
      return '<button class="pick-tile '+(p.nameplate===n.id?'on':'')+'" onclick="setProfileField(\'nameplate\',\''+n.id+'\')">'+(n.id==='none'?'<span class="sw" style="background:#2b2d31;display:grid;place-items:center;color:var(--muted)">None</span>':'<span class="sw np-'+n.id+'" style="display:grid;place-items:center;color:#fff;font-weight:800;font-size:.8rem">Kevin</span>')+n.label+'</button>';
    }).join('');
    const conns=(p.connections||[]).map(function(c,i){
      return '<div class="set-row"><div><h4>'+esc(c.icon||'🔗')+' '+esc(c.label)+'</h4><p>'+esc(c.url)+'</p></div><button class="icon-btn" title="Remove connection" onclick="removeConnection('+i+')">✕</button></div>';
    }).join('');
    return '<h2>Profiles</h2><p class="set-sub">Customize your nameplate, avatar decoration, display name style, theme &amp; banner — preview updates live.</p>'
      +'<div class="pf-editor"><div class="pf-editor-col">'
      +'<label class="f-label">Nameplate</label><div class="pick-grid">'+npTiles+'</div>'
      +'<label class="f-label">Avatar &amp; Decoration</label>'
      +'<div style="display:flex;gap:14px;align-items:center;margin-bottom:12px"><div class="av'+decoClass('you')+'" id="setAvatarPrev" style="width:64px;height:64px;font-size:1.1rem;background:'+(YOU.avatarImage?'transparent':'linear-gradient(135deg,#5865f2,#00a8fc)')+'">'+avatarInner('you')+'</div>'
      +'<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="up-btn" onclick="pickFile(\'avatar\')">⬆ Upload avatar</button><button class="up-btn" onclick="removeAvatar()">Remove avatar</button></div></div>'
      +'<div class="pick-grid">'+decoTiles+'</div>'
      +'<label class="f-label">Display Name Style</label><div class="pick-grid">'+styleTiles+'</div>'
      +'<label class="f-label">Profile Effect &amp; Frame</label><div class="pick-grid">'+effectTiles+'</div>'
      +'<label class="f-label">Theme &amp; Banner</label><div class="pick-grid">'+themeTiles+'</div>'
      +'<div style="display:flex;gap:9px;margin-top:12px;flex-wrap:wrap"><button class="up-btn" onclick="pickFile(\'banner\')">⬆ Upload banner image</button>'+(p.bannerImage?'<button class="up-btn" onclick="removeBanner()">Remove banner</button>':'')+'</div>'
      +'<label class="f-label">Bio <span style="float:right;text-transform:none;letter-spacing:0" id="bioCount">'+String(p.bio||'').length+'/190</span></label>'
      +'<textarea id="pfBio" maxlength="190" placeholder="Tell everyone who you are…" oninput="updateBio(this)">'+esc(p.bio||'')+'</textarea>'
      +'<label class="f-label">Pronouns</label><input type="text" id="pfPronouns" maxlength="24" value="'+esc(p.pronouns||'')+'" placeholder="they/them" onchange="setProfileField(\'pronouns\',this.value,true)">'
      +'<label class="f-label">Connections</label>'+(conns||'<p style="color:var(--muted);font-size:.9rem;margin-bottom:8px">No connections yet — add GitHub, Roblox, your site…</p>')
      +'<div style="display:grid;grid-template-columns:1fr 1.4fr auto;gap:9px;margin-top:10px"><input type="text" id="connLabel" placeholder="Label e.g. GitHub"><input type="text" id="connUrl" placeholder="github.com/you"><button class="btn btn-primary btn-sm" onclick="addConnection()">＋ Add</button></div>'
      +'</div><div class="pf-preview-sticky"><label class="f-label" style="margin-top:0">Live Preview</label><div id="profilePreview">'+profileCardHTML('you')+'</div></div></div>';
  }
  if(section==='privacy'){
    return '<h2>Privacy &amp; Safety</h2><p class="set-sub">Control who can message you and send friend requests.</p>'
      +'<label class="f-label">Direct message requests from</label><select onchange="setPrefSelect(\'dmPerms\',this.value)">'
      +['everyone','friends','nobody'].map(function(o){return '<option value="'+o+'" '+(prefs.dmPerms===o?'selected':'')+'>'+o+'</option>';}).join('')+'</select>'
      +toggleHTML('friendRequests','Friend requests','Allow requests from people you find by username')
      +toggleHTML('mentionEveryone','@everyone mentions','Allow @everyone and @here mentions to notify you')
      +'<div class="set-info" style="margin-top:18px"><span>🛡️</span><span>Demo note: these preferences are saved locally on this device only.</span></div>';
  }
  if(section==='password'){
    return '<h2>Password &amp; Security</h2><p class="set-sub">Change your password or add extra protection.</p>'
      +'<label class="f-label">Current password</label><input type="password" id="curPass">'
      +'<label class="f-label">New password</label><input type="password" id="newPass" placeholder="At least 6 characters">'
      +'<div style="margin-top:14px"><button class="btn btn-primary" onclick="changePassword()">Change Password</button></div>'
      +'<label class="f-label">Session token · F12 console login</label>'
      +'<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><input type="password" id="tokField" readonly value="'+esc(YOU.token||(ACCOUNTS[YOU.username]||{}).token||'')+'" style="flex:1;min-width:200px"><button class="up-btn" onclick="toggleTokenVis(this)">👁️ Show</button><button class="up-btn" onclick="copyToken()">Copy</button><button class="mini-warn" onclick="regenToken(this)">Regenerate</button></div>'
      +'<p style="color:var(--muted);font-size:.86rem;line-height:1.6;margin-top:10px">Press <b style="color:var(--bright)">F12</b>, open the Console tab, and run:</p><div class="token-code" style="margin-top:8px">Discord2.login("YOUR_TOKEN")</div>'
      +'<p style="color:var(--muted);font-size:.86rem;line-height:1.6;margin-top:8px">Or stay signed in across refreshes: <span class="token-code" style="display:inline-block;padding:3px 8px">localStorage.setItem(\'d2v2_token\',\'YOUR_TOKEN\')</span> then reload. These are Discord² demo tokens only — never paste a real Discord token anywhere.</p>'
      +toggleHTML('twoFactor','Two-factor authentication (demo toggle)','Extra sign-in step — simulated locally')
      +'<div class="set-row"><div><h4>Active sessions</h4><p>This browser · Discord² demo · now</p></div><b style="color:#3dd27f">Current</b></div>';
  }
  if(section==='appearance'){
    const accents=[['blurple','linear-gradient(135deg,#5865f2,#9b5cff)','Blurple'],['sunset','linear-gradient(135deg,#ff6a3d,#ff2e7e)','Sunset'],['mint','linear-gradient(135deg,#00c48c,#00b3a4)','Mint'],['crimson','linear-gradient(135deg,#ef4444,#b91c1c)','Crimson']];
    const appThemes=[['dark','Dark','#313338'],['light','Light','#f2f3f5'],['midnight','Midnight','#0d0d0f']];
    return '<h2>Appearance</h2><p class="set-sub">App theme, accent color, text size and motion.</p>'
      +'<label class="f-label">App Theme</label><div class="pick-grid">'+appThemes.map(function(t){ return '<button class="pick-tile '+(prefs.theme===t[0]?'on':'')+'" onclick="setAppTheme(\''+t[0]+'\')"><span class="sw" style="background:'+t[2]+';border:1px solid rgba(255,255,255,.15)"></span>'+t[1]+'</button>'; }).join('')+'</div>'
      +'<label class="f-label">Accent Color</label><div class="pick-grid">'+accents.map(function(t){ return '<button class="pick-tile '+(prefs.accent===t[0]?'on':'')+'" data-accent-sw="'+t[0]+'" onclick="setTheme(\''+t[0]+'\')"><span class="sw" style="background:'+t[1]+'"></span>'+t[2]+'</button>'; }).join('')+'</div>'
      +'<label class="f-label">Message text size · <span id="fontScaleVal">'+(prefs.fontScale||100)+'%</span></label><input type="range" min="85" max="125" value="'+(prefs.fontScale||100)+'" oninput="setFontScale(this.value)">'
      +toggleHTML('compact','Compact mode','Tighter message and list spacing')
      +toggleHTML('reduceMotion','Reduce motion','Disable animations across the app')
      +toggleHTML('cursorTrail','Cursor sparkle trail ✨','Leave a trail of stars behind your mouse');
  }
  if(section==='voice'){
    const devOpts=['Default microphone','USB Headset Mic','Built-in Microphone'];
    const spkOpts=['Default output','USB Headset','Built-in Speakers'];
    return '<h2>Voice &amp; Video</h2><p class="set-sub">Demo device settings (no real microphone access in this static build).</p>'
      +'<label class="f-label">Input device</label><select onchange="setPrefSelect(\'mic\',this.value)">'+devOpts.map(function(o){return '<option '+(prefs.mic===o?'selected':'')+'>'+o+'</option>';}).join('')+'</select>'
      +'<label class="f-label">Output device</label><select onchange="setPrefSelect(\'speaker\',this.value)">'+spkOpts.map(function(o){return '<option '+(prefs.speaker===o?'selected':'')+'>'+o+'</option>';}).join('')+'</select>'
      +'<div class="set-row"><div><h4>Mic test</h4><p>Press test to animate the input meter.</p></div><div style="display:flex;align-items:center;gap:12px"><div class="meter" id="micMeter">'+('<i></i>'.repeat(10))+'</div><button class="up-btn" onclick="testMic(this)">Test</button></div></div>'
      +toggleHTML('noiseSuppression','Noise suppression','Filter background noise (demo toggle)')
      +toggleHTML('echoCancellation','Echo cancellation','Remove echo from your mic (demo toggle)');
  }
  if(section==='notifications'){
    return '<h2>Notifications</h2><p class="set-sub">Choose how Discord² alerts you (saved locally).</p>'
      +toggleHTML('notifDesktop','Desktop notifications','Show system notifications')
      +toggleHTML('notifBadges','Unread badges','Show mention counts on servers')
      +toggleHTML('notifSounds','Notification sounds','Play a sound for mentions (demo)')
      +toggleHTML('soundFx','Sound effects','Soft pop when you send or receive a message');
  }
  if(section==='billing'){
    const isNitro=prefs.plan==='nitro';
    return '<h2>Nitro² &amp; Billing</h2><p class="set-sub">Demo billing — no real payments. Current plan: <b style="color:var(--bright)">'+(isNitro?'Nitro² 💎':'Free')+'</b></p>'
      +'<div class="set-row"><div><h4>💎 Nitro²</h4><p>Animated avatar flair, bigger uploads, profile effects — simulated.</p></div>'+(isNitro?'<b style="color:#3dd27f">Active ✓</b>':'<button class="btn btn-primary btn-sm" onclick="setPlan(\'nitro\')">Upgrade (demo)</button>')+'</div>'
      +'<div class="set-row"><div><h4>🚀 Server Boosts</h4><p>You have '+((prefs.boosts||0))+' boost'+((prefs.boosts||0)===1?'':'s')+' (demo).</p></div><button class="up-btn" onclick="buyBoost()">Boost (demo)</button></div>'
      +'<div class="set-row"><div><h4>🎁 Gift Inventory</h4><p>'+(((prefs.gifts||[]).length)?(prefs.gifts||[]).join(', '):'Empty — claim a demo gift below.')+'</p></div><button class="up-btn" onclick="claimGift()">Claim demo gift</button></div>'
      +'<div class="set-row" style="border-bottom:none"><div><h4>💳 Payment method</h4><p>No card on file (demo).</p></div><button class="up-btn" onclick="toast(\'Demo billing: no cards, no charges 💸\')">Add card</button></div>';
  }
  if(section==='language'){
    const langs=['English','Tiếng Việt','日本語','한국어','Español','Français'];
    return '<h2>Language &amp; Region</h2><p class="set-sub">Interface translation is not wired up in this demo — your selection is saved.</p>'
      +'<label class="f-label">Language</label><select onchange="setPrefSelect(\'lang\',this.value)">'+langs.map(function(o){return '<option '+(prefs.lang===o?'selected':'')+'>'+o+'</option>';}).join('')+'</select>'
      +'<label class="f-label">Date format</label><select onchange="setPrefSelect(\'dateFormat\',this.value)">'+['DD MMM YYYY','MM/DD/YYYY','YYYY-MM-DD'].map(function(o){return '<option '+(prefs.dateFormat===o?'selected':'')+'>'+o+'</option>';}).join('')+'</select>';
  }
  return '<h2>Settings</h2>';
}
function setProfileField(key,val,silent){
  YOU.profile[key]=val; saveCurrentAccount(); updateMyAvatarUI(); rerenderSettings();
  if(!silent) toast('Profile updated ✓','ok');
}
function updateBio(el){
  YOU.profile.bio=el.value; saveCurrentAccount();
  const c=document.getElementById('bioCount'); if(c)c.textContent=el.value.length+'/190';
  refreshProfilePreview();
}
function removeBanner(){ YOU.profile.bannerImage=null; saveCurrentAccount(); rerenderSettings(); toast('Banner removed'); }
function addConnection(){
  const label=document.getElementById('connLabel').value.trim();
  const url=document.getElementById('connUrl').value.trim();
  if(!label||!url){ toast('Enter both a label and a URL.','err'); return; }
  const icon=/github/i.test(label+url)?'🐙':/roblox/i.test(label+url)?'🎮':/twitch/i.test(label+url)?'🎬':/youtube/i.test(label+url)?'▶️':'🔗';
  YOU.profile.connections.push({label:label,url:url.replace(/^https?:\/\//,''),icon:icon});
  saveCurrentAccount(); rerenderSettings(); toast('Connection added ✓','ok');
}
function removeConnection(i){ YOU.profile.connections.splice(i,1); saveCurrentAccount(); rerenderSettings(); }
function changePassword(){
  const cur=document.getElementById('curPass').value, nw=document.getElementById('newPass').value;
  const a=ACCOUNTS[YOU.username];
  if(!a||a.passHash!==hashPw(cur,YOU.username)){ toast('Current password is incorrect.','err'); return; }
  if(nw.length<6){ toast('New password must be at least 6 characters.','err'); return; }
  a.passHash=hashPw(nw,YOU.username); saveAccounts(); toast('Password changed ✓','ok');
  document.getElementById('curPass').value=''; document.getElementById('newPass').value='';
}
function setPlan(plan){ YOU.prefs.plan=plan; saveCurrentAccount(); rerenderSettings(); toast('Welcome to Nitro² 💎 (demo)','ok'); if(typeof confettiBurst==='function')confettiBurst(window.innerWidth/2,window.innerHeight/3,70); if(typeof checkAchievement==='function')checkAchievement('nitro'); }
function buyBoost(){ YOU.prefs.boosts=(YOU.prefs.boosts||0)+1; saveCurrentAccount(); rerenderSettings(); toast('Boost added 🚀 (demo)','ok'); }
function claimGift(){ YOU.prefs.gifts=(YOU.prefs.gifts||[]).concat(['🎁 Nitro² Trial']); saveCurrentAccount(); rerenderSettings(); toast('Gift claimed 🎁','ok'); }
let _micTimer=null;
function testMic(btn){
  const meter=document.getElementById('micMeter'); if(!meter)return;
  if(_micTimer){ clearInterval(_micTimer); _micTimer=null; btn.textContent='Test'; meter.querySelectorAll('i').forEach(function(b){b.style.height='8px';b.classList.remove('hot');}); return; }
  btn.textContent='Stop';
  _micTimer=setInterval(function(){
    const bars=meter.querySelectorAll('i'); const lvl=Math.floor(Math.random()*7)+2;
    bars.forEach(function(b,i){ const on=i<lvl; b.style.height=(8+i*2)+'px'; b.classList.toggle('hot',on); });
  },160);
  setTimeout(function(){ if(_micTimer){ clearInterval(_micTimer); _micTimer=null; const b2=btn; if(b2)b2.textContent='Test'; } },4000);
}
function deleteAccount(btn){
  if(btn.dataset.arm!=='1'){ btn.dataset.arm='1'; btn.textContent='Click again to permanently delete'; return; }
  delete ACCOUNTS[YOU.username]; saveAccounts();
  try{ localStorage.removeItem(LS_SES); }catch(e){}
  location.reload();
}
function setTheme(k){
  document.body.dataset.accent=k;
  if(YOU.prefs){ YOU.prefs.accent=k; saveCurrentAccount(); }
  document.querySelectorAll('.theme-sw').forEach(function(el){ el.classList.toggle('on',el.dataset.th===k); });
  document.querySelectorAll('[data-accent-sw]').forEach(function(el){ el.classList.toggle('on',el.dataset.accentSw===k); });
  toast('Accent: '+k+' ✨','ok');
}
function setMyStatus(k){
  state.myStatus=k;
  document.querySelectorAll('.st-opt').forEach(function(el){ el.classList.toggle('on',el.dataset.st===k); });
  const labels={online:'Online',idle:'Idle',dnd:'Do Not Disturb',offline:'Invisible'};
  const dot=document.getElementById('myDot'); if(dot)dot.style.background=STATUS_COLOR[k];
  const lab=document.getElementById('myStatusLabel'); if(lab)lab.textContent=labels[k];
  saveCurrentAccount();
}
function saveSettings(){
  const inp=document.getElementById('setName'); const v=inp?inp.value.trim():'';
  if(v){ YOU.name=v; YOU.ini=initialsOf(v); }
  const cs=document.getElementById('custStatus'); if(cs)YOU.customStatus=cs.value.trim();
  saveCurrentAccount(); updateMyAvatarUI(); renderAll(); rerenderSettings();
  toast('Settings saved 💾','ok');
}
function removeAvatar(){
  YOU.avatarImage=null; saveCurrentAccount(); updateMyAvatarUI();
  const p=document.getElementById('setAvatarPrev');
  if(p){ p.style.background='linear-gradient(135deg,#5865f2,#00a8fc)'; p.innerHTML=avatarInner('you'); }
  refreshProfilePreview();
  toast('Avatar removed');
}
