let SERVERS = {
  luavify:{name:'Luavify Protector', icon:'L', grad:'linear-gradient(135deg,#ef4444,#7f1d1d)', unread:3,
    cats:[{label:'Text Channels', items:[{id:'announcements',name:'announcements',topic:'official Luavify updates'},{id:'general',name:'general',topic:'talk about anything'},{id:'scripts',name:'scripts',topic:'show your work'},{id:'support',name:'support',topic:'stuck? ask here'}]},
          {label:'Voice Channels', items:[{id:'lounge',name:'Lounge',voice:true,users:['mika','kai']},{id:'stage',name:'Update Stage',voice:true,users:['nova']}]}]},
  kam:{name:'KamScripts', icon:'K', grad:'linear-gradient(135deg,#f59e0b,#dc2626)', unread:5,
    cats:[{label:'Text Channels', items:[{id:'general',name:'general',topic:'welcome to KamScripts'},{id:'showcase',name:'showcase',topic:'your latest drops'}]},
          {label:'Voice Channels', items:[{id:'vc',name:'Hangout',voice:true,users:['rin']}]}]},
  clean:{name:'Clean Hub', icon:'C', grad:'linear-gradient(135deg,#06b6d4,#3b82f6)', unread:0,
    cats:[{label:'Text Channels', items:[{id:'general',name:'general',topic:'clean updates only'},{id:'updates',name:'updates',topic:'changelogs'}]},
          {label:'Voice Channels', items:[{id:'vc',name:'Lobby',voice:true,users:[]}]}]},
  nexus:{name:'Nexus Studios', icon:'N', grad:'linear-gradient(135deg,#5865f2,#9b5cff)', unread:2,
    cats:[{label:'Text Channels', items:[{id:'general',name:'general',topic:'the place everyone lives now'},{id:'clips',name:'clips',topic:'one-tap K60s live here'},{id:'memes',name:'memes',topic:'only the finest pixels'}]},
          {label:'Voice Channels', items:[{id:'lounge',name:'The Lounge',voice:true,users:['luna','zed']},{id:'ranked',name:'Ranked Grind',voice:true,users:['rin']}]}]},
  moon:{name:'MoonSec', icon:'M', grad:'linear-gradient(135deg,#6366f1,#0ea5e9)', unread:0,
    cats:[{label:'Text Channels', items:[{id:'general',name:'general',topic:'general security chat'}]},
          {label:'Voice Channels', items:[{id:'vc',name:'Room 1',voice:true,users:[]}]}]},
  syncrypt:{name:'SynCrypt', icon:'S', grad:'linear-gradient(135deg,#00c48c,#0ea5e9)', unread:1,
    cats:[{label:'Text Channels', items:[{id:'general',name:'general',topic:'encrypted vibes only'},{id:'releases',name:'releases',topic:'new builds'}]},
          {label:'Voice Channels', items:[{id:'vc',name:'Vault',voice:true,users:['ivy']}]}]},
};
if(SERVERS.luavify){ const g=SERVERS.luavify.cats[0].items.find(function(c){return c.id==='general';}); if(g)g.unread=2; const a=SERVERS.luavify.cats[0].items.find(function(c){return c.id==='announcements';}); if(a)a.unread=1; }
if(SERVERS.nexus){ const c=SERVERS.nexus.cats[0].items.find(function(x){return x.id==='clips';}); if(c)c.unread=3; }
const MEMBERS = [
  {cat:'Admins — 2', ids:['mika','modbot'], crown:true},
  {cat:'Online — 6', ids:['you','kai','nova','rin','luna','zed']},
  {cat:'Offline — 2', ids:['theo','ivy']},
];
