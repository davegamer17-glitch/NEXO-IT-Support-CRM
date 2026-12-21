const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class Element {
 constructor(tag='div'){this.tag=tag;this.children=[];this.value='';this.textContent='';this.checked=false;}
 set id(x){this._id=x;elements.set(x,this)}
 get id(){return this._id}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(){this.children=[]}
 setAttribute(){}
 add(o){this.children.push(o);if(this.children.length===1)this.value=o.value}
 addEventListener(){}
 click(){this.onclick?.()}
}
const elements=new Map(),storage=new Map();
const get=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id)};
get('scenario').value='access';
const ctx=vm.createContext({document:{getElementById:get,createElement:t=>new Element(t),createTextNode:t=>t},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},Option:class{constructor(t,v){this.text=t;this.value=v}},structuredClone,Date,confirm:()=>true,console});
vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'web/security.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1],ctx);
assert.equal(get('openCount').textContent,3);
get('simulate').click();assert.equal(get('openCount').textContent,4);
const db=JSON.parse(storage.get('nexo6-security-lab-v1'));assert.equal(db.items.at(-1).id,'SC-0004');assert.equal(db.items.at(-1).title,'Acceso no autorizado');
assert.equal(vm.runInContext('load().items.length',ctx),4);
const submit=()=>get('reviewForm').onsubmit({preventDefault(){}});
get('note').value='Verificación inicial';submit();
assert.equal(vm.runInContext('db.items.at(-1).status',ctx),'En verificación');
get('nextStatus').value='Cerrada';get('note').value='Cierre sin verificación';submit();
assert.match(get('message').textContent,/Para cerrar/);
get('outcome').value='Incidente simulado confirmado';
for(const label of get('reviewForm').children)for(const child of label.children||[])if(child.type==='checkbox')child.checked=true;
submit();assert.match(get('message').textContent,/se escala antes/);
get('nextStatus').value='Escalada';get('note').value='Escalado';submit();assert.equal(get('escalatedCount').textContent,1);
get('nextStatus').value='Cerrada';get('note').value='Cierre verificado';submit();assert.equal(get('closedCount').textContent,1);
assert.equal(vm.runInContext('load().items.at(-1).history.length',ctx),4);
get('reset').click();assert.equal(get('openCount').textContent,3);assert.equal(get('closedCount').textContent,0);
console.log('OK: recepción, contadores, persistencia, bloqueo de cierre, escalado, historial y restauración con DOM simulado.');
