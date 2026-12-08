"use strict";
firebase.initializeApp({apiKey:"AIzaSyBEtMYOTg4fBGyShbULdGCuW76nwlUIfiI",authDomain:"ethosgames-a1bc1.firebaseapp.com",projectId:"ethosgames-a1bc1",storageBucket:"ethosgames-a1bc1.firebasestorage.app",messagingSenderId:"877649560017",appId:"1:877649560017:web:598a7bc006323627ab60f0"});
const db=firebase.firestore(),auth=firebase.auth();
auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(()=>{});
const ADMIN="ericaguera02@gmail.com",OUSIFY="https://ousify-main.vercel.app/",PANIC="https://docs.google.com/document/";

/* ---------- Utils ---------- */
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeUrl=u=>{try{const x=new URL(String(u||"").trim());return/^https?:$/.test(x.protocol)?x.href:""}catch{return""}};
const rd=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const wr=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const coll=new Intl.Collator("es",{sensitivity:"base",numeric:true});
let toastT;
function toast(m,err){const t=$("toast");t.textContent=m;t.className="toast show"+(err?" err":"");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("show"),2600)}
const typing=()=>/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);

/* ---------- Temas y tienda ---------- */
const THEMES={fosforo:{n:"Fósforo",h:135,p:0},cian:{n:"Cian",h:184,p:150},ambar:{n:"Ámbar",h:42,p:150},violeta:{n:"Violeta",h:270,p:200},rosa:{n:"Rosa",h:330,p:200},dorado:{n:"Dorado",h:35,p:500}};
const ICONS=["🎮","👾","🚀","🦊","🐉","💎","⭐","🎅","🦌","⛄","🧝","👑"];
function applyTheme(k){const t=THEMES[k]||THEMES.fosforo;document.documentElement.style.setProperty("--h",t.h);document.querySelector('meta[name=theme-color]').content=`hsl(${t.h} 60% 3.5%)`}

/* ---------- Estado (local; la nube con Google queda en el roadmap) ---------- */
let user=null,S=null;
const defState=e=>({coins:0,xp:0,streak:{last:null,count:0},inv:["fosforo"],theme:"fosforo",name:(e||"Jugador").split("@")[0].slice(0,16),icon:"🎮",premium:false,claimed:[],opened:{},lite:false});
function load(u){const b=defState(u.email),s=rd("ethos_s_"+u.uid,null);S=s&&typeof s==="object"?{...b,...s,streak:{...b.streak,...(s.streak||{})}}:b;
  ["inv","claimed"].forEach(k=>{if(!Array.isArray(S[k]))S[k]=b[k]});if(!S.opened||typeof S.opened!=="object")S.opened={}}
const save=()=>user&&wr("ethos_s_"+user.uid,S);
const level=()=>Math.min(30,Math.floor(S.xp/500));
function anim(el,to){const from=parseInt(el.textContent.replace(/\D/g,""))||0,t0=performance.now();const f=n=>{const p=Math.min(1,(n-t0)/500);el.textContent=Math.round(from+(to-from)*p).toLocaleString("es");if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
function addCoins(n){S.coins=Math.max(0,S.coins+n);save();paintTop();if(n>0)toast("+"+n+" 🪙")}
function addXP(n){const l=level();S.xp+=n;save();if(level()>l){toast("⬆ Nivel "+level()+" del pase");}}
function paintTop(){anim($("coinsTop"),S.coins);$("meIcon").textContent=S.icon;$("meName").textContent=S.name;$("stStreak").textContent=S.streak.count+"d";$("stLvl").textContent=level();document.body.classList.toggle("lite",S.lite)}
function streak(){const d=new Date(),today=d.toDateString();if(S.streak.last===today)return;
  const y=new Date(d.getFullYear(),d.getMonth(),d.getDate()-1).toDateString();
  S.streak.count=S.streak.last===y?S.streak.count+1:1;S.streak.last=today;
  const c=S.streak.count;addCoins(Math.min(25,5*c));addXP(50+20*Math.min(c,30));if(c===7)addCoins(50);if(c===30)addCoins(200);save()}

/* ---------- Auth ---------- */
let reg=false;
const AERR={"auth/invalid-email":"El correo no es válido.","auth/user-not-found":"No existe una cuenta con ese correo.","auth/wrong-password":"Contraseña incorrecta.","auth/invalid-credential":"Correo o contraseña incorrectos.","auth/email-already-in-use":"Ese correo ya tiene cuenta.","auth/weak-password":"Usa al menos 6 caracteres.","auth/too-many-requests":"Demasiados intentos. Espera un momento.","auth/network-request-failed":"Sin conexión. Revisa tu red."};
$("aToggle").onclick=()=>{reg=!reg;$("aTitle").textContent=reg?"REGISTRO":"ETHOS";$("aSub").textContent=reg?"Crea una cuenta nueva":"Inicia sesión para continuar";$("aBtn").textContent=reg?"Registrarse":"Entrar";$("aToggle").textContent=reg?"¿Ya tienes cuenta? Inicia sesión":"¿No tienes cuenta? Regístrate";$("aMsg").textContent=""};
$("aBtn").onclick=async()=>{const e=$("aEmail").value.trim(),p=$("aPass").value;if(!e||!p)return $("aMsg").textContent="Escribe tu correo y tu contraseña.";
  $("aBtn").disabled=true;$("aMsg").style.color="var(--mut)";$("aMsg").textContent="Procesando…";
  try{if(reg){const c=await auth.createUserWithEmailAndPassword(e,p);await c.user.sendEmailVerification();$("aMsg").textContent="Te enviamos un correo. Verifícalo y vuelve a entrar.";await auth.signOut();reg=true;$("aToggle").click()}
    else await auth.signInWithEmailAndPassword(e,p)}
  catch(x){$("aMsg").style.color="var(--red)";$("aMsg").textContent=AERR[x.code]||"No se pudo entrar. Inténtalo de nuevo."}
  $("aBtn").disabled=false};
[$("aEmail"),$("aPass")].forEach(i=>i.addEventListener("keydown",e=>{if(e.key==="Enter")$("aBtn").click()}));
auth.onAuthStateChanged(u=>{
  if(u){if(!u.emailVerified&&u.email.toLowerCase()!==ADMIN){$("aMsg").style.color="var(--red)";$("aMsg").textContent="Verifica tu correo antes de entrar.";auth.signOut();return}
    user=u;load(u);applyTheme(S.theme);$("auth").hidden=true;$("app").hidden=false;paintTop();streak();route();loadGames()}
  else{user=null;S=null;if(unsub){unsub();unsub=null}$("auth").hidden=false;$("app").hidden=true;$("aPass").value=""}});
const isAdmin=()=>!!user&&user.email.toLowerCase()===ADMIN;

/* ---------- Juegos ---------- */
let games=[],cat="ALL",favs=rd("ethos_favs",[]),recent=rd("ethos_recent",[]),current=null,unsub=null,first=true;
function loadGames(){
  const c=rd("ethos_cache_games",[]);
  if(Array.isArray(c)&&c.length){games=c.filter(j=>j&&safeUrl(j.url));paint()}else $("gAll").innerHTML="<div class='skel'></div>".repeat(6);
  unsub=db.collection("games").onSnapshot(s=>{games=s.docs.map(d=>({id:d.id,...d.data()}));wr("ethos_cache_games",games);paint()},
    e=>{console.error(e);toast("Sin conexión: mostrando la copia guardada",true);paint()})}
function card(j){
  const logo=safeUrl(j.logo),n=(j.nombre||"").trim()||"?",f=favs.includes(j.id);
  return `<article class="card" tabindex="0" role="button" aria-label="Jugar a ${esc(n)}" data-id="${esc(j.id)}"><div class="tile">${logo?`<img src="${esc(logo)}" alt="" loading="lazy" onerror="this.remove()">`:`<span class="no">&gt; LOGO<br>PRONTO</span>`}</div><button class="fav" data-fav="${esc(j.id)}" aria-label="${f?"Quitar de favoritos":"Añadir a favoritos"}">${f?"★":"☆"}</button><div class="info"><h3>${esc(n)}</h3>${j.category?`<span class="tag">${esc(j.category)}</span>`:""}</div></article>`}
function paint(){if(!S)return;
  $("stGames").textContent=games.length;$("stFavs").textContent=favs.length;
  const rec=recent.map(id=>games.find(j=>j.id===id)).filter(Boolean).slice(0,4);
  $("secRec").hidden=!rec.length;$("gRec").innerHTML=rec.map(card).join("");
  const nw=[...games].sort((a,b)=>(b.timestamp||0)-(a.timestamp||0)).slice(0,4);
  $("gNew").innerHTML=nw.length?nw.map(card).join(""):"<p class='empty'>Aún no hay juegos.</p>";
  const n={};games.forEach(j=>{if(j.category)n[j.category]=(n[j.category]||0)+1});
  const it=[["ALL","Todos",games.length],...Object.keys(n).sort(coll.compare).map(c=>[c,c,n[c]])];if(favs.length)it.push(["FAVS","★ Favoritos",favs.length]);
  $("chips").innerHTML=it.map(([k,l,c])=>`<button class="chip ${cat===k?"on":""}" data-cat="${esc(k)}">${esc(l)}<small>${c}</small></button>`).join("");
  const f=norm($("q").value.trim()),o=$("sort").value;
  const res=games.filter(j=>(!f||norm(j.nombre).includes(f)||norm(j.category).includes(f))&&(cat==="ALL"||(cat==="FAVS"?favs.includes(j.id):j.category===cat)));
  res.sort((a,b)=>{if(o==="new")return(b.timestamp||0)-(a.timestamp||0);if(o==="pop")return(S.opened[b.id]||0)-(S.opened[a.id]||0)||coll.compare(a.nombre||"",b.nombre||"");
    if(o==="fav"){const d=favs.includes(b.id)-favs.includes(a.id);if(d)return d}return coll.compare(a.nombre||"",b.nombre||"")});
  $("gAll").innerHTML=res.length?res.map(card).join(""):"<p class='empty'>Ningún juego coincide. Prueba con otra palabra o categoría.</p>";
  $("count").textContent=res.length+(res.length===1?" juego":" juegos");
  if(first&&games.length){first=false;["gAll","gNew","gRec"].forEach(i=>$(i).classList.add("stagger"));setTimeout(()=>["gAll","gNew","gRec"].forEach(i=>$(i).classList.remove("stagger")),900);document.querySelectorAll(".card").forEach((c,i)=>c.style.animationDelay=Math.min(i,10)*40+"ms")}
  if(!$("app").hidden&&location.hash==="#/admin")paintAdmin();
  if(location.hash==="#/shop"||location.hash==="#/pass")return}
function onCards(e){
  const fv=e.target.closest("[data-fav]");
  if(fv){e.stopPropagation();const id=fv.dataset.fav,was=favs.includes(id);favs=was?favs.filter(x=>x!==id):[...favs,id];wr("ethos_favs",favs);if(cat==="FAVS"&&!favs.length)cat="ALL";paint();
    if(!was){const b=document.querySelector(`[data-fav="${CSS.escape(id)}"]`);if(b)b.classList.add("pop")}return}
  const c=e.target.closest(".card[data-id]");if(c)open_(games.find(j=>j.id===c.dataset.id))}
["gAll","gNew","gRec"].forEach(i=>{const el=$(i);el.addEventListener("click",onCards);el.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("card")){e.preventDefault();e.target.click()}})});
$("chips").addEventListener("click",e=>{const b=e.target.closest("[data-cat]");if(b){cat=b.dataset.cat;paint()}});
$("q").addEventListener("input",paint);$("sort").addEventListener("change",paint);
$("qHome").addEventListener("input",e=>{$("q").value=e.target.value;location.hash="#/games";e.target.value="";paint();$("q").focus()});
$("btnRnd").onclick=()=>{const p=games.filter(j=>safeUrl(j.url));if(!p.length)return toast("No hay juegos disponibles",true);open_(p[Math.floor(Math.random()*p.length)])};

/* ---------- Reproductor ---------- */
let wt=null;
function open_(j){const u=j&&safeUrl(j.url);if(!u)return toast("La URL de este juego no es válida",true);
  recent=[j.id,...recent.filter(x=>x!==j.id)].slice(0,8);wr("ethos_recent",recent);
  S.opened[j.id]=(S.opened[j.id]||0)+1;addXP(10);
  if(j.noEmbed){window.open(u,"_blank","noopener");paint();return}
  current=j;$("pTitle").textContent=j.nombre||"";$("pFrame").src=u;$("pLd").hidden=false;$("pWarn").hidden=true;$("player").hidden=false;document.body.style.overflow="hidden";
  clearTimeout(wt);wt=setTimeout(()=>{if(current===j)$("pWarn").hidden=false},7000);paint()}
$("pFrame").addEventListener("load",()=>{if(!current)return;$("pLd").hidden=true;$("pWarn").hidden=true;clearTimeout(wt)});
function close_(){clearTimeout(wt);$("pFrame").src="about:blank";$("player").hidden=true;document.body.style.overflow="";current=null;paint()}
function tab(){if(!current)return;const u=safeUrl(current.url);window.open(u,"_blank","noopener");close_()}
$("pClose").onclick=close_;$("pTab").onclick=tab;$("pWTab").onclick=tab;$("pWX").onclick=()=>{$("pWarn").hidden=true;clearTimeout(wt)};
$("pFull").onclick=()=>$("pFrame").requestFullscreen&&$("pFrame").requestFullscreen();
$("pReload").onclick=()=>{const f=$("pFrame");f.src=f.src;$("pLd").hidden=false};
function panic(){try{$("pFrame").src="about:blank";$("mFrame").src="about:blank"}catch{}location.replace(PANIC)}
$("pPanic").onclick=panic;
let lastEsc=0;
addEventListener("keydown",e=>{
  if(e.key==="Escape"){const n=Date.now();if(n-lastEsc<900)return panic();lastEsc=n;if(!$("player").hidden)close_();else $("meModal").hidden=true;return}
  if(typing()||e.ctrlKey||e.metaKey||e.altKey||!S)return;
  if(e.key==="m"||e.key==="M")return music();
  if(e.key==="/"&&$("player").hidden){e.preventDefault();const q=location.hash==="#/games"?$("q"):$("qHome");(q.offsetParent?q:$("qHome")).focus()}});

/* ---------- Música ---------- */
function music(){const m=$("music");if(m.hidden){m.hidden=false;if(!$("mFrame").src||$("mFrame").src==="about:blank")$("mFrame").src=OUSIFY}else{m.hidden=true;$("mFrame").src="about:blank"}}
$("btnMusic").onclick=music;$("mX").onclick=music;
$("btnLite").onclick=()=>{S.lite=!S.lite;save();paintTop();toast(S.lite?"Modo ligero activado":"Efectos CRT activados")};

/* ---------- Pase ---------- */
const reward=(l,prem)=>{const base=10+l*4;
  if(prem&&l%10===0)return{t:"theme",id:["violeta","rosa","dorado"][l/10-1],ic:"🎨"};
  if(prem&&l%5===0)return{t:"xp",n:100,ic:"✨"};
  return{t:"coins",n:prem?base*2:base,ic:"🪙"}};
const rName=r=>r.t==="theme"?"Tema "+THEMES[r.id].n:r.t==="xp"?r.n+" XP":r.n+" monedas";
function paintPass(){const l=level(),p=l>=30?100:(S.xp%500)/5;
  $("passHead").innerHTML=`<span class="lv">NIVEL ${l} / 30</span><div class="pbarx"><b style="width:${p}%"></b></div><small>${S.xp.toLocaleString("es")} XP · +10 XP por juego, +XP diaria por racha</small>${S.premium?`<small style="color:var(--gold)">✓ Premium activo</small>`:`<button class="btn sm" id="buyPrem" style="justify-self:start">Premium · 800 🪙</button>`}`;
  if($("buyPrem"))$("buyPrem").onclick=()=>{if(S.coins<800)return toast("Te faltan "+(800-S.coins)+" monedas",true);S.coins-=800;S.premium=true;save();paintTop();paintPass();toast("⭐ Premium desbloqueado")};
  let h="";for(let i=1;i<=30;i++){h+=`<div class="lvl ${l>=i?"ok":""} ${l===i?"cur":""}"><b>${i}</b>${[0,1].map(pr=>{const r=reward(i,!!pr),k=(pr?"p":"f")+i,done=S.claimed.includes(k);
    const btn=done?`<button class="btn sm" disabled>✓ Reclamado</button>`:l<i?`<button class="btn sm" disabled>🔒</button>`:pr&&!S.premium?`<button class="btn sm" disabled>⭐ Premium</button>`:`<button class="btn sm primary" data-claim="${k}">Reclamar</button>`;
    return `<div class="rw ${pr?"prem":""}"><small>${pr?"PREMIUM":"GRATIS"}</small><span class="ic">${r.ic}</span><span>${esc(rName(r))}</span>${btn}</div>`}).join("")}</div>`}
  $("track").innerHTML=h;const cur=$("track").querySelector(".cur");if(cur)cur.scrollIntoView({inline:"center",block:"nearest"})}
$("track").addEventListener("click",e=>{const b=e.target.closest("[data-claim]");if(!b)return;const k=b.dataset.claim,pr=k[0]==="p",i=+k.slice(1);
  if(S.claimed.includes(k)||level()<i||(pr&&!S.premium))return;const r=reward(i,pr);S.claimed.push(k);
  if(r.t==="coins")addCoins(r.n);else if(r.t==="xp")addXP(r.n);else if(!S.inv.includes(r.id)){S.inv.push(r.id);toast("🎨 Tema desbloqueado: "+THEMES[r.id].n)}else addCoins(100);
  save();paintPass()});

/* ---------- Tienda ---------- */
function paintShop(){$("shop").innerHTML=Object.entries(THEMES).map(([k,t])=>{const own=S.inv.includes(k),on=S.theme===k;
  return `<div class="item ${on?"on":""}"><div class="sw" style="background:hsl(${t.h} 100% 63%)"></div><h4>Tema ${esc(t.n)}</h4>${own?`<button class="btn sm ${on?"":"primary"}" data-eq="${k}">${on?"En uso":"Usar"}</button>`:`<b>${t.p} 🪙</b><button class="btn sm primary" data-buy="${k}" ${S.coins<t.p?"disabled":""}>Comprar</button>`}</div>`}).join("")}
$("shop").addEventListener("click",e=>{const b=e.target.closest("[data-buy]"),q=e.target.closest("[data-eq]");
  if(b){const k=b.dataset.buy,t=THEMES[k];if(!t||S.inv.includes(k)||S.coins<t.p)return;S.coins-=t.p;S.inv.push(k);S.theme=k;applyTheme(k);save();paintTop();paintShop();toast("✓ Compraste el tema "+t.n)}
  if(q){S.theme=q.dataset.eq;applyTheme(S.theme);save();paintShop()}});

/* ---------- Perfil ---------- */
function paintMe(){$("icons").innerHTML=ICONS.map(i=>`<button data-ic="${i}" class="${S.icon===i?"on":""}">${i}</button>`).join("");$("nameIn").value=S.name}
$("btnMe").onclick=()=>{paintMe();$("meModal").hidden=false};$("meClose").onclick=()=>$("meModal").hidden=true;
$("icons").addEventListener("click",e=>{const b=e.target.closest("[data-ic]");if(b){S.icon=b.dataset.ic;save();paintTop();paintMe()}});
$("nameSave").onclick=()=>{const n=$("nameIn").value.trim();if(!n)return toast("Escribe un nombre",true);S.name=n.slice(0,16);save();paintTop();toast("Nombre actualizado")};
$("btnOut").onclick=()=>{$("meModal").hidden=true;auth.signOut()};
$("btnReset").onclick=()=>{if(!confirm("¿Borrar monedas, nivel, temas y racha? No se puede deshacer."))return;localStorage.removeItem("ethos_s_"+user.uid);load(user);applyTheme(S.theme);save();paintTop();$("meModal").hidden=true;route();toast("Progreso borrado")};
$("meModal").addEventListener("click",e=>{if(e.target===$("meModal"))$("meModal").hidden=true});

/* ---------- Admin (la seguridad real va en las reglas de Firestore) ---------- */
function paintAdmin(){if(!isAdmin()){$("aList").innerHTML="<p class='empty'>No tienes acceso.</p>";return}
  $("aList").innerHTML=[...games].sort((a,b)=>coll.compare(a.nombre||"",b.nombre||"")).map(j=>`<div class="arow"><span>${esc(j.nombre||"?")} <small class="tag">${esc(j.category||"Sin cat.")}${j.noEmbed?" ↗":""}</small></span><button class="btn sm danger" data-del="${esc(j.id)}">Eliminar</button></div>`).join("")||"<p class='empty'>No hay juegos.</p>"}
$("aForm").addEventListener("submit",async e=>{e.preventDefault();if(!isAdmin())return;
  const url=safeUrl($("fUrl").value),lr=$("fLogo").value.trim(),logo=lr?safeUrl(lr):"";if(!url||(lr&&!logo))return toast("Revisa las URLs",true);
  try{await db.collection("games").add({nombre:$("fNom").value.trim(),url,category:$("fCat").value.trim(),logo,noEmbed:$("fNoEmb").checked,timestamp:Date.now()});$("aForm").reset();toast("Juego guardado")}
  catch(x){toast(x.code==="permission-denied"?"Sin permisos en Firestore":"No se pudo guardar",true)}});
$("aList").addEventListener("click",async e=>{const b=e.target.closest("[data-del]");if(!b||!isAdmin())return;const j=games.find(x=>x.id===b.dataset.del);
  if(j&&confirm('¿Eliminar "'+j.nombre+'"?'))try{await db.collection("games").doc(j.id).delete();toast("Eliminado")}catch{toast("No se pudo eliminar",true)}});

/* ---------- Rutas ---------- */
function route(){if(!S)return;const h=location.hash.replace(/^#\/?/,""),v=["games","pass","shop","admin"].includes(h)?h:"home";
  document.querySelectorAll(".view").forEach(s=>s.hidden=s.dataset.view!==v);
  document.querySelectorAll("[data-nav]").forEach(a=>a.classList.toggle("on",a.dataset.nav===v));
  document.title={home:"Ethos — Biblioteca de juegos",games:"Juegos — Ethos",pass:"Pase — Ethos",shop:"Tienda — Ethos",admin:"Admin — Ethos"}[v];
  if(v==="pass")paintPass();if(v==="shop")paintShop();if(v==="admin")paintAdmin();scrollTo(0,0)}
addEventListener("hashchange",route);
