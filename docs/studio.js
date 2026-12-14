const localServer=location.hostname==='127.0.0.1'&&location.port==='8776'
const invitation=location.hash.match(/^#class=([a-z0-9-]{1,63})\.([A-Za-z0-9_-]{32})$/)
if(invitation){
 sessionStorage.setItem('gatebiteClass',invitation[1]+'.'+invitation[2])
 history.replaceState(null,'',location.pathname+'?airport=JFK#home')
}
const room=(sessionStorage.getItem('gatebiteClass')||'').match(/^([a-z0-9-]{1,63})\.([A-Za-z0-9_-]{32})$/)
const hasRank=localServer||!!room
async function api(path,body){
 if(!hasRank||path!=='/rank')throw Error()
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),localServer?52000:22000)
 try{
 const headers={'Content-Type':'application/json'}
 if(!localServer)headers['X-Class']=room[2]
 const r=await fetch(localServer?path:'https://'+room[1]+'.trycloudflare.com/rank',{method:'POST',headers,body:JSON.stringify(body),signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'})
 if(!r.ok)throw Error()
 const result=await r.json()
 if(result.model!=='qwen2.5:1.5b'||!Number.isInteger(result.index)||result.index < -1||result.index>=body.items.length)throw Error()
 return result
 }finally{clearTimeout(timer)}
}
airportData.LAX=Object.entries(lax.shops).flatMap(([t,list])=>list.map(([name],i)=>[t,name,tx(t)+' · Map '+(i+1),'after',lax.urls[t]]))
snapshots.Floret={url:'https://florarestaurantgroup.com/wp-content/uploads/2026/11/Menu-11.25.26.pdf',items:floret}
function lookup(a,t,v){
 let key=Object.keys(snapshots).find(k=>v.name.startsWith(k))
 if(key==='Alidoro'&&t!=='8')return
 if(key==='PF Chang'&&a!=='LAX')return
 if(v.name==="Dunkin'"){
 if(t==='8'&&v.loc==='Baggage Claim')key='Dunkin Arrivals'
 if(t==='8'&&v.loc==='gates 39')key='Dunkin C'
 if(t==='5'&&v.loc==='Baggage Claim')key='Dunkin T5'
 }
 return snapshots[key]
}
function jumpLinks(){
 const box=$('jump');box.replaceChildren()
 const a=trip.airport
 for(const t of new Set(airportData[a].filter(([t,name,loc])=>lookup(a,t,{name,loc})).map(r=>r[0]))){
 const b=document.createElement('button');b.type='button'
 b.textContent=a==='SEA'?areaTitle(t):tx(t)
 b.disabled=t===area
 b.onclick=()=>{if(t==='central'){loadArea(t);return}
 $('term').value=t;gates();configure();$('gateSummary').textContent+=' · Confirm gate'}
 box.append(b)
 }
 if(box.children.length)box.prepend('Published menus · Set trip area ')
}
$('examples').onchange=()=>loadArea(area)
if(!hasRank)$('chatHeading').insertAdjacentHTML('afterend','<small>Web demo · Menu filters only</small>')
$('shops').parentElement.id='browse'
$('map').after(Object.assign(document.createElement('div'),{id:'floor'}))
$('shortcuts').insertAdjacentHTML('afterend','<div id="zones"></div>')
$('shortcuts').innerHTML=''
for(const [key,title] of Object.entries({browse:'Restaurants',chat:'Ask GateBite',mapCard:'Airport map'})){
 const b=document.createElement('button');b.textContent=title;b.dataset.key=key;b.onclick=()=>{if(key==='browse'&&filter)pickShop(-1);viewPanel(key)};$('shortcuts').append(b)
}
function viewPanel(key){
 for(const id of ['browse','chat','mapCard','meal'])$(id).hidden=id!==key
 $('zones').hidden=key==='meal'||key==='chat'
 for(const b of $('shortcuts').children)b.setAttribute('aria-pressed',String(b.dataset.key===(key==='meal'?'browse':key)))
}
$('meal').insertAdjacentHTML('afterbegin','<button type="button" id="backList">← Restaurants</button>')
$('backList').onclick=()=>{pickShop(-1);viewPanel('browse');$('shortcuts').scrollIntoView()}
function floorPlan(){
 const key=trip.airport+area,f=$('floor')
 if(f.dataset.key===key)return
 f.dataset.key=key
 const sea=trip.airport==='SEA',url=sea?'maps/'+area+'.png':'https://maps.jfkairport.com/'
 f.innerHTML=sea?'<a target="_blank" href="'+url+'"><img src="'+url+'" alt="SEA floor plan for '+area+'">Enlarge floor plan ↗</a> · <a href="maps/overview.png" target="_blank">Airport overview ↗</a> · <a href="https://flysea.org/page/printable-airport-directories" target="_blank">Port of Seattle ↗</a>':'<p>Select Terminal '+area+' in the JFK map. <a target="_blank" href="'+url+'">Open full map ↗</a></p><iframe loading="lazy" title="Official JFK interactive map" src="'+url+'"></iframe>'
}
const gallery=["1495474472287-4d71bcdd2085.jpg", "1501339847302-ac426a4a7cbb.jpg", "1509440159596-0249088772ff.jpg", "1511690743698-d9d85f2fbf38.jpg", "1512621776951-a57141f2eefd.jpg", "1513104890138-7c749659a591.jpg", "1517248135467-4c7edcad34c4.jpg", "1546069901-ba9599a7e63c.jpg", "1550547660-d9450f859349.jpg", "1553621042-f6e147245754.jpg", "1565299585323-38d6b0865b47.jpg", "1565299624946-b28f40a0ae38.jpg"]
new MutationObserver(()=>{
 for(const [i,b] of [...$('shops').querySelectorAll('button')].entries()){
 const name=b.querySelector('div')?.firstChild?.textContent||b.textContent
 const idx=/pizza|slice/i.test(name)?5:/coffee|starbucks|caff|peet|dunkin/i.test(name)?0:/sushi|japan/i.test(name)?9:/burger|shack|woody|donald/i.test(name)?8:/taco|mex|toros/i.test(name)?10:/bread|bagel|bak|pretzel/i.test(name)?2:/floret|green|chopt|salad/i.test(name)?4:[6,3,1,7][i%4]
 b.style.setProperty('--photo','url("photos/'+gallery[idx]+'")')
 }
}).observe($('shops'),{childList:true})

if(room&&!localServer){
 $('chatHeading').insertAdjacentHTML('afterend','<small>Class demo · Requests and menu options go to the host Mac via Cloudflare. Avoid personal details.</small>')
 const panel=document.createElement('details')
 panel.innerHTML='<summary style="cursor:pointer;color:var(--sun)">Class demo · Show QR to join</summary><div style="background:white;padding:12px;width:fit-content;margin:14px auto"></div><button type="button">Leave class demo</button>'
 const qrCode=qrcode(0,'M')
 qrCode.addData(location.origin+location.pathname+'#class='+room[0]);qrCode.make()
 panel.querySelector('div').innerHTML=qrCode.createSvgTag(5,20)
 panel.querySelector('button').onclick=()=>{sessionStorage.removeItem('gatebiteClass');location.reload()}
 $('home').prepend(panel)
}
