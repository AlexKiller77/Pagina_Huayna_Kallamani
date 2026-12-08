"use strict";
const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2, "0");
const clock = seconds => pad(Math.floor(seconds / 60)) + ":" + pad(seconds % 60);
const asset = shot => "assets/story/" + shot.image;
const sceneData = [
  {name:"Una comunidad que siembra", shots:[1,2], type:"tradicion", plan:"Plano general · plano medio", desc:"Se presenta Pucarani, el paisaje del Altiplano y las familias que trabajan la tierra."},
  {name:"La falta de lluvia", shots:[3,4], type:"tradicion", plan:"Primer plano · plano medio", desc:"La sequía genera preocupación. La comunidad acude al conocimiento de los yatiris."},
  {name:"Camino hacia el cerro", shots:[5,6], type:"tradicion", plan:"Plano general", desc:"El yatiri y sus acompañantes ascienden hacia Huayna Kallami y su pequeña laguna."},
  {name:"La elección del agua", shots:[7,8], type:"tradicion", plan:"Plano medio · plano detalle", desc:"Los yatiris observan el agua cristalina y reconocen la importancia de escoger correctamente."},
  {name:"Las tres aguas", shots:[9,10,11], type:"tradicion", plan:"Primer plano · plano detalle", desc:"Se representan jallu uma (lluvia), chhijchi uma (granizo) y juyphi uma (helada), según la tradición."},
  {name:"Retorno a los sembradíos", shots:[12,13], type:"tradicion", plan:"Plano general · plano medio", desc:"El yatiri lleva el agua de lluvia y la esparce sobre los cultivos imitando la lluvia."},
  {name:"La lluvia y el aprendizaje", shots:[14,15], type:"tradicion", plan:"Plano general · plano medio", desc:"La recreación muestra la llegada de la lluvia y el sentido cultural del vínculo con la naturaleza."},
  {name:"Una mirada actual", shots:[16,17], type:"actual", plan:"Plano medio · plano detalle", desc:"La incertidumbre climática conecta el relato con Kallami Alerta, una propuesta de software para agricultores."},
  {name:"Información para actuar", shots:[18,19], type:"actual", plan:"Plano detalle · plano medio", desc:"La aplicación ilustra una alerta de helada y cómo una familia podría tomar decisiones preventivas."},
  {name:"Encuentro de saberes", shots:[20], type:"cierre", plan:"Plano medio", desc:"Se concluye que la tecnología puede complementar la tradición. Se presentan los créditos."}
];
const types = {tradicion:"Relato original",actual:"Reinterpretación",cierre:"Cierre"};
const video = $("film");
let requestedTime = null;
function seekVideo(time) {
  if (video.readyState >= 1) { video.currentTime = time; video.play().catch(()=>{}); }
  else { requestedTime = time; video.load(); }
}
video.addEventListener("loadedmetadata",()=>{
  if (requestedTime!==null) { const t=requestedTime;requestedTime=null;seekVideo(t); }
});
function playAt(time, scroll=true) {
  if (scroll) $("video").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  seekVideo(time);
}
document.querySelectorAll(".chapter").forEach(b=>b.addEventListener("click",()=>playAt(Number(b.dataset.time),false)));
video.addEventListener("timeupdate",()=>{
  const t=video.currentTime;const start=t>=110?110:t>=80?80:0;
  document.querySelectorAll(".chapter").forEach(b=>b.classList.toggle("playing", Number(b.dataset.time)===start));
});

// Guion y storyboard se construyen a partir de las 20 tomas verificadas.
for (const shot of SHOTS) {
  const row=document.createElement("div");row.className="script-row";
  row.innerHTML="<span>"+pad(shot.number)+"</span><time>"+clock(shot.start)+" – "+clock(shot.end)+"</time><span></span>";
  row.lastElementChild.textContent=shot.text;
  $("scriptRows").appendChild(row);
}
const dialog=$("imageDialog");let previousFocus=null;
function openImage(shot, name) {
  previousFocus=document.activeElement;
  $("dialogImage").src=asset(shot);$("dialogImage").alt=name+" — toma "+pad(shot.number);
  $("dialogCaption").textContent="Toma "+pad(shot.number)+" · "+clock(shot.start)+" – "+clock(shot.end)+" · "+shot.text;
  dialog.showModal();$("closeDialog").focus();
}
$("closeDialog").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener("close",()=>previousFocus?.focus());
sceneData.forEach((scene,index)=>{
  const shots=scene.shots.map(n=>SHOTS[n-1]),start=shots[0].start,end=shots[shots.length-1].end;
  const card=document.createElement("article");card.className="story-card";card.dataset.type=scene.type;
  const images=document.createElement("div");images.className="story-images";
  for(const shot of shots){
    const b=document.createElement("button");b.type="button";b.setAttribute("aria-label","Ampliar toma "+shot.number+" de "+scene.name);
    const im=document.createElement("img");im.src=asset(shot);im.alt=scene.name+" · toma "+shot.number;im.loading="lazy";
    const number=document.createElement("span");number.textContent=pad(shot.number);
    b.append(im,number);b.addEventListener("click",()=>openImage(shot,scene.name));images.appendChild(b);
  }
  const info=document.createElement("div");info.className="story-info";
  info.innerHTML='<div class="story-top"><span>ESCENA '+pad(index+1)+' · '+types[scene.type]+'</span><time>'+clock(start)+' – '+clock(end)+'</time></div><h3>'+scene.name+'</h3><p>'+scene.desc+'</p><span class="shot-type">'+scene.plan+' · '+(end-start)+' s · '+shots.length+' '+(shots.length===1?"imagen":"imágenes")+'</span>';
  const jump=document.createElement("button");jump.className="jump";jump.textContent="Reproducir esta escena";jump.addEventListener("click",()=>playAt(start));info.appendChild(jump);
  card.append(images,info);$("storyboardGrid").appendChild(card);
});
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{
  const type=b.dataset.filter;
  document.querySelectorAll(".tab").forEach(t=>{const on=t===b;t.classList.toggle("active",on);t.setAttribute("aria-pressed",String(on));});
  document.querySelectorAll(".story-card").forEach(c=>c.hidden=type!=="all"&&c.dataset.type!==type);
}));

const journey=[
  ["Mundo ordinario","La comunidad vive de los sembradíos y espera la lluvia durante la siembra."],
  ["Llamado","La ausencia de lluvia genera una necesidad urgente de agua."],
  ["Duda","La comunidad enfrenta la incertidumbre: ¿cómo favorecer la lluvia sin atraer granizo o helada?"],
  ["Mentor o ayuda","Los yatiris representan el conocimiento tradicional sobre las tres aguas."],
  ["Cruce del umbral","El yatiri decide ir al cerro Huayna Kallami en busca del agua cristalina."],
  ["Pruebas","El recorrido y la identificación de las tres clases de agua simbolizan las dificultades."],
  ["Gran desafío","Escoger jallu uma en lugar de las aguas asociadas con granizo o helada."],
  ["Recompensa","Conseguir el agua de lluvia, considerada favorable para los sembradíos."],
  ["Regreso","Los yatiris retornan y esparcen el agua sobre los campos."],
  ["Transformación","El relato reafirma el valor del saber colectivo; la adaptación actual propone complementarlo con información meteorológica."]
];
journey.forEach((stage,i)=>{
  const li=document.createElement("li");
  li.innerHTML='<span class="journey-no">'+pad(i+1)+'</span><div><h3>'+stage[0]+'</h3><p>'+stage[1]+'</p></div>';
  $("journeyList").appendChild(li);
});

const examples={
  frost:{icon:"❄",temp:"−3 °C",label:"Riesgo de helada",risk:"Riesgo alto",detail:"Temperatura mínima bajo cero (ejemplo).",title:"Posible helada",advice:"Consulta las alertas oficiales y considera la protección de tus cultivos según orientación local."},
  hail:{icon:"◈",temp:"8 °C",label:"Posible granizo",risk:"Riesgo alto",detail:"Escenario simulado de tormenta con granizo.",title:"Posible granizada",advice:"Consulta la información oficial y planifica las acciones preventivas de tu comunidad."},
  rain:{icon:"☂",temp:"15 °C",label:"Posible lluvia",risk:"Riesgo moderado",detail:"Escenario simulado de probabilidad de lluvia.",title:"Pronóstico de lluvia",advice:"Revisa las alertas oficiales y planifica las actividades agrícolas de acuerdo con las condiciones locales."}
};
function updateDemo(){
  const ex=examples[$("scenario").value], place=$("field").value;
  $("forecastPlace").textContent=place;$("weatherIcon").textContent=ex.icon;$("weatherTemp").textContent=ex.temp;$("weatherLabel").textContent=ex.label;$("riskStatus").textContent=ex.risk;$("riskDescription").textContent=ex.detail;
  $("alertIcon").textContent=ex.icon;$("alertTitle").textContent=ex.title;$("alertBody").textContent=ex.advice;$("alertPlace").textContent=place;$("ackStatus").textContent="Alerta pendiente de revisión";$("ack").textContent="Marcar como revisada";$("ack").disabled=false;
  $("demoStatus").textContent="Consulta de ejemplo actualizada para "+place+". "+ex.risk+". Datos ficticios; no son alertas meteorológicas reales.";
}
$("consult").addEventListener("click",updateDemo);
$("detailButton").addEventListener("click",()=>{ $("detailPhone").scrollIntoView({behavior:"smooth",block:"center"});$("ack").focus({preventScroll:true});$("demoStatus").textContent="Detalle de la alerta de ejemplo disponible en la tercera pantalla.";});
$("ack").addEventListener("click",()=>{$("ackStatus").textContent="Alerta revisada (simulación)";$("ack").textContent="Alerta revisada";$("ack").disabled=true;});

const slides=[
  {k:"Desafío 1 · Taller de Proyectos",t:"Huayna Kallami",sub:"Las tres aguas de Pucarani",bullets:["Callisaya Coca Limbert Alex","Mención: Desarrollo de Software","Carrera de Informática"],img:1},
  {k:"El relato original",t:"El saber de las tres aguas",sub:"Mitos y Cuentos de Pucarani · p. 50",bullets:["Jallu uma: agua de lluvia.","Chhijchi uma: agua de granizo.","Juyphi uma: agua de helada."],img:6},
  {k:"Necesidad identificada",t:"La incertidumbre del clima",sub:"Una problemática que conecta tradición y presente.",bullets:["La sequía amenaza los sembradíos.","Granizo y heladas afectan los cultivos.","Las familias necesitan información para decidir."],img:3},
  {k:"Construcción audiovisual",t:"Del relato al video",sub:"Dos minutos de narración y 20 imágenes.",bullets:["80 s: contexto original.","30 s: propuesta tecnológica.","10 s: cierre y créditos."],img:13},
  {k:"Mención · Software",t:"Kallami Alerta",sub:"Propuesta de aplicación web móvil.",bullets:["Seleccionar parcela y consultar datos.","Evaluar el riesgo meteorológico.","Visualizar una alerta comprensible."],img:17},
  {k:"Evidencia de IA",t:"Crear, revisar, corregir",sub:"Flujo de producción documentado.",bullets:["ChatGPT e IA de imágenes: planificación y recreación.","Edge TTS: voz; FFmpeg: montaje y subtítulos.","Se corrigió el salto a tres líneas del subtítulo."],img:18},
  {k:"Conclusión",t:"Tradición y tecnología",sub:"Preservar la memoria y apoyar las decisiones.",bullets:["La propuesta no reproduce la creencia como predicción científica.","El prototipo utiliza datos simulados.","La tecnología complementa el conocimiento ancestral."],img:20}
];
let slide=0;
function renderSlide(){
  const s=slides[slide],holder=$("slideContent");
  holder.innerHTML='<div class="slide-text"><div class="slide-kicker"></div><h3></h3><p class="slide-sub"></p><ul></ul></div><div class="slide-visual"><img alt=""></div>';
  holder.querySelector(".slide-kicker").textContent=s.k;holder.querySelector("h3").textContent=s.t;holder.querySelector(".slide-sub").textContent=s.sub;
  s.bullets.forEach(b=>{const li=document.createElement("li");li.textContent=b;holder.querySelector("ul").appendChild(li);});
  const im=holder.querySelector("img");im.src=asset(SHOTS[s.img-1]);im.alt=s.t;
  $("slideCounter").textContent=(slide+1)+" / "+slides.length;$("slideProgress").style.width=((slide+1)/slides.length*100)+"%";
  $("prevSlide").disabled=slide===0;$("nextSlide").textContent=slide===slides.length-1?"Volver al inicio":"Siguiente";
  $("slideDots").querySelectorAll("button").forEach((b,i)=>{b.classList.toggle("active",slide===i);b.setAttribute("aria-current",slide===i?"true":"false")});
}
function setSlide(i){slide=(i+slides.length)%slides.length;renderSlide();}
slides.forEach((s,i)=>{const button=document.createElement("button");button.type="button";button.setAttribute("aria-label","Diapositiva "+(i+1)+": "+s.t);button.addEventListener("click",()=>setSlide(i));$("slideDots").appendChild(button);});
$("prevSlide").addEventListener("click",()=>setSlide(Math.max(0,slide-1)));$("nextSlide").addEventListener("click",()=>setSlide(slide+1));
$("slideDeck").addEventListener("keydown",e=>{if(e.key==="ArrowRight"){e.preventDefault();setSlide(slide+1)}else if(e.key==="ArrowLeft"){e.preventDefault();setSlide(Math.max(0,slide-1))}});
renderSlide();
$("menuBtn").addEventListener("click",()=>{const isOpen=$("navLinks").classList.toggle("open");$("menuBtn").setAttribute("aria-expanded",String(isOpen))});
$("navLinks").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{$("navLinks").classList.remove("open");$("menuBtn").setAttribute("aria-expanded","false")}));
