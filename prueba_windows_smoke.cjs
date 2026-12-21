const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
class Element {
 constructor(tag='div'){this.tag=tag;this.children=[];this.value='';this.textContent='';this.checked=false;this.style={};}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 querySelectorAll(tag){return this.children.flatMap(x=>x instanceof Element?[...(x.tag===tag?[x]:[]),...x.querySelectorAll(tag)]:[])}
}
const elements=new Map(), get=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id)};
get('case').value='slow';
const ctx=vm.createContext({document:{getElementById:get,createElement:t=>new Element(t),createTextNode:t=>t},structuredClone,Date,console});
const script=fs.readFileSync(path.join(__dirname,'web/windows.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
vm.runInContext(script,ctx);
assert.equal(get('cpu').textContent,'—');assert.equal(get('print').disabled,true);
get('sample').onclick();
assert.equal(get('cpu').textContent,'88 %');
assert.equal(get('services').children.length,6);
assert.equal(get('events').children.length,2);
assert.equal(get('print').disabled,false);
const evalJs=s=>vm.runInContext(s,ctx);
assert.ok(evalJs('findings(sample).some(x=>x.includes("CPU elevada"))'));
assert.ok(evalJs('findings(sample).some(x=>x.includes("menos del 15"))'));
assert.throws(()=>evalJs('validate({...sample,cpuPct:101})'),/CPU/);
assert.throws(()=>evalJs('validate({...sample,logs:[{log:"Security"}]})'),/eventos/);
assert.throws(()=>evalJs('validate({...sample,network:{total:1,up:2}})'),/red/);
evalJs('render(validate({...sample,source:"windows-local",cpuPct:null,memory:null,disks:[],services:[],network:null,logs:[],warnings:["Sin permisos"]}))');
assert.equal(get('cpu').textContent,'—');
assert.match(get('origin').children[0].textContent,/importada/);
assert.match(get('warnings').children[1].textContent,/Sin permisos/);
get('clear').onclick();assert.equal(get('print').disabled,true);
get('case').value='account';get('case').onchange();
assert.match(get('caseDetail').textContent,/cuenta ficticia/);assert.equal(get('checks').querySelectorAll('input').length,3);
get('labForm').onsubmit({preventDefault(){}});assert.match(get('labMessage').textContent,/Completa/);
if(process.argv[2]){
 ctx.input=JSON.parse(fs.readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,''));
 assert.equal(evalJs('validate(input).source'),'windows-local');
 evalJs('render(validate(input))');
 assert.match(get('origin').children[0].textContent,/importada/);
 console.log('OK: captura Windows real compatible con el esquema de la interfaz (sin publicar datos).');
}
console.log('OK: validación, valores ausentes, umbrales, vista simulada/importada y laboratorio con DOM simulado.');
