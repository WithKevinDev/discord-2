/* ================= DATA ================= */
const USERS = {
  mika:{name:'Mika', color:'#f9a8d4', grad:'linear-gradient(135deg,#f472b6,#a855f7)', ini:'MI', status:'online', activity:'Listening to Spotify'},
  kai:{name:'Kai', color:'#67e8f9', grad:'linear-gradient(135deg,#22d3ee,#5865f2)', ini:'KA', status:'online', activity:'Playing Valorant'},
  nova:{name:'Nova', color:'#c4b5fd', grad:'linear-gradient(135deg,#8b5cf6,#ec4899)', ini:'NV', status:'idle', activity:'Watching a stage'},
  rin:{name:'Rin', color:'#fcd34d', grad:'linear-gradient(135deg,#f59e0b,#f97316)', ini:'RI', status:'online', activity:'Streaming: Ranked grind'},
  zed:{name:'Zed', color:'#86efac', grad:'linear-gradient(135deg,#22c55e,#14b8a6)', ini:'ZE', status:'dnd', activity:'Do not disturb'},
  luna:{name:'Luna', color:'#93c5fd', grad:'linear-gradient(135deg,#3b82f6,#06b6d4)', ini:'LU', status:'online', activity:'Playing Stardew Valley'},
  theo:{name:'Theo', color:'#fca5a5', grad:'linear-gradient(135deg,#ef4444,#f43f5e)', ini:'TH', status:'offline', activity:''},
  ivy:{name:'Ivy', color:'#a5b4fc', grad:'linear-gradient(135deg,#6366f1,#8b5cf6)', ini:'IV', status:'offline', activity:''},
  modbot:{name:'AutoMod', color:'#b5bac1', grad:'linear-gradient(135deg,#4b5563,#374151)', ini:'🛡️', status:'online', activity:'Moderating this server'},
};
function defaultProfile(){ return {bio:'',pronouns:'',bannerImage:null,bannerGrad:'midnight',nameStyle:'basic',decoration:'none',effect:'none',nameplate:'none',connections:[],since:null,badges:[]}; }
function defaultPrefs(){ return {theme:'dark',accent:'blurple',fontScale:100,compact:false,reduceMotion:false,lang:'English',dateFormat:'DD MMM YYYY',dmPerms:'everyone',friendRequests:true,mentionEveryone:true,notifDesktop:true,notifBadges:true,notifSounds:true,soundFx:false,noiseSuppression:true,echoCancellation:true,mic:'Default microphone',speaker:'Default output',twoFactor:false,plan:'free',boosts:0,gifts:[],achievements:[],msgCount:0,cursorTrail:false,joinedVoice:false,hideOnboarding:false,orbs:120,questClaimed:false,hiddenFriends:[],hiddenDMs:[],ownedCosmetics:['deco:none','deco:aurora','deco:ember','deco:frost','deco:gold','deco:crown','deco:orbit','deco:rainbow','deco:pulse','fx:none','fx:glow','fx:neon','fx:ember','fx:gold','fx:aurora','fx:pride','fx:sparkles','fx:stars','fx:rain','fx:snow','fx:fire','deco:sparkles','deco:flames','deco:snow','deco:hearts','deco:electric','fx:hearts','fx:leaves','fx:bubbles','fx:vortex','fx:rocks','fx:mastery','deco:butterflies','deco:wings','deco:halo','deco:horns','deco:starorbit','deco:leavesring','deco:bubblesring','fx:butterflies','fx:petals','fx:coins','fx:lightning','fx:fireflies','fx:nebula','fx:storm']}; }
const BOT_AVATAR_FILES = {mika:'assets/avatars/mika.svg',kai:'assets/avatars/kai.svg',nova:'assets/avatars/nova.svg',rin:'assets/avatars/rin.svg',zed:'assets/avatars/zed.svg',luna:'assets/avatars/luna.svg',theo:'assets/avatars/theo.svg',ivy:'assets/avatars/ivy.svg',modbot:'assets/avatars/modbot.svg'};
Object.keys(BOT_AVATAR_FILES).forEach(function(k){ if(USERS[k])USERS[k].avatarImage=BOT_AVATAR_FILES[k]; });
const BOT_PROFILES = {
  mika:{bio:'Founder of Nexus Lounge 🎉\nStage host · game night enjoyer',bannerGrad:'sunset',nameStyle:'gradient',decoration:'orbit',effect:'sparkles',nameplate:'sunset',pronouns:'she/her',since:'14 Mar 2019',badges:['👑 Owner','⭐ OG','💎 Nitro'],connections:[{label:'Nexus Lounge',url:'https://discord.com'}]},
  kai:{bio:'Clip farmer. If it moved, I clipped it.\n@kai on everything',bannerGrad:'ocean',nameStyle:'neon',decoration:'bubblesring',effect:'bubbles',nameplate:'ocean',since:'02 Jun 2020',badges:['🎮 Apex','🔥 Clip Lord'],connections:[{label:'Twitch',url:'https://twitch.tv'}]},
  nova:{bio:'Poll enthusiast (rigged, allegedly).\nAsk me about Friday stage.',bannerGrad:'auroraflow',nameStyle:'rainbow',decoration:'starorbit',effect:'nebula',nameplate:'aurora',since:'28 Nov 2019',badges:['⭐ OG','🗳️ Poll Queen']},
  rin:{bio:'Ranked grinder. Support main apology department.',bannerGrad:'ember',nameStyle:'gta',decoration:'flames',effect:'fire',nameplate:'ember',since:'09 Jan 2021',badges:['🔥 Streamer']},
  luna:{bio:'🌻 farming season is every season',bannerGrad:'forest',nameStyle:'basic',decoration:'snow',effect:'snow',nameplate:'none',since:'17 Apr 2022',badges:['🌻 Farmer']},
  zed:{bio:'do not disturb means do not disturb',bannerGrad:'mono',nameStyle:'mono',decoration:'none',effect:'leaves',nameplate:'none',since:'30 Aug 2020',badges:[]},
  theo:{bio:'',since:'11 Feb 2021',badges:[]},
  ivy:{bio:'builds tiny games that mostly work',bannerGrad:'ocean',nameStyle:'basic',decoration:'frost',effect:'none',nameplate:'none',since:'25 May 2022',badges:['🛠️ Dev']},
};
const BOT_BANNER_FILES = {mika:'assets/banners/sunset.svg',kai:'assets/banners/ocean.svg',nova:'assets/banners/aurora.svg',rin:'assets/banners/ember.svg'};
Object.keys(BOT_BANNER_FILES).forEach(function(k){ if(BOT_PROFILES[k])BOT_PROFILES[k].bannerImage=BOT_BANNER_FILES[k]; });
const PROFILE_THEMES = [
  {id:'midnight',label:'Midnight',css:'linear-gradient(135deg,#232428,#2e2f5e)'},
  {id:'ocean',label:'Ocean',css:'linear-gradient(135deg,#082f49,#0369a1,#22d3ee)'},
  {id:'sunset',label:'Sunset',css:'linear-gradient(135deg,#500724,#be185d,#f59e0b)'},
  {id:'ember',label:'Ember',css:'linear-gradient(135deg,#3b0d0d,#b45309,#f59e0b)'},
  {id:'forest',label:'Forest',css:'linear-gradient(135deg,#052e16,#166534,#4ade80)'},
  {id:'aurora',label:'Aurora',css:'linear-gradient(135deg,#2e1065,#6d28d9,#0891b2)'},
  {id:'auroraflow',label:'Aurora Flow',css:'linear-gradient(120deg,#2e1065,#6d28d9,#0891b2,#22d3ee,#2e1065)',animated:true},
  {id:'sunsetdrift',label:'Sunset Drift',css:'linear-gradient(120deg,#500724,#be185d,#f59e0b,#fde68a,#500724)',animated:true},
  {id:'nebula',label:'Nebula',css:'linear-gradient(120deg,#2e1065,#581c87,#be185d,#0ea5e9,#2e1065)',animated:true},
  {id:'toxic',label:'Toxic',css:'linear-gradient(120deg,#052e16,#166534,#84cc16,#052e16)',animated:true},
  {id:'goldrush',label:'Gold Rush',css:'linear-gradient(120deg,#713f12,#b45309,#f59e0b,#fde68a,#713f12)',animated:true},
  {id:'bubblegum',label:'Bubblegum',css:'linear-gradient(135deg,#f9a8d4,#c084fc,#93c5fd)'},
  {id:'mono',label:'Mono',css:'linear-gradient(135deg,#18181b,#3f3f46,#71717a)'},
  {id:'light',label:'Cloud',css:'linear-gradient(135deg,#dbeafe,#bfdbfe,#f5f3ff)'},
];
function themeCss(id){ const t=PROFILE_THEMES.find(function(x){return x.id===id;}); return t?t.css:PROFILE_THEMES[0].css; }
const NAME_STYLES = [
  {id:'basic',label:'Default'},{id:'gradient',label:'Gradient'},{id:'rainbow',label:'Rainbow'},
  {id:'gta',label:'GTA Bold'},{id:'neon',label:'Neon Glow'},{id:'mono',label:'Mono'},
  {id:'fire',label:'Fire'},{id:'ice',label:'Ice'},{id:'gold',label:'Gold Shine'},
  {id:'candy',label:'Candy'},{id:'electric',label:'Electric'},{id:'void',label:'Void'},
];
const DECORATIONS = [
  {id:'none',label:'None'},{id:'orbit',label:'Orbit Rings'},{id:'sparkles',label:'Sparkles'},{id:'flames',label:'Flames 🔥'},{id:'snow',label:'Snowflakes'},{id:'hearts',label:'Hearts 💗'},{id:'electric',label:'Lightning ⚡'},
  {id:'aurora',label:'Aurora Ring'},{id:'rainbow',label:'Rainbow Ring'},{id:'pulse',label:'Heartbeat'},{id:'frost',label:'Frost'},{id:'ember',label:'Ember'},{id:'gold',label:'Gold'},{id:'crown',label:'Crown 👑'},
  {id:'butterflies',label:'Butterflies 🦋'},{id:'wings',label:'Angel Wings'},{id:'halo',label:'Halo 😇'},{id:'horns',label:'Devil Horns'},{id:'starorbit',label:'Star Orbit'},{id:'leavesring',label:'Leaf Ring'},{id:'bubblesring',label:'Bubbles'},
  {id:'galaxy',label:'Galaxy Ring 🔒'},{id:'fire',label:'Fire Ring 🔒'},
];
const EFFECTS = [
  {id:'none',label:'None'},{id:'glow',label:'Blurple Glow'},{id:'neon',label:'Neon'},{id:'ember',label:'Ember'},{id:'gold',label:'Gold'},
  {id:'aurora',label:'Aurora Pulse'},{id:'pride',label:'Rainbow Frame'},{id:'sparkles',label:'Sparkles ✨'},{id:'hearts',label:'Hearts 💗'},{id:'stars',label:'Starfield'},{id:'snow',label:'Snowfall ❄️'},{id:'leaves',label:'Leaves 🍃'},{id:'bubbles',label:'Bubbles 🫧'},{id:'rain',label:'Rain'},{id:'fire',label:'Fire Banner 🔥'},
  {id:'vortex',label:'Vortex 🌀'},{id:'rocks',label:'Rock Slide 🪨'},{id:'mastery',label:'Mastery ◆'},
  {id:'butterflies',label:'Butterflies 🦋'},{id:'petals',label:'Sakura Petals 🌸'},{id:'coins',label:'Gold Coins 🪙'},{id:'lightning',label:'Lightning ⚡'},{id:'fireflies',label:'Fireflies ✨'},{id:'nebula',label:'Nebula 🌌'},{id:'storm',label:'Storm ⛈️'},
  {id:'prism',label:'Prism 🔒'},{id:'comet',label:'Comet 🔒'},
];
const NAMEPLATES = [
  {id:'none',label:'None'},{id:'ember',label:'Ember'},{id:'ocean',label:'Ocean'},{id:'sunset',label:'Sunset'},{id:'aurora',label:'Aurora'},{id:'mono',label:'Mono'},
  {id:'galaxy',label:'Galaxy'},{id:'gold',label:'Gold'},{id:'matrix',label:'Matrix'},
];
const YOU = {name:'kevin', ini:'KV', username:'', email:'', avatarImage:null, profile:defaultProfile(), prefs:defaultPrefs()};
const SERVER_GRADS = [
  'linear-gradient(135deg,#5865f2,#9b5cff)','linear-gradient(135deg,#ef4444,#7f1d1d)',
  'linear-gradient(135deg,#f59e0b,#dc2626)','linear-gradient(135deg,#06b6d4,#3b82f6)',
  'linear-gradient(135deg,#00c48c,#0ea5e9)','linear-gradient(135deg,#ec4899,#8b5cf6)',
  'linear-gradient(135deg,#f472b6,#fb923c)','linear-gradient(135deg,#27272a,#52525b)'
];
const STATUS_COLOR = {online:'#23a55a', idle:'#f0b232', dnd:'#f23f43', offline:'#80848e'};
