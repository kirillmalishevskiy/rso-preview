function renderDirectory(area,params){
  const people=area==="people", title=people?"Пользователи":"Компании";
  document.title=title+" · РСО";
  const guest=S.pvRole==="GUEST";
  const orgs=S.companies.filter(c=>!c.deleted&&!c.suspended&&!(S.deletedOrgIds||[]).includes(c.id)&&c.modStatus==="APPROVED");
  const items=people?[S.user,...S.otherUsers].filter(u=>!u.blocked&&u.privacy?.inCatalog!==false&&u.privacy?.profile!=="HIDDEN"&&(!guest||u.privacy?.profile!=="AUTH")):orgs;
  const labels={OrgType:"Тип организации",VenueType:"Тип объекта",CompanySize:"Размер",CompanyAge:"Возраст",Category:"Товары и услуги",Sport:"Вид спорта",SportDirection:"Направление спорта",Specialization:"Специализация"};
  const keys=people?["Specialization"]:["OrgType","CompanySize","CompanyAge"];
  if(!people&&params.getAll("OrgType").includes("venue"))keys.push("VenueType");
  keys.push("Category","Sport","SportDirection");
  const codes=(o,key,field,names)=>o[field]?.length?o[field]:(o[names]||[]).map(n=>RSO_D04.codeOf(key,n));
  const cat=c=>codes(c,"Category","categoryCodes","niches");
  const name=o=>people?fullName(o):o.name;
  const match=(text,key)=>text.toLowerCase().includes((params.get(key)||"").trim().toLowerCase());
  const found=items.filter(o=>{
    const linked=people?orgs.filter(c=>c.team?.some(t=>t.userId===o.id&&t.active!==false&&t.showPublicly!==false)):[o];
    const fields={OrgType:o.orgTypeCodes||[o.orgTypeCode],VenueType:o.venueTypeCodes||[],
      CompanySize:[o.sizeCode||RSO_D04.codeOf("CompanySize",o.size)],CompanyAge:[o.ageCode||RSO_D04.calcCompanyAgeCode(o.foundedYear,o.regDate)],
      Category:linked.flatMap(cat),Sport:codes(o,"Sport","sportCodes","sports"),SportDirection:o.directionCodes||[],Specialization:codes(o,"Specialization","specializationCodes","specs")};
    const titles=people?[]:S.user.offers.filter(x=>x.ownerType==="ORG"&&x.ownerOrgId===o.id&&RSO_RULES.canViewOffer(x,"GUEST",0,{})).map(x=>x.title);
    return match([name(o),people?o.occupation:"",...titles].join(" "),"q")&&match([o.city,o.region,o.country].join(" "),"geo")&&keys.every(k=>{
      const selected=params.getAll(k).filter(Boolean);
      return !selected.length||(k==="Sport"&&o.sportScope==="ALL")||selected.some(v=>fields[k].includes(v));
    });
  });
  const picker=k=>`<label class="field" style="min-width:0">${labels[k]}<select style="width:100%;max-width:100%" name="${k}"><option value="">Все</option>${RSO_D04.byDict(k).map(x=>`<option value="${esc(x.code)}" ${params.get(k)===x.code?"selected":""}>${esc(x.name)}</option>`).join("")}</select></label>`;
  const fields=keys.map(k=>k==="OrgType"?`<fieldset style="border:0;padding:0;min-width:0;grid-column:1/-1"><legend>Тип организации · до трёх</legend><div class="flex">${RSO_D04.byDict(k).map(x=>`<label class="chip"><input type="checkbox" name="OrgType" value="${esc(x.code)}" ${params.getAll(k).includes(x.code)?"checked":""} onchange="applyDirectory(this.form)"> ${esc(x.name)}</label>`).join("")}</div></fieldset>`:picker(k)).join("");
  return `<div class="stack">
    <div class="row"><h1>${title} · ${found.length}</h1><a class="btn" href="#/${people?"companies":"people"}">${people?"Компании":"Пользователи"} →</a></div>
    <form class="card stack-sm" onsubmit="event.preventDefault();applyDirectory(this)">
      <div class="grid-2"><label class="field">Поиск<input name="q" placeholder="${people?"Имя или занятие":"Компания или название предложения"}" value="${esc(params.get("q")||"")}"></label><label class="field">География<input name="geo" placeholder="Город, регион или страна" value="${esc(params.get("geo")||"")}"></label></div>
      <details ${keys.some(k=>params.get(k))?"open":""}><summary style="cursor:pointer">Ещё фильтры</summary><div class="grid-2" style="margin-top:12px">${fields}</div></details>
      <div class="flex"><button class="btn btn-primary">Найти</button><a class="btn" href="#/${area}">Сбросить</a></div>
    </form>
    <div class="grid-2">${found.map(o=>`<a class="card stack-sm" href="#/${area}/${esc(people?o.handle:o.id)}">
      <div class="flex">${people?(o.avatarData?`<img style="width:48px;height:48px;border-radius:50%;object-fit:cover" alt="" src="${esc(o.avatarData)}">`:""):companyLogoHtml(o,48)}<h3>${esc(name(o))}</h3></div>
      <div>${esc(people?o.occupation:o.orgTypes?.join(" · ")||o.orgType)}</div><div class="small">${esc([o.city,o.country].filter(Boolean).join(", "))}</div>
      <div class="chips">${(people?o.specs||[]:o.niches||[]).slice(0,3).map(n=>`<span class="tag-soft">${esc(n)}</span>`).join("")}</div></a>`).join("")||'<div class="card">Совпадений нет. Измени запрос или сбрось фильтры.</div>'}</div></div>`;
}

function applyDirectory(form){
  const p=new URLSearchParams(new FormData(form));
  if(p.getAll("OrgType").length>3){render();return toast("Выбери до трёх типов организации")}
  if(!p.getAll("OrgType").includes("venue"))p.delete("VenueType");
  for(const [k,v] of [...p])if(!v.trim())p.delete(k);
  location.hash="#/"+parseRoute().area+(p.size?"?"+p:"");
}
