// Suggestions are separate from the controlled codes stored in a profile.
(() => {
 const labels={OrgType:"Тип организации",Category:"Товары и услуги",Specialization:"Специализация",Sport:"Вид спорта",SportDirection:"Направление спорта",Country:"Страна",Condition:"Условие публикации",VenueType:"Тип спортивного объекта",PublicationType:"Тип запроса или предложения",BrandRestriction:"Ограничения брендов",CompanyAge:"Возраст организации",CompanySize:"Численность",WorkFormat:"Формат работы",AccessRule:"Правило доступа",UserTag:"Пометка о человеке",OrgTag:"Пометка об организации"};
 const fields={niches:"Category",segments:"Category",specs:"Specialization",sports:"Sport",directions:"SportDirection",audience:"OrgType",interestCategoryCodes:"Category",interestOrgTypeCodes:"OrgType",venueTypes:"VenueType",restrictions:"BrandRestriction",geo:"Country"};
 const prefix="rso.suggestions.v1.";
 const keyOf=k=>fields[k]||k;
 const normalize=s=>s.trim().replace(/\s+/g," ").toLocaleLowerCase("ru").replaceAll("ё","е");
 function button(k){
  k=keyOf(k);
  return labels[k]?'<button type="button" data-other="'+k+'" style="cursor:pointer;display:block;width:100%;font:inherit;font-size:12.5px;color:#183e95;background:#f2f6ff;border:1px dashed #93c5fd;border-radius:9px;padding:7px 11px;margin:8px 0 0;text-align:center;font-weight:600">+ Другое · предложить свой вариант</button>':"";
 }
 function panel(title){
  const d=document.createElement("dialog");
  d.id="ref-dialog";d.setAttribute("aria-label",title);
  d.style.cssText="color:#17233c;padding:24px;width:min(480px,92vw);box-sizing:border-box;max-height:85vh;border:none;border-radius:18px;box-shadow:0 15px 80px #10245555;font:15px/1.5 Arial,sans-serif";
  d.innerHTML='<button type="button" aria-label="Закрыть" style="float:right;cursor:pointer;font-size:20px;border:none;background:none">×</button><h2 style="font-size:20px;margin:0 24px 14px 0"></h2>';
  d.querySelector("h2").textContent=title;d.querySelector("button").onclick=()=>d.close();
  d.addEventListener("close",()=>d.remove());d.addEventListener("keydown",e=>e.stopPropagation());
  document.body.append(d);return d;
 }
 function context(k){
  if(k!=="Condition")return "";
  const kind=document.querySelector("#lko-kind,#mo-kind")?.value;
  return kind|| (document.querySelector("#lkr-type")?.value||"");
 }
 function suggest(k){
  if(!labels[k]||document.getElementById("ref-dialog"))return;
  const group=context(k), d=panel("Другое · "+labels[k]);
  const form=document.createElement("form");
  form.innerHTML='<label>Какого варианта не хватает?<input aria-label="Свой вариант" placeholder="Короткое название" maxlength="100" required style="width:100%;box-sizing:border-box;display:block;font:inherit;border:1px solid #b5c2db;border-radius:9px;padding:10px;margin-top:6px"></label><p style="color:#50617e;font-size:13px">Это предложение для редактора. Оно не меняет выбранные значения и не появится в профиле. В демо запись видна только в этом браузере. Не указывайте контакты.</p><p role="status"></p><button style="background:#173d95;color:white;border:0;border-radius:10px;padding:10px 16px;cursor:pointer">Сохранить предложение</button>';
  d.append(form);d.showModal();
  const input=form.querySelector("input"),msg=form.querySelector("[role=status]");input.focus();
  form.onsubmit=e=>{
   e.preventDefault();
   const value=input.value.trim().replace(/\s+/g," "),n=normalize(value);
   if(value.length<2||!/[\p{L}]/u.test(value)||n==="другое"){msg.textContent="Введите название из двух или более символов.";return}
   const match=(k==="Condition"?RSO_D04.formatsFor(group):RSO_D04.byDict(k)).find(x=>(!group||x.group===group)&&[x.name,...(x.synonyms||[])].some(a=>normalize(a)===n));
   if(match){msg.textContent="Уже есть в списке — "+match.name;return}
   try{
    const id=prefix+JSON.stringify([k,group,n]);
    if(localStorage.getItem(id)){msg.textContent="Такое предложение уже сохранено.";return}
    localStorage.setItem(id,JSON.stringify({k,group,value,created:Date.now(),seen:false}));
    form.innerHTML='<p role="status">Предложение сохранено для проверки.</p><button type="button" style="padding:8px 14px;cursor:pointer">Вернуться к выбору</button>';form.querySelector("button").onclick=()=>d.close();
   }catch{msg.textContent="Запись недоступна. Проверьте хранилище браузера."}
  };
 }
 function inbox(){
  const d=panel("Предложения к справочникам");d.showModal();
  const list=document.createElement("div");d.append(list);
  function draw(){
   list.replaceChildren();const rows=[];
   try{for(const id of Object.keys(localStorage).filter(id=>id.startsWith(prefix))){
    try{const x=JSON.parse(localStorage.getItem(id));if(labels[x.k]&&typeof x.value==="string")rows.push({id,x})}catch{}
   }}catch{list.textContent="Хранилище недоступно.";return}
   if(!rows.length){list.textContent="Здесь появятся варианты, предложенные в этом браузере.";return}
   for(const {id,x} of rows.sort((a,b)=>Number(a.x.seen)-Number(b.x.seen)||b.x.created-a.x.created)){
    const item=document.createElement("div");item.style.cssText="padding:12px 0;border-top:1px solid #e0e6f1;overflow-wrap:anywhere";
    const info=document.createElement("small");info.textContent=[labels[x.k],x.group&&RSO_D04.nameOf("PublicationType",x.group),new Date(x.created).toLocaleDateString("ru")].filter(Boolean).join(" · ");
    const name=document.createElement("div");name.textContent=x.value;
    const b=document.createElement("button");b.type="button";b.style.cssText="margin-top:5px;padding:5px;cursor:pointer";b.textContent=x.seen?"Просмотрено · вернуть":"Отметить просмотренным";
    b.onclick=()=>{try{localStorage.setItem(id,JSON.stringify({...x,seen:!x.seen}));draw()}catch{b.textContent="Не удалось сохранить"}};
    item.append(info,name,b);list.append(item);
   }
  }
  draw();
 }
 window.refOther=button;
 document.addEventListener("click",e=>{
  const b=e.target.closest("[data-other],[data-ref-inbox]");if(!b)return;
  e.preventDefault();e.stopPropagation();b.hasAttribute("data-ref-inbox")?inbox():suggest(b.dataset.other);
 },true);
 const targets={
  '#og-type,select[onchange*="addOrgDraft.orgType"],#qo-type,select[onchange*="AE.draft.type="]':'OrgType',
  '#lko-kind,#mo-kind':'PublicationType','#lko-fmt,#mo-fmt,#lkr-subj':'Condition','#lkr-type':'PublicationType',
  '#pf-country,#og-country,select[onchange*="Country("]':'Country','#og-age':'CompanyAge','#og-size':'CompanySize',
  '#lko-wf,#lkr-wf':'WorkFormat','#lkr-resp':'AccessRule','#mo-bpol,#lko-bpol':'BrandRestriction',
  '#qo-niche,#edit-niches':'Category','#edit-sports,#user-sports':'Sport','#edit-dir':'SportDirection'
 };
 function attach(){
  for(const [q,k] of Object.entries(targets)){
   for(const el of document.querySelectorAll(q)){
    if(el.disabled)continue;
    if(el.tagName==="SELECT"){
     if(!el.dataset.prevVal)el.dataset.prevVal=el.value;
     const hasExistingOther=[...el.options].some(o=>o.value==="__OTHER__"||o.value==="OTHER"||o.value==="other"||/^Друг(ой|ая|ое|ие)\b/i.test((o.textContent||"").trim()));
     if(!hasExistingOther){
      const opt=document.createElement("option");
      opt.value="__OTHER__";opt.textContent="Другое · предложить вариант…";
      el.appendChild(opt);
     }
     if(!el.dataset.otherBound){
      el.dataset.otherBound="1";
      el.addEventListener("focus",()=>{if(el.value!=="__OTHER__")el.dataset.prevVal=el.value;});
      el.addEventListener("change",e=>{
       if(el.value==="__OTHER__"){
        e.stopImmediatePropagation();
        el.value=el.dataset.prevVal||"";
        suggest(k);
       }else{
        el.dataset.prevVal=el.value;
       }
      },true);
     }
    }
   }
  }
 }
 document.addEventListener("change",e=>{
  if(e.target.tagName==="SELECT"&&e.target.value==="Другая организация")suggest("OrgType");
  if(e.target.tagName==="SELECT"&&e.target.value==="Другая страна")suggest("Country");
 });
 let queued=false;
 const watch=()=>{if(!queued){queued=true;queueMicrotask(()=>{queued=false;attach()})}};
 new MutationObserver(watch).observe(document.documentElement,{childList:true,subtree:true});watch();
})();
