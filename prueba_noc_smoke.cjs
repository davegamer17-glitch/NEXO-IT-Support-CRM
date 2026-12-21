const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
class Element {
 constructor(tag='div'){this.tag=tag;this.children=[];this.value='';this.textContent='';this.checked=false;this.style={};}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 querySelectorAll(tag){return this.children.flatMap(x=>x instanceof Element?[...(x.tag===tag?[x]:[]),...x.querySelectorAll(tag)]:[])}
}
const elements=new Map(), get=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id)};
get('case').value='gateway';
const ctx=vm.createContext({document:{getElementById:get,createElement:t=>new Element(t),createTextNode:t=>t},structuredClone,Date,console});
const script=fs.readFileSync(path.join(__dirname,'web/noc.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
vm.runInContext(script,ctx);
const evalJs=s=>vm.runInContext(s,ctx);
assert.equal(get('active').textContent,'—');assert.equal(get('print').disabled,true);
get('sample').onclick();
assert.equal(get('active').textContent,'1 / 2');assert.equal(get('gateway').textContent,'Sin puerta elegible');
assert.ok(evalJs('findings(example).some(x=>x.includes("APIPA"))'));assert.equal(get('recovery').disabled,false);
get('recovery').onclick();
assert.equal(get('gateway').textContent,'Responde');assert.equal(get('latency').textContent,'2 ms');
assert.equal(get('comparison').children.length,2);assert.equal(get('recovery').disabled,true);
assert.throws(()=>evalJs('validate({...example,gateway:{status:"reachable",sent:2,received:0,avgMs:null}})'),/inconsistentes/);
assert.throws(()=>evalJs('validate({...example,adapters:[{...example.adapters[0],apipaCount:2}]})'),/Inventario/);
assert.throws(()=>evalJs('validate({...example,adapters:[{...example.adapters[0],id:"192.168.1.1"}]})'),/Inventario/);
evalJs('render(validate({...example,source:"windows-local",adapters:null,gateway:{status:"unavailable",sent:0,received:0,avgMs:null},warnings:["Prueba sin permisos"]}),true)');
assert.equal(get('active').textContent,'—');assert.match(get('origin').children[0].textContent,/importada/);
assert.match(get('warnings').children[1].textContent,/Prueba sin permisos/);
assert.equal(get('comparison').children.length,1);
get('clear').onclick();assert.equal(get('print').disabled,true);
get('case').value='dns';get('case').onchange();
assert.match(get('caseDetail').textContent,/no resuelve/);assert.equal(get('checks').querySelectorAll('input').length,3);
get('labForm').onsubmit({preventDefault(){}});assert.match(get('labMessage').textContent,/Completa/);
if(process.argv[2]){
 ctx.input=JSON.parse(fs.readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,''));
 assert.equal(evalJs('validate(input).source'),'windows-local');
 evalJs('render(validate(input))');
 assert.match(get('origin').children[0].textContent,/importada/);
 console.log('OK: captura Windows compatible sin publicar datos.');
}
console.log('OK: ejemplo, comparación, validación de datos, estados ausentes, laboratorio y limpieza.');
