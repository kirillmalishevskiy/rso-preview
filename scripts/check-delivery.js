// Executed by smoke-browser in an isolated Chrome profile, after route checks.
module.exports = {
  cabinet: function checkCabinet(){
 const errors=[],test=(ok,label)=>{if(!ok) errors.push(label)};
 const rules=RSO_RULES, ref=RSO_D04;
 const user={id:4082},company={id:101,myRole:'MANAGER',modStatus:'APPROVED'},req={id:'x',ownerType:'ORG',ownerOrgId:102,respondentTypeCode:'org'};
 const senders=r=>rules.getEligibleSenderOptions(r,user,[company],[]).options;
 test(!senders({...req,ownerOrgId:101}).length && !senders({...req,ownerType:'USER',ownerUserId:4082}).length,'self');
 test(senders(req).length===1 && senders(req)[0].value==='ORG:101' && senders({...req,respondentTypeCode:'verified'}).length===2,'AccessRule');
 test(!Object.keys(rules.sanitizePublicUser({id:1,interestBlocks:{},interestIntents:[],adminTags:[],birthDate:'x',loginEmail:'x',regPhone:'x'})).some(k=>k!=='id'),'privacy');
 for(const role of ['OWNER','ADMIN','MANAGER']){
   test(rules.canOrgAction(role,'editRequisites')===(role==='OWNER'),'requisites '+role);
   test(rules.canOrgAction(role,'selectWinner')===(role!=='MANAGER'),'winner '+role);
 }
 openOrgCard(101);
 const co=S.orgs.find(x=>x.id===101);
 co.modStatus='PENDING_REVIEW';goOrgTab('req');test($('og-inn').disabled,'pending');co.modStatus='APPROVED';
 co.orgTypes=['club','venue'].map(c=>ref.nameOf('OrgType',c));co.orgTypeCodes=['club','venue'];co.venueTypeCodes=['ice'];co.venueTypes=['Ледовая арена'];saveOrgSkills(co);
 test(loadState().companies.find(c=>c.id===101).venueTypeCodes.includes('ice'),'second venue');
 co.showPublicly=false;persistTeam(co);test(!loadState().companies.find(c=>c.id===101).team.find(t=>t.userId===4082).showPublicly,'team');
 openInviteMemberModal(101);
 const teamCount=co.team.length;
 $("inv-em").value="test@example.invalid";saveTeamInvite(101);
 test(co.team.length===teamCount && loadState().teamInvites.length===1,'invite');
 goOrgTab("contacts");$("og-soc-telegram").value="https://t.me/rso_demo";saveOrgContacts(101);
 test(loadState().companies.find(c=>c.id===101).socials.some(x=>x.url==="https://t.me/rso_demo"),"contacts");
 openLkOfferModal("o1");test(_lkDraft.locked&&!$("lko-org"),"owner lock");
 openLkOfferModal(null);pickLkOfferType("goods");test(_lkDraft.ownerType==="ORG","goods author");
 const demo=loadState(),o=demo.user.offers.find(x=>x.id==='o7');o.status='DELETED';o.rsoBenefit={enabled:false};
 const restored=hydrateState(demo).user.offers.find(x=>x.id==='o7');
 test(restored.status==='DELETED'&&!restored.rsoBenefit.enabled,'restore');
 for(const isOffer of [true,false]){
   if(isOffer){openLkOfferModal(null);setLkDraftOwner('ORG')}else openLkReqModal(null);
   const d=isOffer?_lkDraft:_lkReqDraft,kind=isOffer?pickLkOfferType:pickLkReqType,cond=isOffer?pickLkOfferCond:pickLkReqCond,tab=isOffer?setLkOfferTab:setLkReqTab;
   for(const t of ref.byDict('PublicationType')){
     if(isOffer&&t.code==='expert_offer')continue;
     kind(t.code);tab('main');
     for(const opt of t.options){
       cond(opt.code);test(ref.publicationCodes(d).includes(opt.code),opt.code);cond(opt.code);
     }
     for(const k of ['cat',isOffer?'price':'terms','media','pub','main']){
       tab(k);test(document.documentElement.scrollWidth<=innerWidth+1,t.code+' '+k);
     }
   }
   kind('service_product');cond('service_product_service');cond('service_product_training');kind('goods');kind('service_product');
   test(ref.publicationCodes(d).length===2,'condition cache');
   if(!isOffer){
     const file={name:'test.pdf',size:10};
     pickLkReqDocs({files:Array(11).fill(file)});test(!d.media.files.length,'reject batch');
     pickLkReqDocs({files:Array(10).fill(file)});test(d.media.files.length===10,'accept batch');
   }
 }
 return errors;
},
  market: function checkMarket(){
 const errors=[],test=(ok,k)=>{if(!ok) errors.push(k)};
 S.pvRole="GUEST";
 S.user.privacy.inCatalog=false;
 test(!renderDirectory("people",new URLSearchParams()).includes("#/people/"+S.user.handle+'"'),"catalog privacy");
 test(renderDirectory("companies",new URLSearchParams("OrgType=venue")).includes("#/companies/101"),"venue");
 const r=S.user.requests.find(x=>x.id==='r1');
 S.pvRole='GUEST';r.showCustomerToGuests=false;r.ownerOrgName='HIDDEN-CUSTOMER';r.media={files:[{name:'HIDDEN-FILE'}]};
 S.responses.push({id:'tmp',requestId:r.id,authorUserId:S.user.id,ownerType:'USER',message:'HIDDEN-MESSAGE',status:'ACTIVE'});
 render();test(!document.body.innerText.includes('HIDDEN-'),'guest');
 S.pvRole='AUTH';render();test(document.body.innerText.includes('HIDDEN-MESSAGE'),'sender');
 S.catReqKind='expert_offer';S.catReqSpec=['test'];S.catReqInd=['unused'];renderRequestsCatalog();
 test(S.catReqSpec.length===1&&!S.catReqInd.length,'specialization');
 r.subjectCodes=[r.subjectCode,'service_product_training'];r.title='MULTI-TEST';S.catReqKind=r.reqType;S.catReqSubj='service_product_training';S.catReqSpec=[];
 test(renderRequestsCatalog().includes('MULTI-TEST'),'second condition');
 return errors;
}
};
