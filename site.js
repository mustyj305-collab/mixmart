{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const still=matchMedia("(prefers-reduced-motion: reduce)"),naira=n=>"₦"+n.toLocaleString("en-NG");
const price=p=>p.price?naira(p.price):"Price coming soon";

// product rail and shop
const ask=p=>WHATSAPP?`<a class="btn ask" target="_blank" rel="noopener" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hello Mix Mart, I am interested in the ${p.name} (${price(p)}). Is it available?`)}" aria-label="Ask about ${p.name} on WhatsApp">Ask on WhatsApp</a>`:"";
const pic=(p,alt)=>p.photo?`<img src="${p.photo}" alt="${alt}">`:`<svg viewBox="0 0 300 300" aria-hidden="true">${p.art}</svg>`;
$("#rail").innerHTML=PRODUCTS.map((p,i)=>`<li style="--i:${i}"><a href="#shop" data-show="${p.id}">${pic(p,"")}<span>${p.name}</span></a></li>`).join("");
const groups=["Everything",...new Set(PRODUCTS.map(p=>p.group))];let group=groups[0];
function shelf(){
  const q=$("#find").value.trim().toLowerCase();
  $("#tabs").innerHTML=groups.map(g=>`<button type="button" aria-pressed="${g===group}">${g}</button>`).join("");
  $("#goods").innerHTML=PRODUCTS.filter(p=>(group===groups[0]||p.group===group)&&(p.name+" "+p.text+" "+p.group).toLowerCase().includes(q)).map(p=>`<li id="p-${p.id}"><div class="art">${pic(p,p.name)}${p.film?`<video data-src="media/${p.film}.mp4" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>`:""}</div>
   <div class="info"><h3>${p.name}</h3><b>${price(p)}</b><p>${p.text}</p>${p.options?`<label for="o-${p.id}">${p.ask}<select id="o-${p.id}">${p.options.map(o=>`<option>${o}</option>`).join("")}</select></label>`:""}
   <button class="btn sun" type="button" data-add="${p.id}" aria-label="Add ${p.name} to basket">Add to basket</button>${ask(p)}</div></li>`).join("")||`<li class="none">Nothing matches that. Try another word or aisle.</li>`;
}
shelf();
const pick=g=>{group=g;$("#find").value="";shelf()};
$("#tabs").onclick=e=>{const b=e.target.closest("button");if(!b)return;pick(b.textContent);$$("#tabs button")[groups.indexOf(group)].focus()};
$("#find").oninput=()=>{group=groups[0];shelf()};
$("#rail").onclick=e=>{const a=e.target.closest("[data-show]");if(!a)return;e.preventDefault();pick(groups[0]);document.getElementById("p-"+a.dataset.show).scrollIntoView({block:"center"})};
$$("#aisles button").forEach(b=>{const n=PRODUCTS.filter(p=>p.group===b.dataset.group).length;b.querySelector("small").textContent=n+(n===1?" product":" products");b.onclick=()=>{pick(b.dataset.group);$("#shop").scrollIntoView()}});
// a card shows its film while the mouse is on it
$("#goods").addEventListener("mouseover",e=>{const v=e.target.closest("li")?.querySelector("video");if(!v||paused)return;if(!v.src)v.src=v.dataset.src;v.play().catch(()=>{})});
$("#goods").addEventListener("mouseout",e=>{const li=e.target.closest("li");if(li&&!li.contains(e.relatedTarget))li.querySelector("video")?.pause()});

// basket: lines are {id, option, n}
let basket=[];try{basket=(JSON.parse(localStorage.mixmart)||[]).filter(l=>PRODUCTS.some(p=>p.id===l.id)&&l.n>0)}catch(e){}
const find=id=>PRODUCTS.find(p=>p.id===id);
function draw(){
  try{localStorage.mixmart=JSON.stringify(basket)}catch(e){}
  $("#count").textContent=basket.reduce((a,l)=>a+l.n,0);
  $("#lines").innerHTML=basket.map((l,i)=>{const p=find(l.id);return `<li><div><b>${p.name}</b>${l.option?`<br>${PRODUCTS.find(x=>x.id===l.id).options.includes(l.option)?l.option:""}`:""}<br>${price(p)}</div><div class="qty"><button type="button" data-i="${i}" data-d="-1" aria-label="One less ${p.name}">−</button><span>${l.n}</span><button type="button" data-i="${i}" data-d="1" aria-label="One more ${p.name}">+</button></div></li>`}).join("")||"<li>Nothing here yet. Pick something from the shelf.</li>";
  const priced=basket.length&&basket.every(l=>find(l.id).price),ready=priced&&CHECKOUT_OPEN,pay=$("#pay");
  $("#total").textContent=!basket.length?"":priced?"Total "+naira(basket.reduce((a,l)=>a+l.n*find(l.id).price,0))+", before delivery."+(CHECKOUT_OPEN?"":" Checkout opens soon."):"Checkout opens once prices are set.";
  pay.setAttribute("aria-disabled",!ready);if(!ready)pay.removeAttribute("href");
  if(ready){const note=basket.filter(l=>l.option).map(l=>find(l.id).name+": "+l.option).join("; ");
    pay.href=STORE+"/cart/"+basket.map(l=>find(l.id).variant+":"+l.n).join(",")+(note?"?note="+encodeURIComponent(note):"")}
  else pay.removeAttribute("href");
}
draw();
document.addEventListener("click",e=>{
  const a=e.target.closest("[data-add]");if(a){const p=find(a.dataset.add),option=p.options?$("#o-"+p.id)?.value:undefined,l=basket.find(l=>l.id===p.id&&l.option===option);l?l.n++:basket.push({id:p.id,option,n:1});draw();$("#basket").showModal()}
  const q=e.target.closest("[data-d]");if(q){const i=+q.dataset.i,l=basket[i];l.n+=+q.dataset.d;if(l.n<1)basket.splice(i,1);draw();($(`#lines [data-i="${i}"][data-d="${q.dataset.d}"]`)||$("#shut")).focus()}
});
$("#open").onclick=()=>$("#basket").showModal();$("#shut").onclick=()=>$("#basket").close();
$("#basket").onclick=e=>{if(e.target===e.currentTarget)e.currentTarget.close()};

// films play only while on screen
const films=$$("[data-film]"),seen=new Set();let paused=still.matches;
const run=()=>{films.forEach(v=>seen.has(v)&&!paused?v.play().catch(()=>{}):v.pause());$("#pause").textContent=paused?"Play films":"Pause films";$("#pause").setAttribute("aria-pressed",paused)};
const watch=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target));run()},{rootMargin:"200px"});films.forEach(v=>watch.observe(v));
$("#pause").onclick=()=>{paused=!paused;run()};still.addEventListener("change",()=>{paused=still.matches;move();run()});

// unboxing film grows with scroll
const open=$(".open");let tick=0;
function move(){tick=0;const p=-open.getBoundingClientRect().top/(open.offsetHeight-innerHeight);open.style.setProperty("--g",still.matches?1:Math.max(0,Math.min(1,p*1.35)).toFixed(3))}
addEventListener("scroll",()=>tick||=requestAnimationFrame(move),{passive:true});addEventListener("resize",move);move();

$("#credits").innerHTML="Films from Pexels by "+CREDITS.map(([n,u])=>`<a href="${u}">${n}</a>`).join(", ")+".";
}
