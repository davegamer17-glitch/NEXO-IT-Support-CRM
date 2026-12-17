import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
const local=location.protocol==='file:'
const states=['Abierta','En curso','Resuelta'], priorities=['Alta','Media','Baja']
const sample={clients:[['Lima Estudio','Ana Díaz','ana@lima.example'],['Atlas Norte','Mar Ruiz','mar@atlas.example'],['Faro Digital','Leo Gil','leo@faro.example']],tickets:[
['Error al sincronizar contactos de Zoho CRM',0,0,0,'Los contactos del formulario no aparecen en el CRM.'],
['Sin acceso a la VPN',1,0,1,'La conexión falla tras cambiar la contraseña.'],
['Permisos de carpeta compartida',2,1,0,'El equipo de ventas necesita acceso de lectura.'],
['Duplicados en el informe SQL',0,1,1,'Comprobar las claves del JOIN.'],
['Configuración de correo',1,2,2,'Cuenta configurada y envío de prueba confirmado.'],
['Impresora sin conexión',2,2,2,'Se corrigió la IP del puerto y se imprimió una página de prueba.']
].map(([title,c,p,s,n],i)=>({id:106-i,title:String(title),c:Number(c),p:Number(p),s:Number(s),owner:s?'David':'',log:[String(n)]}))}
type Data=typeof sample
const root=createRoot(document.getElementById('root')!)
let revision=0,token='',editor=true
async function start(){
 let data=sample
 if(local) data=JSON.parse(localStorage.getItem('nexo2')||'null')||sample
 else {
  const res=await fetch('/api/data',{headers:{Accept:'application/json'}})
  const info=await res.json()
  revision=info.revision; token=info.token; editor=info.editor
  if(revision)data=JSON.parse(info.payload)
 }
 root.render(<App initial={data}/>)
}
start().catch(()=>root.render(<p>No se pudo abrir la sesión o el almacenamiento. Recarga la página.</p>))

function App({initial}:{initial:Data}){
 const [db,set]=useState(initial),[page,go]=useState(0),[filter,F]=useState(-1)
 const [q,Q]=useState(''),[id,open]=useState(-2),[busy,B]=useState(false)
 const t=db.tickets[id],c=db.clients[id]
 const match=(s:string)=>s.toLowerCase().includes(q.trim().toLowerCase())
 const tickets=db.tickets.filter(x=>(filter<0||x.s===filter)&&match([x.title,'#'+x.id,x.owner,...db.clients[x.c]].join(' ')))
 const clients=db.clients.filter(x=>match(x.join(' ')))
 function reset(){Q('');F(-1);open(-2)}
 async function save(form:HTMLFormElement){
  const a=Object.fromEntries(new FormData(form)) as Record<string,string>
  const next=structuredClone(db)
  if(page===1)next.clients[id<0?next.clients.length:id]=[a.company.trim(),a.contact.trim(),a.email]
  else{
   const note=a.note.trim(),s=Number(a.status)
   if(!note&&(!t||s===2&&t.s!==2))return alert('Documenta el problema o la solución.')
   const x={id:t?.id??(next.tickets[0]?.id||0)+1,title:a.title.trim(),p:+a.priority,c:+a.client,s,owner:a.owner.trim(),log:[...(t?.log||[])]}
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
  const rows=page?[['Empresa','Contacto','Correo'],...clients]:[['ID','Asunto','Cliente','Estado','Prioridad','Responsable','Notas'],...tickets.map(x=>[String(x.id),x.title,db.clients[x.c][0],states[x.s],priorities[x.p],x.owner,x.log.join(' | ')])]
  const body=rows.map(row=>row.map(v=>'"'+v.replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(';')).join('\r\n')
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',body]));a.download='Nexo.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 const field=(name:string,label:string,v='',type='text')=><label>{label}<input name={name} defaultValue={v} maxLength={120} required={name!=='owner'} pattern=".*\S.*" type={type}/></label>
 const select=(name:string,label:string,opts:string[],v=0)=><label>{label}<select name={name} defaultValue={v}>{opts.map((o,i)=><option key={i} value={i}>{o}</option>)}</select></label>
 return <><header><nav><strong><span>◈</span> Nexo</strong>{['Incidencias','Clientes'].map((l,i)=><button key={i} className={page===i?'active':''} onClick={()=>{go(i);reset()}}>{l}</button>)}{!local&&<a style={{color:'white'}} href="/logout">Salir</a>}</nav></header>
 <main><div className="bar"><div><small>SOPORTE IT / MADRID</small><h1>{page?'Clientes':'Panel de incidencias'}</h1></div>
 {editor&&<button className="primary" onClick={()=>open(-1)}>{page?'+ Nuevo cliente':'+ Nueva incidencia'}</button>}</div>
 {!page&&<div className="cards">{['Todas','Abiertas','En curso','Resueltas'].map((l,i)=><button key={i} className={filter===i-1?'active':''} onClick={()=>F(i-1)}>{l}<b>{db.tickets.filter(x=>!i||x.s===i-1).length}</b></button>)}</div>}
 <div className="bar"><input type="search" placeholder="Buscar por nombre, ID o empresa" style={{width:330}} value={q} onChange={e=>Q(e.target.value)}/><button onClick={csv}>↓ Exportar CSV</button></div>
 <article>{page?clients.map(x=><button className="row" key={db.clients.indexOf(x)} onClick={()=>open(db.clients.indexOf(x))}><div className="grow">{x[0]}<small>{x.slice(1).join(' · ')}</small></div>{db.tickets.filter(y=>db.clients[y.c]===x).length} incidencias ›</button>):
 tickets.map(x=><button className="row" key={x.id} onClick={()=>open(db.tickets.indexOf(x))}><span className="muted">#{x.id}</span><div className="grow">{x.title}<small>{db.clients[x.c][0]} · {x.owner||'Sin asignar'}</small></div><small className={x.p?'':'red'}>● {priorities[x.p]}</small><span className={'tag s'+x.s}>{states[x.s]}</span> ›</button>)}
 {!(page?clients:tickets).length&&<p style={{padding:20}}>Sin resultados</p>}</article>
 <footer>David Quiñones · {local?'Demo local':editor?'Edición · PostgreSQL':'Solo lectura'} · Usa datos ficticios</footer></main>
 {id>=-1&&<dialog open><form onSubmit={e=>{e.preventDefault();save(e.currentTarget)}}>
 <div className="bar"><h2>{page?'Ficha de cliente':t?'Incidencia #'+t.id:'Nueva incidencia'}</h2><button disabled={busy} type="button" onClick={()=>open(-2)}>Cerrar</button></div>
 <fieldset style={{border:0,padding:0}} disabled={!editor||busy}>
 {page?<>{field('company','Empresa',c?.[0])}{field('contact','Contacto',c?.[1])}{field('email','Correo',c?.[2],'email')}{db.tickets.filter(x=>x.c===id).map(x=><p key={x.id}>#{x.id} · {x.title} · {states[x.s]}</p>)}</>:
 <>{field('title','Asunto',t?.title)}{select('client','Cliente',db.clients.map(x=>x[0]),t?.c)}{select('priority','Prioridad',priorities,t?.p??1)}{field('owner','Técnico responsable',t?.owner)}{select('status','Estado',states,t?.s)}
 {t?.log.map((n,i)=><p key={i}>{n}</p>)}{editor&&<label>{t?'Nota o solución':'Descripción'}<textarea maxLength={1500} name="note"/></label>}</>}
 {editor&&<button className="primary">Guardar</button>}</fieldset></form></dialog>}</>
}
