// ---------- LOGIN ----------
function signup(){
  if(username.value && password.value){
    localStorage.setItem("user",username.value);
    localStorage.setItem("pass",password.value);
    msg.innerText="Signup successful! Login now.";
  }
}
function login(){
  if(username.value===localStorage.getItem("user") &&
     password.value===localStorage.getItem("pass")){
    window.location="dashboard.html";
  } else msg.innerText="Invalid Login!";
}
function logout(){ window.location="index.html"; }

// ---------- NAVIGATION ----------
function showSection(id){
  document.querySelectorAll(".page").forEach(p=>p.style.display="none");
  document.getElementById(id).style.display="block";
}
showSection("home");

// ---------- BUILT-IN MUSIC BOX ----------
let musicPlaying=false;
let audioCtx, intervalID;

function toggleMusic(){
  if(!musicPlaying){ startMusicBox(); musicPlaying=true; }
  else { stopMusicBox(); musicPlaying=false; }
}

function startMusicBox(){
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const notes=[523,659,784,659,523,659,784,880];
  let i=0;
  intervalID=setInterval(()=>{
    playNote(notes[i],0.3);
    i=(i+1)%notes.length;
  },400);
}
function playNote(freq,duration){
  const osc=audioCtx.createOscillator();
  const gain=audioCtx.createGain();
  osc.frequency.value=freq;
  osc.type="sine";
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  gain.gain.setValueAtTime(0.2,audioCtx.currentTime);
  osc.start();
  osc.stop(audioCtx.currentTime+duration);
}
function stopMusicBox(){
  clearInterval(intervalID);
  if(audioCtx) audioCtx.close();
}

// ---------- REMINDERS ----------
function addReminder(){
  if(!eventName.value||!eventDate.value) return;
  let reminders=JSON.parse(localStorage.getItem("reminders"))||[];
  reminders.push({name:eventName.value,date:eventDate.value});
  localStorage.setItem("reminders",JSON.stringify(reminders));
  displayReminders();
}
function displayReminders(){
  reminderList.innerHTML="";
  let reminders=JSON.parse(localStorage.getItem("reminders"))||[];
  let today=new Date().toISOString().slice(0,10);
  reminders.forEach(r=>{
    let li=document.createElement("li");
    li.innerText=r.name+" - "+r.date;
    if(r.date===today){ alert("🎉 Today is "+r.name+"!"); li.style.color="red"; }
    reminderList.appendChild(li);
  });
}

// ---------- MEMORIES ----------
function addMemory(){
  let file=imageInput.files[0];
  if(!file) return alert("Select image!");
  let reader=new FileReader();
  reader.onload=function(e){
    let memories=JSON.parse(localStorage.getItem("memories"))||[];
    memories.push({image:e.target.result,text:caption.value,doodle:doodle.value});
    localStorage.setItem("memories",JSON.stringify(memories));
    displayMemories();
    loadHomeCollage();
    showSection("scrapbook");
  }
  reader.readAsDataURL(file);
}

function displayMemories(){
  let grid=document.getElementById("scrapbookGrid");
  if(!grid) return;
  grid.innerHTML="";
  let memories=JSON.parse(localStorage.getItem("memories"))||[];
  memories.forEach(m=>{
    let card=document.createElement("div");
    card.className="memory-card";
    card.style.setProperty("--angle",(Math.random()*10-5)+"deg");
    card.innerHTML=`
      <div class="polaroid-tape"></div>
      <div class="collage-doodle">${m.doodle}</div>
      <img src="${m.image}">
      <div class="polaroid-caption">${m.text}</div>`;
    grid.appendChild(card);
  });
}

// ---------- HOME COLLAGE ----------
function loadHomeCollage(){
  let collage=document.getElementById("homeCollage");
  if(!collage) return;
  collage.innerHTML="";
  let doodles=["❤️","⭐","🌸","🦋","🎉","🌈","☀️","💫","🍀","🧸"];
  let memories=JSON.parse(localStorage.getItem("memories"))||[];
  let images = memories.length ? memories.map(m=>m.image)
    : ["https://picsum.photos/300?1","https://picsum.photos/301?2",
       "https://picsum.photos/302?3","https://picsum.photos/303?4"];
  images=images.concat(images);

  images.forEach(src=>{
    let item=document.createElement("div");
    item.className="collage-item";
    item.draggable=true;
    item.style.setProperty("--angle",(Math.random()*10-5)+"deg");

    let tape=document.createElement("div");
    tape.className="polaroid-tape";

    let img=document.createElement("img");
    img.src=src;

    let dood=document.createElement("div");
    dood.className="collage-doodle";
    dood.innerText=doodles[Math.floor(Math.random()*doodles.length)];

    item.appendChild(tape);
    item.appendChild(dood);
    item.appendChild(img);
    collage.appendChild(item);
  });
  enableDrag();
}

// ---------- DRAG ----------
function enableDrag(){
  let items=document.querySelectorAll(".collage-item");
  let dragItem=null;
  items.forEach(item=>{
    item.addEventListener("dragstart",()=>dragItem=item);
    item.addEventListener("dragover",e=>e.preventDefault());
    item.addEventListener("drop",function(){
      if(this!==dragItem) this.parentNode.insertBefore(dragItem,this);
    });
  });
}

// ---------- LOAD ----------
displayReminders();
displayMemories();
loadHomeCollage();
