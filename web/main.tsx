import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
const local=location.protocol==='file:' || document.documentElement.hasAttribute('data-demo')
const states=['Abierta','En curso','Resuelta'], priorities=['Alta','Media','Baja']
const sample={clients:[['Lima Estudio','Ana Díaz','ana@lima.example'],['Atlas Norte','Mar Ruiz','mar@atlas.example'],['Faro Digital','Leo Gil','leo@faro.example']],tickets:[
['Error al sincronizar contactos de Zoho CRM',0,0,0,'Los contactos del formulario no aparecen en el CRM.'],
['Sin acceso a la VPN',1,0,1,'La conexión falla tras cambiar la contraseña.'],
['Permisos de carpeta compartida',2,1,0,'El equipo de ventas necesita acceso de lectura.'],
['Duplicados en el informe SQL',0,1,1,'Comprobar las claves del JOIN.'],
['Configuración de correo',1,2,2,'Cuenta configurada y envío de prueba confirmado.'],
['Impresora sin conexión',2,2,2,'Se corrigió la IP del puerto y se imprimió una página de prueba.']
].map(([title,c,p,s,n],i)=>({id:106-i,title:String(title),c:Number(c),p:Number(p),s:Number(s),owner:s?'David':'',log:[String(n)]}))}
type Ticket=typeof sample.tickets[number]&{created:number,closed:number}
type Guide={title:string,topic:string,steps:string}
type Data={guides:Guide[],clients:string[][],assets:string[][],tickets:Ticket[]}
const hour=3600000,limits=[4,12,24],now=Date.now()
const guides:Guide[]=[
 {title:'La VPN no conecta',topic:'Conectividad',steps:'1. Confirma si afecta a una persona o a toda la oficina.\n2. Comprueba el acceso a internet y anota el error exacto.\n3. Verifica si hubo un cambio de contraseña. El usuario debe introducir sus propias credenciales.\n4. Comprueba el acceso a un recurso interno y registra el resultado.'},
 {title:'Contactos ausentes en el CRM',topic:'Aplicaciones',steps:'1. Anota el formulario de origen y la hora del envío.\n2. Revisa los campos obligatorios y el historial de sincronización.\n3. Usa un contacto ficticio para comprobar que se genera un solo registro.'},
 {title:'Impresora sin conexión',topic:'Equipos',steps:'1. Identifica el equipo en el inventario.\n2. Comprueba alimentación, conexión y cola de impresión.\n3. Verifica el puerto configurado y solicita una página de prueba.'}
]
const demo:Data={guides,clients:sample.clients,assets:[['PC-001','Portátil Dell','0','0','Ana Díaz'],['RED-02','Router VPN','1','1','Mar Ruiz'],['IMP-03','Impresora láser','2','0','Leo Gil']],tickets:sample.tickets.map((t,i)=>({...t,created:now-hour*[5,2,4,11.4,28,30][i],closed:t.s===2?now-20*hour:0}))}
const equipment=['En uso','En revisión','Disponible','Retirado']
function sla(x:Ticket,clock:number){
 if(!x.created)return 'Sin fecha'
 const mins=Math.ceil((x.created+limits[x.p]*hour-(x.closed||clock))/60000)
 if(x.s===2)return mins>0?'Cumplido':'Fuera de plazo'
 return mins<=0?'Vencido':Math.floor(mins/60)+' h '+mins%60+' min'
}
const root=createRoot(document.getElementById('root')!)
let revision=0,token='',editor=true,role='ADMIN'
async function start(){
 let data=demo
 if(local) data=JSON.parse(localStorage.getItem('nexo2')||'null')||demo
 else {
  const res=await fetch('/api/data',{headers:{Accept:'application/json'}})
  const info=await res.json()
  revision=info.revision; token=info.token; editor=info.editor; role=info.role|| (editor?'ADMIN':'VIEW')
  if(revision)data=JSON.parse(info.payload)
 }
 data.guides??=guides;data.assets??=[]; data.tickets.forEach(x=>{x.created??=0;x.closed??=0})
 root.render(<App initial={data}/>)
}
start().catch(()=>root.render(<p>No se pudo abrir la sesión o el almacenamiento. Recarga la página.</p>))

function App({initial}:{initial:Data}){
 const [db,set]=useState(initial),[page,go]=useState(0),[filter,F]=useState(-1)
 const [q,Q]=useState(''),[id,open]=useState(-2),[busy,B]=useState(false)
 const [clock,tick]=useState(Date.now()),[pr,P]=useState(-1)
 React.useEffect(()=>{const timer=setInterval(()=>tick(Date.now()),15000);return ()=>clearInterval(timer)},[])
 const overdue=(x:Ticket)=>sla(x,clock)==='Vencido'
 const active=db.tickets.filter(x=>x.s!==2)
 const articles=db.guides.filter(g=>match([g.title,g.topic,g.steps].join(' ')))
 const guide=db.guides[id]
 const assets=db.assets.filter(x=>match([...x,db.clients[+x[2]][0],equipment[+x[3]]].join(' ')))
 const t=db.tickets[id],c=db.clients[id]
 function match(s:string){return s.toLowerCase().includes(q.trim().toLowerCase())}
 const tickets=db.tickets.filter(x=>(pr<0||x.p===pr)&&(filter===3?overdue(x):filter<0||x.s===filter)&&match([x.title,'#'+x.id,x.owner,...db.clients[x.c]].join(' ')))
 const clients=db.clients.filter(x=>match(x.join(' ')))
 function reset(){P(-1);Q('');F(-1);open(-2)}
 async function save(form:HTMLFormElement){
  const a=Object.fromEntries(new FormData(form)) as Record<string,string>
  const next=structuredClone(db)
  if(page===3){
   if(!a.steps.trim())return alert('Escribe los pasos de la solución.')
   next.guides[id<0?next.guides.length:id]={title:a.title.trim(),topic:a.topic.trim(),steps:a.steps.trim()}
  }else if(page===2){
   if(db.assets.some((x,i)=>i!==id&&x[0].toLowerCase()===a.code.trim().toLowerCase()))return alert('Código de equipo duplicado')
   next.assets[id<0?next.assets.length:id]=[a.code.trim(),a.model.trim(),a.client,a.condition,a.owner.trim()]
  }else if(page===1)next.clients[id<0?next.clients.length:id]=[a.company.trim(),a.contact.trim(),a.email,a.phone,a.notes]
  else{
   const note=a.note.trim(),s=Number(a.status)
   if(!note&&(!t||s===2&&t.s!==2))return alert('Documenta el problema o la solución.')
   const x={created:t?t.created:Date.now(),closed:s===2?t?.closed||Date.now():0,id:t?.id??(next.tickets[0]?.id||0)+1,title:a.title.trim(),p:+a.priority,c:+a.client,s,owner:a.owner.trim(),log:[...(t?.log||[])]}
   x.log.push([new Date().toLocaleString('es-ES'),states[s],x.owner||'Sin asignar',note].filter(Boolean).join(' · '))
   if(id<0)next.tickets.unshift(x);else next.tickets[id]=x
  }
  B(true)
  try{
   if(local)localStorage.setItem('nexo2',JSON.stringify(next))
   else{
    const r=await fetch('/api/data',{method:'PUT',headers:{'Content-Type':'application/json','X-CSRF-TOKEN':token,Accept:'application/json'},body:JSON.stringify({revision,data:next})})
    if(r.status===409)return alert('Otra sesión guardó cambios. Copia tus notas y recarga.')
    if(!r.ok)throw Error()
    revision=(await r.json()).revision
   }
   set(next);reset()
  }catch{alert('Error de guardado. Comprueba la sesión y la conexión.')}finally{B(false)}
 }
 function csv(){
  const rows=page===3?[['Guía','Categoría','Pasos'],...articles.map(g=>[g.title,g.topic,g.steps])]:page===2?[['Código','Equipo','Cliente','Estado','Persona'],...assets.map(x=>[x[0],x[1],db.clients[+x[2]][0],equipment[+x[3]],x[4]])]:page===1?[['Empresa','Contacto','Correo','Teléfono','Notas'],...clients]:[['ID','Asunto','Cliente','Estado','Prioridad','Responsable','SLA','Notas'],...tickets.map(x=>[String(x.id),x.title,db.clients[x.c][0],states[x.s],priorities[x.p],x.owner,sla(x,clock),x.log.join(' | ')])]
  const body=rows.map(row=>row.map(v=>'"'+v.replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(';')).join('\r\n')
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',body]));a.download='Nexo.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 const field=(name:string,label:string,v='',type='text')=><label>{label}<input name={name} defaultValue={v} maxLength={120} required={!['owner','phone'].includes(name)} pattern=".*\S.*" type={type}/></label>
 const select=(name:string,label:string,opts:string[],v=0)=><label>{label}<select name={name} defaultValue={v}>{opts.map((o,i)=><option key={i} value={i}>{o}</option>)}</select></label>
 const names=['Incidencias','Clientes','Inventario','Guías'],a=db.assets[id]
 const nav=(i:number)=>{reset();go(i)}
 const counts=states.map((_,i)=>db.tickets.filter(x=>x.s===i).length)
 const total=db.tickets.length||1
 const colors=['#2871f1','#efa34b','#0a9a82','#d84651']
 const linked=(x:Ticket)=><button type="button" className="link" key={x.id} onClick={()=>{nav(0);open(db.tickets.indexOf(x))}}>#{x.id} · {x.title} · {states[x.s]}</button>
 return <><aside><h2>◈ Nexo <small>6.0</small></h2><nav>{names.map((n,i)=><button key={i} className={page===i?'on':''} onClick={()=>nav(i)}>{n}</button>)}</nav>
 <footer>David Quiñones<br/>{local?'Demo interactiva':role==='TECH'?'Técnico':editor?'Administrador':'Solo lectura'}
 {local?<button onClick={()=>{if(confirm('¿Restaurar los ejemplos y descartar los cambios locales de Nexo?')){localStorage.removeItem('nexo2');location.reload()}}}>Restaurar demo</button>:<a href="/logout">Salir</a>}</footer></aside>
 <main><header><div><small>SOPORTE IT　 /　 MADRID</small><h1>{page?names[page]:'Panel de incidencias'}</h1></div>
 {(editor&&(role!=='TECH'||(revision>0&&(page===0||page===2))))&&<button className="primary" onClick={()=>open(-1)}>+ {['Nueva incidencia','Nuevo cliente','Nuevo equipo','Nueva guía'][page]}</button>}</header>
 <p>{local?'Demo con datos ficticios. Los cambios se guardan en este navegador.':'Entorno local · Utiliza datos de prueba.'}</p>
 {!page&&<section><article><h3>Estado de incidencias</h3><div className="chart">
 <button aria-label="Todas" className="ring" onClick={reset} style={{background:'conic-gradient(#2871f1 '+100*counts[0]/total+'%, #efa34b 0 '+100*(counts[0]+counts[1])/total+'%, #0a9a82 0)'}}><b>{db.tickets.length}<small>Todas</small></b></button>
 <div>{['Abiertas','En curso','Resueltas'].map((l,i)=><button className="legend" key={i} onClick={()=>{reset();F(i)}}><i style={{background:colors[i]}}/>{l}<b>{counts[i]}</b></button>)}</div></div></article>
 <article><h3>Por prioridad</h3>{priorities.map((l,i)=>{
 const n=db.tickets.filter(x=>x.p===i).length
 return <button className="bar" key={l} onClick={()=>{reset();P(i)}}>{l}<span><i style={{width:100*n/total+'%',background:[colors[3],colors[1],colors[2]][i]}}/></span>{n}</button>})}</article>
 <article className="sla"><h3>Plazo de resolución</h3><button onClick={()=>{reset();F(3)}}><strong>{active.filter(overdue).length}</strong> {active.filter(overdue).length===1?'vencida':'vencidas'} ›</button><small>Alta 4 h · Media 12 h · Baja 24 h</small></article></section>}
 <div className="tools"><input type="search" placeholder="Buscar por nombre, ID o empresa" value={q} onChange={e=>Q(e.target.value)}/>
 {!page&&<><select aria-label="Estado" value={filter} onChange={e=>F(+e.target.value)}><option value="-1">Todos los estados</option>{[...states,'Vencida'].map((s,i)=><option key={i} value={i}>{s}</option>)}</select><select aria-label="Prioridad" value={pr} onChange={e=>P(+e.target.value)}><option value="-1">Prioridad</option>{priorities.map((s,i)=><option key={i} value={i}>{s}</option>)}</select></>}
 <button onClick={reset}>Limpiar</button><button onClick={()=>window.print()}>Imprimir / PDF</button><button onClick={csv}>↓ Exportar CSV</button></div>
 <div className="printOnly">NEXO · {new Date().toLocaleString('es-ES')} · {[tickets,clients,assets,articles][page].length} registros · {q||'Sin búsqueda'} {states[filter]||(filter===3?'Vencidas':'')} {priorities[pr]||''}</div>
 <article className="table">{page===3?articles.map(g=><button className="row" key={db.guides.indexOf(g)} onClick={()=>open(db.guides.indexOf(g))}><b>{g.title}<small>{g.topic}</small><span className="printOnly">{g.steps}</span></b> ›</button>):page===2?assets.map(x=><button key={x[0]} className="row" onClick={()=>open(db.assets.indexOf(x))}><b>{x[0]} · {x[1]}<small>{db.clients[+x[2]][0]} · {x[4]}</small></b><em>{equipment[+x[3]]}</em> ›</button>):page===1?clients.map(x=>{
 const i=db.clients.indexOf(x)
 return <button key={i} className="row" onClick={()=>open(i)}><b>{x[0]}<small>{x[1]} · {x[2]}</small></b>{db.tickets.filter(y=>y.c===i).length} incid. · {db.assets.filter(y=>+y[2]===i).length} eq. ›</button>}):
 tickets.map(x=><button className="row" key={x.id} onClick={()=>open(db.tickets.indexOf(x))}>#{x.id}<b>{x.title}<small>{db.clients[x.c][0]} · {x.owner||'Sin asignar'}</small></b><span style={{color:['#ae2b40','#895100','#087563'][x.p]}}>● {priorities[x.p]}</span><em className={'s'+x.s}>{states[x.s]}</em><span className={overdue(x)?'late':'time'}>{sla(x,clock)}</span> ›</button>)}
 {![tickets,clients,assets,articles][page].length&&<p>Sin resultados. Prueba a limpiar los filtros.</p>}</article></main>
 {id>=-1&&<div className="shade"><dialog open key={page+'-'+id}><form onSubmit={e=>{e.preventDefault();save(e.currentTarget)}}>
 <header><h2>{page===3?'Guía de soporte':page===2?'Ficha de equipo':page?'Ficha de cliente':t?'Incidencia #'+t.id:'Nueva incidencia'}</h2><button disabled={busy} type="button" onClick={()=>open(-2)}>Cerrar</button></header>
 <fieldset disabled={!editor||busy||(role==='TECH'&&(revision===0||(page!==0&&page!==2)))}>
 {page===3?<>{field('title','Título',guide?.title)}{field('topic','Categoría',guide?.topic)}<label>Pasos<textarea required name="steps" style={{minHeight:220}} maxLength={4000} defaultValue={guide?.steps}/></label></>:page===2?<>{field('code','Código',a?.[0])}{field('model','Equipo o modelo',a?.[1])}{select('client','Cliente',db.clients.map(x=>x[0]),+(a?.[2]||0))}{select('condition','Estado',equipment,+(a?.[3]||0))}{field('owner','Persona asignada',a?.[4])}</>:page?<>{field('company','Empresa',c?.[0])}{field('contact','Contacto',c?.[1])}{field('email','Correo',c?.[2],'email')}{field('phone','Teléfono',c?.[3],'tel')}<label>Notas<textarea name="notes" defaultValue={c?.[4]}/></label></>:
 <>{field('title','Asunto',t?.title)}{select('client','Cliente',db.clients.map(x=>x[0]),t?.c)}{select('priority','Prioridad',priorities,t?.p??1)}{field('owner','Técnico responsable',t?.owner)}{select('status','Estado',states,t?.s)}
 {t?.created?<p>Objetivo · {new Date(t.created+limits[t.p]*hour).toLocaleString('es-ES')}</p>:null}
 {t?.log.map((n,i)=><p key={i}>{n}</p>)}{(editor&&(role!=='TECH'||(revision>0&&(page===0||page===2))))&&<label>Consultar una guía<select defaultValue="" onChange={e=>{
 const box=e.currentTarget.form!.elements.namedItem('reference') as HTMLOutputElement
 box.value=db.guides[Number(e.target.value)]?.steps||''
 }}><option value="-1">Elegir guía</option>{db.guides.map((g,i)=><option key={i} value={i}>{g.title}</option>)}</select><output name="reference" style={{whiteSpace:'pre-wrap'}}/></label>}
 {(editor&&(role!=='TECH'||(revision>0&&(page===0||page===2))))&&<label>{t?'Nota o solución':'Descripción'}<textarea maxLength={1500} name="note"/></label>}</>}
 {(editor&&(role!=='TECH'||(revision>0&&(page===0||page===2))))&&<button className="primary">Guardar</button>}</fieldset>
 {page===1&&c&&<><h3>Equipos</h3>{db.assets.filter(x=>+x[2]===id).map(x=><p key={x[0]}>{x[0]} · {x[1]} · {equipment[+x[3]]}</p>)}<h3>Incidencias · guarda antes de abrir otra ficha</h3>{db.tickets.filter(x=>x.c===id).map(linked)}</>}
 </form></dialog></div>}</>
}
