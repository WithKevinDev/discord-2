function M(user,text,time,extra){ return Object.assign({user:user,text:text,time:time||'Today at 4:2'+Math.floor(Math.random()*9)+' PM',reactions:[]},extra||{}); }
let MESSAGES = {
  'luavify:announcements':[
    M('mika','📢 Luavify v3 is live — faster loader, cleaner keys, zero drama. full changelog pinned.','Today at 9:00 AM',{reactions:[{e:'🚀',n:42},{e:'🔥',n:18}]}),
    M('kai','also: the new docs page is actually readable now. miraculous','Today at 9:02 AM'),
  ],
  'luavify:general':[
    M('mika','morning everyone !! server’s awake before i am, as usual','Today at 9:01 AM',{reactions:[{e:'☀️',n:4}]}),
    M('kai','deployed the new loader build. tests green. vibes green-er','Today at 9:04 AM'),
    {user:'kai',time:'Today at 9:05 AM',poll:{q:'Next feature — ship it or polish it first?',opts:[{t:'Ship it, chaos is fine',v:38},{t:'Polish first, always',v:64},{t:'Add a dark mode for the dark mode',v:117}]}},
    M('rin','the amount of people asking for “just one more feature” today is fictional but somehow real','Today at 12:40 PM',{reactions:[{e:'😭',n:9}]}),
    M('luna','FARMING SEASON SUPREMACY 🌻 unrelated but my crops have never looked better','Today at 12:44 PM'),
  ],
  'luavify:scripts':[
    {user:'kai',time:'Today at 2:41 PM',text:'finally cleaned up the key system. one function, zero spaghetti:',code:'local keys = Luavify.new({\n  mode = "whitelist",\n  hwid = true,\n})\nkeys:issue(userId, { days = 30 })'},
    M('ivy','reviewed — that cleanup is *chef’s kiss*','Today at 2:44 PM',{reactions:[{e:'👏',n:6}]}),
  ],
  'luavify:support':[ M('nova','stuck on setup? drop your error here and someone awake will help. usually mika','Today at 10:15 AM') ],
  'kam:general':[ M('rin','new drop is live, go break it (affectionately)','Today at 1:12 PM',{reactions:[{e:'🔥',n:23}]}) ],
  'kam:showcase':[ M('luna','my UI refresh is finally done, thoughts?? it only took 400 re-renders','Today at 11:20 AM',{reactions:[{e:'✨',n:14}]}) ],
  'clean:general':[ M('zed','quietest channel on discord and somehow the coziest','Today at 8:30 AM') ],
  'clean:updates':[ M('mika','v2.4 changelog: less lag, more polish, one very smug bugfix','Today at 8:33 AM') ],
  'nexus:general':[
    M('nova','stage at 8pm friday. ranked horror games. the poll has spoken (voting was rigged)','Today at 9:07 AM',{reactions:[{e:'👀',n:12},{e:'🍿',n:8}]}),
    M('rin','2 hours into the stream and chat still refuses to let me touch the ranked button','Today at 12:40 PM',{reactions:[{e:'🔥',n:24}]}),
    M('mika','@rin do NOT clip that, i will find you','Today at 12:45 PM'),
  ],
  'nexus:clips':[
    {user:'kai',time:'Today at 3:58 PM',text:'IT HAPPENED. 1v5. NO SCOPE FINALE. one click clip btw',embed:{title:'Kai — the 1v5 that broke the server',desc:'Captured automatically by Discord² Clip. 47 seconds of pure disbelief.',dur:'0:47',tag:'🔴 CLIP'}},
    M('luna','the way i watched this ELEVEN times','Today at 4:01 PM',{reactions:[{e:'🔥',n:31}]}),
  ],
  'nexus:memes':[
    M('zed','me: opens discord to check one notification\nme, 40 minutes later: has a full stage audience','Today at 11:20 AM',{reactions:[{e:'💀',n:19}]}),
  ],
  'moon:general':[ M('ivy','quiet in here. suspiciously quiet','Today at 7:12 AM') ],
  'syncrypt:general':[ M('kai','encrypted vibes, decrypted friendships','Today at 6:02 PM',{reactions:[{e:'🔐',n:7}]}) ],
  'syncrypt:releases':[ M('nova','build 12.4 is out. notes pinned 📌','Today at 6:05 PM') ],
};
let DMS = {
  mika:[M('mika','yooo did you see the new stage audio?? it sounds like we are in the same room','Today at 3:12 PM'),M('you','RIGHT? the spatial thing is actually crazy'),M('mika','we are SO back. friday horror night, no backing out 😈')],
  kai:[M('kai','sent u the clip. WATCH THE LAST FRAME','Today at 4:00 PM'),M('you','i watched it 11 times kai')],
  nova:[M('nova','poll results are in and democracy is rigged (it is not)','Today at 9:20 AM')],
  luna:[M('luna','your farm is looking tragic btw. i fixed it. you’re welcome 🌻')],
};
const BOT_REPLIES = [
  'ok wait that is actually so real','no because why did that work 😭','W take honestly','this is going in the highlight reel btw',
  'clip it. CLIP IT.','the fact that this happened here of all places','strong agree, fight me','stage at 8?? i am THERE',
  'discord² really said “watch this” and fixed everything','LMAO the timing of that message is criminal 💀'
];
const EMOJIS = ['😀','😂','😭','🔥','👀','🍿','💀','❤️','👍','🎉','🚀','🏆','😈','✨','🌻','🎮','👏','🫡','💯','⭐','🎬','🤯','🥳','🙌','👻','🐸','🌙','⚡'];
const FRIEND_EXTRA = ['mika','kai','nova','rin','zed','luna','theo','ivy'];
