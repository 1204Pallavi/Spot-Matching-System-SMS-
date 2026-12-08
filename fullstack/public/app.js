(function(){
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
let th="light";try{th=localStorage.getItem("th2")||"light"}catch(e){}
function setTh(v){th=v;document.documentElement.dataset.theme=v;const b=$("#theme");if(b)b.textContent=v==="dark"?"\u2600":"\u263E";try{localStorage.setItem("th2",v)}catch(e){}}
setTh(th);$("#theme").onclick=()=>setTh(th==="dark"?"light":"dark");
$("#menu-toggle").onclick=()=>$("#nav").classList.toggle("open");
/* page header (inner pages) */
const f=$(".fade");
if(f&&f.dataset.p!=="home"){const h=f.querySelector("h1");if(h){const sub=h.nextElementSibling&&h.nextElementSibling.classList.contains("sub")?h.nextElementSibling:null,sec=document.createElement("section");sec.className="phead v"+([...f.dataset.p].reduce((a,c)=>a+c.charCodeAt(0),0)%4);sec.innerHTML='<div class="aurora"></div><div class="pt"><span class="pill"><i></i>'+(f.dataset.t||"")+'</span></div><div class="pv" aria-hidden="true"><b></b><b></b><b></b></div>';h.parentNode.insertBefore(sec,h);const pt=sec.querySelector(".pt");pt.appendChild(h);if(sub)pt.appendChild(sub)}}
/* reveal + counters */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;io.unobserve(t);t.classList.add("in");
 if(t.dataset.n){const n=+t.dataset.n,sf=t.dataset.s||"",t0=performance.now();(function g(now){const k=Math.min(1,(now-t0)/1400),v=Math.round(n*(1-Math.pow(1-k,3)));t.textContent=v.toLocaleString("en-US")+sf;if(k<1)requestAnimationFrame(g)})(t0)}
 setTimeout(()=>{t.classList.remove("rv","in");t.style.removeProperty("--d")},1600)}),{threshold:.1});
$$(".fade h1,.fade h2,.fade .sub,.bt,.aud,.dev,.par,.dots,.card,.fade details,.fade>p,.fade>ul,.wp-block-buttons").forEach((el,i)=>{el.classList.add("rv");el.style.setProperty("--d",(i%6)*.08+"s");io.observe(el)});
$$("b[data-n]").forEach(b=>io.observe(b));
/* hero particles */
(function(){const c=$("#cv");if(!c)return;const x=c.getContext("2d"),cols=["#da5d55","#e07e67","#83534d","#e0993f","#3b6fd8","#38a169","#888"];let W,H,P=[],mx=-999,my=-999;c.parentElement.onpointermove=e=>{const r=c.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top};
 function size(){W=c.width=c.offsetWidth;H=c.height=c.offsetHeight;P=Array.from({length:Math.round(W*H/(W<700?24000:9000))},()=>({x:Math.random()*W,y:Math.random()*H,s:2+Math.random()*(Math.random()<.1?30:7),v:.1+Math.random()*.35,c:cols[Math.random()*cols.length|0],a:.1+Math.random()*.4,p:Math.random()*6}))}
 size();addEventListener("resize",size);
 function draw(t){if(document.hidden||c.getBoundingClientRect().bottom<0){requestAnimationFrame(draw);return}x.clearRect(0,0,W,H);P.forEach(q=>{q.y-=q.v;{const dx=q.x-mx,dy=q.y-my,dd=Math.hypot(dx,dy)||1;if(dd<130){q.x+=dx/dd*2.2;q.y+=dy/dd*2.2}}if(q.y<-40){q.y=H+20;q.x=Math.random()*W}x.globalAlpha=q.a*(.6+.4*Math.sin(t/1200+q.p));x.fillStyle=q.c;x.fillRect(q.x,q.y,q.s,q.s)});if(!matchMedia("(prefers-reduced-motion:reduce)").matches)requestAnimationFrame(draw)}
 draw(0)})();
/* explorer, tilt, magnetic, spotlight */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#dots button");if(!b)return;$$("#dots button").forEach(x=>x.classList.toggle("on",x===b));$("#devs").style.setProperty("--sel",b.dataset.c);$("#hexl").textContent=b.dataset.c.toUpperCase()+" \u00B7 "+b.title});
addEventListener("pointermove",e=>{const k=$("#stack");if(k)k.style.transform="rotateY("+((e.clientX/innerWidth-.5)*18)+"deg) rotateX("+(-(e.clientY/innerHeight-.5)*12)+"deg)";
 const m=e.target.closest&&e.target.closest(".mag");if(m){const r=m.getBoundingClientRect();m.style.transform="translate("+(e.clientX-r.left-r.width/2)*.25+"px,"+(e.clientY-r.top-r.height/2)*.35+"px)"}
 const t=e.target.closest&&e.target.closest(".card,.aud,.bt,.price-card,.stats>div");if(t){const r=t.getBoundingClientRect();t.style.setProperty("--mx",e.clientX-r.left+"px");t.style.setProperty("--my",e.clientY-r.top+"px")}},{passive:true});
addEventListener("pointerout",e=>{const m=e.target.closest&&e.target.closest(".mag");if(m)m.style.transform=""});
/* scroll: progress, header, back to top, parallax */
addEventListener("scroll",()=>{const h=document.documentElement,y=scrollY;$("#bar").style.width=(y/Math.max(1,h.scrollHeight-innerHeight)*100)+"%";$("header").classList.toggle("sc",y>20);$("#totop").classList.toggle("show",y>500);
 const i=$(".par img");if(i){const r=i.parentElement.getBoundingClientRect();i.style.transform="translateY("+(r.top*-.1)+"px) scale(1.04)"}},{passive:true});
$("#totop").onclick=()=>scrollTo({top:0,behavior:"smooth"});
document.addEventListener("submit",e=>{const f=e.target.closest&&e.target.closest("#cform");if(!f)return;e.preventDefault();const b=f.querySelector("button"),d=Object.fromEntries(new FormData(f));b.disabled=true;b.textContent="Sending\u2026";fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(d)}).then(r=>r.json().then(j=>{if(!r.ok)throw new Error(j.error||"error");f.innerHTML='<p class="sub">Thank you! Your message has been sent. We will reply as soon as we can.</p>'})).catch(er=>{b.disabled=false;b.textContent="Send Message \u2192";alert(er.message||"Sorry, sending failed. Please email support@spotmatchingsystem.com")})});
/* cursor */
if(matchMedia("(hover:hover) and (pointer:fine)").matches){const r=document.createElement("div"),d=document.createElement("div");r.id="cur";d.id="dot";document.body.append(r,d);let cx=0,cy=0,tx=0,ty=0;addEventListener("pointermove",e=>{r.classList.add("on");d.classList.add("on");tx=e.clientX;ty=e.clientY;d.style.transform="translate("+tx+"px,"+ty+"px) translate(-50%,-50%)";r.classList.toggle("big",!!(e.target.closest&&e.target.closest("a,button,.card,.aud,.bt")))},{passive:true});(function g(){cx+=(tx-cx)*.16;cy+=(ty-cy)*.16;r.style.transform="translate("+cx+"px,"+cy+"px) translate(-50%,-50%)";requestAnimationFrame(g)})()}
})();

document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".vframe button");if(!b)return;const f=b.parentNode;f.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+f.dataset.v+'?autoplay=1&rel=0" title="Video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>'});

/* splash: show the hero image for 5 s, then fade to white (once per visit) */
(function(){setTimeout(function(){var i;try{if(sessionStorage.getItem("splash"))return;i=document.querySelector(".par img");if(!i||matchMedia("(prefers-reduced-motion: reduce)").matches)return;sessionStorage.setItem("splash","1")}catch(e){return}
var o=document.createElement("div");o.className="splash";o.innerHTML='<img alt="" src="'+i.src+'">';document.body.appendChild(o);
function g(){o.classList.add("out");setTimeout(function(){o.remove()},1500)}var t=setTimeout(g,5000);o.addEventListener("click",function(){clearTimeout(t);g()})},50)})();
