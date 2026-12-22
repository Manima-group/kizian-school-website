const SCENES=[
 {id:'hero',section:'#home',mode:'full',ignore:['#home .dh-img','#home .dh'],enter:'fromLeft',exit:'fromLeft',width:128,
  place:k=>{const s=R($('#home .dh'));return{x:s.x+s.w*0.71,y:s.b-k.h-s.h*0.05}},
  lines:[
   {text:"Hi there! I'm Kiddo. Welcome to Kidzian, where little minds begin their big adventures!",pose:'wave',expr:'happy',side:'top',onStart:()=>kidSay('#trio .lets',"Hi Kiddo! 👋",2600)},
   {text:"Psst… our admissions are open! Tap “Enroll Now” whenever you're ready.",pose:'pointUpL',expr:'smile',side:'top'}],
  revisit:[{text:"Hello again! 😄",pose:'wave',expr:'happy',side:'top'}],
  mobile:{width:84,place:k=>{const s=R($('#home .dh'));return{x:s.x+s.w*0.66,y:s.b-k.h-s.h*0.04}}}},

 {id:'about',section:'#about',mode:'peek',ignore:['#about .blob-photo img','#about .blob'],enter:'peekL',exit:'fromBottom',width:150,
  place:k=>{const b=R($('#about .blob-photo'));return{x:b.x-k.w*0.38,y:b.y+b.h*0.16-k.h*0.05}},
  lines:[
   {text:"Psst! Want to know what makes Kidzian so special? Let me tell you!",pose:'idle',expr:'happy',side:'top'},
   {text:"It's a home-like place with safety & security, quality educators, and we play to learn!",pose:'idle',expr:'smile',side:'top',onStart:()=>kidSay('.reader-say',"Shh… I'm at the best part! 📖",3000)}],
  revisit:[{text:"Still here! 👀",pose:'idle',expr:'happy',side:'top'}],
  mobile:{width:96}},

 {id:'vision',section:'.approach',mode:'full',enter:'fromBottom',exit:'fromBottom',width:108,
  place:k=>{const t=R($('.approach-grid>div:first-child'));const p=[...document.querySelectorAll('.approach-grid>div:first-child p')].pop();const pb=R(p);return{x:t.x,y:pb.b+14}},
  lines:[
   {text:"We believe every little child deserves a wonderful beginning!",pose:'think',expr:'smile',side:'right'},
   {text:"Learning isn't just about books. We explore, imagine, create and discover something new every day!",pose:'book',expr:'happy',side:'right'}],
  revisit:[{text:"Every child, every voice! 💚",pose:'pointUpR',expr:'smile',side:'right'}]},

 {id:'programs',section:'#programs',mode:'full',enter:'fromRight',exit:'fromRight',width:118,face:'left',
  place:k=>{const row=R($('#programs .sec-row'));return{x:row.r-k.w*1.05,y:row.y-10}},
  lines:[
   {text:"Come on! Let's find the perfect class for your little superstar! Tap a class below.",pose:'pointL',expr:'happy',side:'left'}],
  revisit:[{text:"Tap any class to hear about it! 🎒",pose:'pointL',expr:'smile',side:'left'}],
  mobile:{mode:'peek',width:90,place:k=>{const row=R($('#programs .sec-title'));return{x:innerWidth-k.w*0.95,y:row.y-k.h*0.18}}}},

 {id:'founder',section:'#founder',mode:'perch',ignore:['#founder .founder-card'],enter:'fromRight',exit:'fromRight',width:118,face:'left',
  place:k=>{const c=R($('#founder .founder-card'));return{x:c.r-k.w*1.35,y:c.y-k.h*0.64+6}},
  lines:[
   {text:"Meet the wonderful person behind our Kidzian family!",pose:'pointL',expr:'happy',side:'left'},
   {text:"Mrs. Radha Reddy, our Founder & Director, brings over 15 years in early childhood education.",pose:'pointL',expr:'smile',side:'left'}],
  revisit:[{text:"That's our Radha Ma'am! 💐",pose:'pointL',expr:'happy',side:'left'}]},

 {id:'why',section:'.why',mode:'perch',ignore:['.counters'],enter:'fromBottom',exit:'fromBottom',width:104,
  place:k=>{const c=R($('.counters'));return{x:c.x+c.w*0.62,y:c.y-k.h*0.64+4}},
  lines:[
   {text:"This is one of my favourite places! There's always something fun to explore.",pose:'clap',expr:'laugh',side:'left'}],
  revisit:[{text:"Yay! 👏",pose:'clap',expr:'laugh',side:'left'}]},

 {id:'teachers',section:'#teachers',mode:'full',enter:'fromRight',exit:'fromRight',width:112,face:'left',
  place:k=>{const row=R($('#teachers .sec-row'));return{x:row.r-k.w*1.1,y:row.y-14}},
  lines:[
   {text:"These are the amazing people who help our little learners shine every day!",pose:'wave',expr:'happy',side:'left'}],
  revisit:[{text:"Hi teachers! 👋",pose:'wave',expr:'happy',side:'left'}],
  mobile:{mode:'peek',width:90,place:k=>{const t=R($('#teachers .sec-title'));return{x:innerWidth-k.w*0.95,y:t.y-k.h*0.2}}}},

 {id:'reviews',section:'#reviews',mode:'full',enter:'popIn',exit:'popIn',width:96,
  place:k=>{const h=R($('#reviews .rev-head'));return{x:h.x+h.w*0.52-k.w/2,y:h.b-k.h+8}},
  lines:[
   {text:"Our Kidzian family has some wonderful stories to share!",pose:'tilt',expr:'smile',side:'top',hold:3200}],
  revisit:[],
  mobile:{mode:'peek',width:80,place:k=>{const h=R($('#reviews .sec-title'));return{x:innerWidth-k.w*0.95,y:h.y-k.h*0.25}}}},

 {id:'gallery',section:'#gallery',mode:'hang',enter:'fromTop',exit:'fromTop',width:112,
  place:k=>{const row=R($('#gallery .sec-row'));const sec=R($('#gallery'));return{x:row.r-k.w*1.2,y:sec.y-k.h+k.h*0.02}},
  lines:[
   {text:"Oops! You found me! Look at all these wonderful memories.",pose:'idle',expr:'laugh',side:'left'}],
  revisit:[{text:"Peekaboo! 🙃",pose:'idle',expr:'laugh',side:'left'}],
  mobile:{width:80}},

 {id:'admissions',section:'#visit',mode:'perch',ignore:['#visit .enquiry','#visit .visit-card'],enter:'fromRight',exit:'fromBottom',width:112,face:'left',
  place:k=>{const e=R($('#visit .enquiry'));return{x:e.r-k.w*1.15,y:e.y-k.h*0.64+6}},
  lines:[
   {text:"Ready to begin your little one's adventure? We'd love to welcome you to our Kidzian family!",pose:'pointL',expr:'happy',side:'left'},
   {text:"Have something you'd like to ask? Our Kidzian family is always happy to hear from you!",pose:'wave',expr:'smile',side:'right',
    move:k=>{const c=R($('#visit .visit-card'));return{x:c.x+c.w*0.7-k.w/2,y:c.y-k.h*0.64+6}}}],
  revisit:[{text:"Call 96425 82342 anytime! 📞",pose:'wave',expr:'smile',side:'left'}]},

 {id:'footer',section:'footer',mode:'perch',ignore:['footer'],enter:'fromBottom',exit:'fromBottom',
  width:92,place:k=>{const f=R($('footer'));const c=R($('footer .container'));return{x:c.x+c.w*0.62,y:f.y+14-k.h*0.64}},
  lines:[
   {text:"Thank you for visiting Kidzian! I hope to see you soon!",pose:'bye',expr:'happy',side:'right',hold:4500}],
  revisit:[{text:"Bye-bye! 👋",pose:'bye',expr:'happy',side:'right'}]}
];