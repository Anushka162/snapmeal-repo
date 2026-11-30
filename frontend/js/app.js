const C={dia:"Diabetes",bp:"High blood pressure",chol:"High cholesterol",wt:"Weight loss"};
const P=[{c:["bp","chol"],d:{chips:1,cola:1}},{c:["dia"],d:{rice:1,dal:1,gj:1}},{c:["chol"],d:{roti:2,fish:1,amar:1}}];
let conds=new Set(),sel={},score=0,count=0,last=0;
const $=id=>document.getElementById(id);
function draw(){
 $("conds").innerHTML=Object.entries(C).map(([k,v])=>`<button class="chip" aria-pressed="${conds.has(k)}" data-c="${k}">${v}</button>`).join("");
 $("dishes").innerHTML=F.map(f=>`<span class="dish ${sel[f.id]?"on":""}"><button class="chip" aria-pressed="${!!sel[f.id]}" data-d="${f.id}">${f.n}</button><span class="qty"><button data-m="${f.id}" aria-label="Less">−</button><b>${sel[f.id]||0}</b><button data-a="${f.id}" aria-label="More">+</button></span></span>`).join("");
}
document.addEventListener("click",e=>{
 const t=e.target.closest("button");if(!t)return;
 if(t.dataset.c){conds.has(t.dataset.c)?conds.delete(t.dataset.c):conds.add(t.dataset.c);draw()}
 else if(t.dataset.d){sel[t.dataset.d]?delete sel[t.dataset.d]:sel[t.dataset.d]=1;draw()}
 else if(t.dataset.a){sel[t.dataset.a]++;draw()}
 else if(t.dataset.m){sel[t.dataset.m]>1?sel[t.dataset.m]--:delete sel[t.dataset.m];draw()}
 else if(t.dataset.p!==undefined){const p=P[+t.dataset.p];conds=new Set(p.c);sel={...p.d};draw();analyse()}
 else if(t.id==="go")analyse();
});
$("file").addEventListener("change",e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$("prev").src=r.result;$("prev").style.display="block"};r.readAsDataURL(f)});
function analyse(){
 const out=$("res");out.hidden=false;
 const items=F.filter(f=>sel[f.id]);
 if(!items.length){out.innerHTML="<b>No dishes selected.</b> Pick at least one dish from the list above.";return}
 const T={k:0,p:0,c:0,f:0,s:0,na:0,fried:0};
 items.forEach(f=>{const q=sel[f.id];for(const x of["k","p","c","f","s","na"])T[x]+=f[x]*q;if(f.fried)T.fried=1});
 const fl=[];
 if(conds.has("dia")&&(T.c>65||T.s>15))fl.push("Heavy carbs or sugar can cause a quick blood sugar spike.");
 if(conds.has("bp")&&T.na>400)fl.push("High sodium (about "+Math.round(T.na)+" mg) can raise blood pressure.");
 if(conds.has("chol")&&(T.fried||T.f>25))fl.push("Fried food or high fat can raise cholesterol.");
 if(conds.has("wt")&&T.k>500)fl.push("This meal is high in calories ("+Math.round(T.k)+" kcal).");
 const lvl=fl.length===0?0:fl.length===1?1:2;
 const tag=[["GOOD","t-good"],["AVERAGE","t-avg"],["BETTER AVOIDED","t-bad"]][lvl];
 const rg=(v,d)=>`${(v*.95).toFixed(d)}–${(v*1.05).toFixed(d)}`;
 const sw=fl.length?items.filter(f=>f.swap).map(f=>`<li>Swap ${f.n.replace(/ \(.*/,"")} for ${f.swap}.</li>`).join(""):"";
 const why=conds.size?(fl.length?`<ul>${fl.map(x=>`<li>${x}</li>`).join("")}</ul>`:"<p>This meal fits the conditions you selected.</p>"):"<p>Select a health condition to get a personalised tag.</p>";
 out.innerHTML=`<span class="tag ${tag[1]}">${tag[0]}</span>
 <div class="nums"><div><b>${Math.round(T.k)}</b>kcal</div><div><b>${rg(T.p,1)}</b>protein g</div><div><b>${rg(T.c,0)}</b>carbs g</div><div><b>${rg(T.f,1)}</b>fat g</div></div>
 ${why}${sw?`<div class="lbl">Smart swaps</div><ul>${sw}</ul>`:(lvl===0&&conds.size?"<p>Enjoy your meal!</p>":"")}
 <div class="note">Values are shown as ranges because portions are estimates.</div>`;
 if(conds.size){
  const base=[20,5,0][lvl];score+=Math.round(base*($("mult").checked?1.5:1));count++;upd();
 }
}
function upd(){$("sc").textContent=score;$("bar").style.width=Math.min(100,score/2)+"%";$("streak").textContent="Meals checked: "+count}
$("bio").addEventListener("change",e=>{score+=e.target.checked?50:-50;upd()});
draw();
