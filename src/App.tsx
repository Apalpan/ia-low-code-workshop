import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {AecodeLogo} from './AecodeLogo';
import {MotionPlayer} from './remotion/MotionPlayer';

type Slide = {title: string; label: string; node: ReactNode; note: string; tone?: 'ink'};
type CaseId = 'request' | 'meeting' | 'document';

const base = import.meta.env.BASE_URL;

function Title({eyebrow, children, lead}: {eyebrow?: string; children: ReactNode; lead?: ReactNode}) {
  return <header className="slide-head reveal">
    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
    <h2>{children}</h2>
    {lead && <p className="lead">{lead}</p>}
  </header>;
}

function NodeFlow({items, human = -1}: {items: Array<{k: string; v: string}>; human?: number}) {
  const [active, setActive] = useState(0);
  return <div className="node-flow reveal" role="list" aria-label="Secuencia del flujo">
    {items.map((item, i) => <button key={item.k} role="listitem" className={`flow-node ${active===i?'active':''} ${human===i?'human':''}`} onClick={()=>setActive(i)}>
      <span>{String(i+1).padStart(2,'0')}</span><b>{item.k}</b><small>{item.v}</small>
    </button>)}
    <p className="flow-caption" aria-live="polite"><b>Contrato:</b> {items[active].v}</p>
  </div>;
}

function Poll() {
  const options = ['Copiar datos entre apps','Perseguir aprobaciones','Resumir y repartir tareas','Preparar reportes repetidos'];
  const [votes,setVotes]=useState<number[]>([0,0,0,0]);
  return <div className="poll reveal">
    {options.map((x,i)=><button key={x} onClick={()=>setVotes(v=>v.map((n,j)=>j===i?n+1:n))}><span>{x}</span><b>{votes[i]}</b><i style={{width:`${Math.min(100,votes[i]*12)}%`}}/></button>)}
    <p>Elige el trabajo que más se repite. La automatización empieza donde aparece recurrencia, no donde aparece una herramienta.</p>
  </div>;
}

function ToggleCompare() {
  const [mode,setMode]=useState<'manual'|'flow'>('manual');
  const data=mode==='manual'
    ? {label:'Tarea manual',steps:['Abrir correo','Interpretar','Copiar','Avisar'],cost:'Contexto en la memoria de una persona'}
    : {label:'Flujo asistido',steps:['Detectar','Normalizar','Interpretar','Aprobar'],cost:'Contexto y decisiones visibles en el sistema'};
  return <div className="compare-toggle reveal">
    <div className="segmented" role="group" aria-label="Comparar estados"><button className={mode==='manual'?'on':''} onClick={()=>setMode('manual')}>Manual</button><button className={mode==='flow'?'on':''} onClick={()=>setMode('flow')}>Asistido</button></div>
    <div className={`state-map ${mode}`}><p>{data.label}</p>{data.steps.map((x,i)=><span key={x}><i>{i+1}</i>{x}</span>)}</div>
    <strong>{data.cost}</strong>
  </div>;
}

function StepClassifier() {
  const steps=[
    {q:'Cuando llega un formulario',a:'Regla',why:'El evento es estable y verificable.'},
    {q:'Entender la intención escrita',a:'IA',why:'Existe lenguaje variable y ambigüedad.'},
    {q:'Asignar por área y prioridad',a:'Regla + IA',why:'La IA propone; la regla limita.'},
    {q:'Aceptar un compromiso sensible',a:'Humano',why:'La persona conserva autoridad y responsabilidad.'},
  ];
  const [open,setOpen]=useState<boolean[]>(steps.map(()=>false));
  return <div className="classifier reveal">{steps.map((s,i)=><button key={s.q} className={open[i]?'open':''} onClick={()=>setOpen(v=>v.map((x,j)=>j===i?!x:x))}><span>{String(i+1).padStart(2,'0')}</span><b>{s.q}</b>{open[i]?<em><strong>{s.a}</strong>{s.why}</em>:<small>clasificar</small>}</button>)}</div>;
}

function StackExplorer() {
  const entries=[
    {id:'n8n',name:'n8n',role:'Orquesta eventos y aplicaciones',best:'Triggers, APIs, correo, hojas, aprobaciones',avoid:'Pedirle razonamiento abierto sin contrato'},
    {id:'llm',name:'LLM',role:'Interpreta lenguaje y estructura información',best:'Clasificar, extraer, resumir, proponer',avoid:'Autorizar acciones irreversibles'},
    {id:'codex',name:'Codex',role:'Razona sobre proyectos y produce artefactos',best:'Auditorías, runbooks, código, reportes, revisión',avoid:'Usarlo como bus de integración en tiempo real'},
  ];
  const [id,setId]=useState('n8n'); const current=entries.find(x=>x.id===id)!;
  return <div className="stack-explorer reveal"><div className="stack-tabs">{entries.map(x=><button key={x.id} className={id===x.id?'on':''} onClick={()=>setId(x.id)}>{x.name}</button>)}</div><article><p>{current.role}</p><dl><div><dt>Úsalo para</dt><dd>{current.best}</dd></div><div><dt>No para</dt><dd>{current.avoid}</dd></div></dl></article></div>;
}

const examples: Record<CaseId,{label:string,input:string,category:string,priority:string,owner:string,due:string,summary:string,risks:string,action:string}> = {
  request:{label:'Solicitud',input:'Necesito revisar la propuesta del proveedor Delta antes del viernes. Presupuesto estimado: S/ 18,000.',category:'Compras',priority:'Alta',owner:'Responsable de compras',due:'Viernes',summary:'Revisar propuesta de proveedor Delta.',risks:'Fecha límite cercana; monto sujeto a validación.',action:'Crear tarea y solicitar aprobación del responsable.'},
  meeting:{label:'Reunión',input:'Carla enviará la versión final el jueves. Luis valida costos y Alejandro aprueba.',category:'Compromiso',priority:'Media',owner:'Carla / Luis',due:'Jueves',summary:'Cerrar versión y validar costos antes de aprobación.',risks:'Dependencia secuencial entre entrega y validación.',action:'Crear dos tareas enlazadas y un gate de aprobación.'},
  document:{label:'Documento',input:'La cláusula 8 establece penalidad si el informe no se entrega dentro de 10 días calendario.',category:'Contrato',priority:'Alta',owner:'Owner contractual',due:'10 días calendario',summary:'Controlar plazo de entrega asociado a cláusula 8.',risks:'Posible penalidad por vencimiento.',action:'Registrar obligación, fecha y revisión legal humana.'},
};

function Simulator() {
  const [caseId,setCaseId]=useState<CaseId>('request');
  const [input,setInput]=useState(examples.request.input);
  const [ran,setRan]=useState(false);
  const choose=(id:CaseId)=>{setCaseId(id);setInput(examples[id].input);setRan(false)};
  const out=examples[caseId];
  return <div className="simulator reveal">
    <div className="sim-input"><div className="stack-tabs">{(Object.keys(examples) as CaseId[]).map(id=><button key={id} className={caseId===id?'on':''} onClick={()=>choose(id)}>{examples[id].label}</button>)}</div><label>Entrada<textarea value={input} onChange={e=>{setInput(e.target.value);setRan(false)}}/></label><button className="primary" onClick={()=>setRan(true)}>Procesar muestra</button><small>Demo local: no envía datos ni llama a una API.</small></div>
    <div className={`sim-output ${ran?'ready':''}`} aria-live="polite">{ran?<><span className="status">Salida estructurada</span><h3>{out.summary}</h3><dl><div><dt>Categoría</dt><dd>{out.category}</dd></div><div><dt>Prioridad</dt><dd>{out.priority}</dd></div><div><dt>Owner</dt><dd>{out.owner}</dd></div><div><dt>Fecha</dt><dd>{out.due}</dd></div></dl><p><b>Riesgo:</b> {out.risks}</p><p><b>Acción:</b> {out.action}</p><button className="approve">Aprobar para registrar</button></>:<p>La salida aparecerá aquí como un contrato: campos, riesgo, acción y aprobación.</p>}</div>
  </div>;
}

function WorkflowMap() {
  const nodes=['Form Trigger','Normalizar','OpenAI · JSON','Validar','Aprobación','Google Sheets','Notificar'];
  const [selected,setSelected]=useState(0);
  const descriptions=['Captura una entrada reproducible.','Limpia campos y genera CaseId.','Convierte lenguaje en un esquema definido.','Rechaza campos incompletos o fuera de rango.','La persona acepta, corrige o rechaza.','Persiste salida y evidencia.','Cierra el ciclo con estado verificable.'];
  return <div className="workflow-map reveal"><div>{nodes.map((n,i)=><button key={n} className={selected===i?'on':''} onClick={()=>setSelected(i)}><span>{i+1}</span>{n}</button>)}</div><aside><p>{descriptions[selected]}</p><code>{selected===2?'title · priority · owner · dueDate · risks':selected===4?'approve | correct | reject':'input → output → log'}</code></aside></div>;
}

function FailureLab() {
  const items=[
    ['Entrada libre','Definir campos mínimos y ejemplo válido'],
    ['IA sin esquema','Exigir JSON y validar cada campo'],
    ['Acción directa','Insertar aprobación antes del efecto externo'],
    ['Sin evidencia','Guardar CaseId, estado, responsable y fecha'],
  ];
  const [fixed,setFixed]=useState<boolean[]>(items.map(()=>false));
  return <div className="failure-lab reveal">{items.map((x,i)=><button key={x[0]} className={fixed[i]?'fixed':''} onClick={()=>setFixed(v=>v.map((a,j)=>j===i?!a:a))}><span>{fixed[i]?'CORREGIDO':'FALLA'}</span><b>{fixed[i]?x[1]:x[0]}</b><small>{fixed[i]?'Contrato aplicado':'clic para corregir'}</small></button>)}</div>;
}

function BuilderCanvas() {
  const [trigger,setTrigger]=useState('Formulario'); const [ai,setAi]=useState('Clasificar'); const [action,setAction]=useState('Crear tarea');
  return <div className="builder-canvas reveal"><form><label>Cuando ocurra<select value={trigger} onChange={e=>setTrigger(e.target.value)}><option>Formulario</option><option>Reunión</option><option>Documento nuevo</option></select></label><label>La IA debe<select value={ai} onChange={e=>setAi(e.target.value)}><option>Clasificar</option><option>Extraer compromisos</option><option>Detectar riesgos</option></select></label><label>Después de aprobar<select value={action} onChange={e=>setAction(e.target.value)}><option>Crear tarea</option><option>Registrar en hoja</option><option>Enviar notificación</option></select></label></form><article><span>MI CONTRATO</span><h3>{trigger} → {ai} → aprobación → {action}</h3><p><b>Fallback:</b> si falta un campo o la confianza es baja, detener y pedir revisión.</p><p><b>Evidencia:</b> CaseId, entrada, salida, decisión humana y timestamp.</p></article></div>;
}

function FinalQuiz() {
  const questions=[
    {q:'¿Qué se automatiza primero?',o:['Lo más creativo','Lo estable y repetible','Todo el proceso'],a:1},
    {q:'¿Dónde entra IA?',o:['En cada nodo','Donde hay ambigüedad','Solo al final'],a:1},
    {q:'¿Qué vuelve confiable el flujo?',o:['Más nodos','Contrato + validación + humano','Un modelo grande'],a:1},
  ];
  const [answers,setAnswers]=useState<number[]>([-1,-1,-1]);
  const score=answers.filter((x,i)=>x===questions[i].a).length;
  return <div className="quiz reveal">{questions.map((q,i)=><fieldset key={q.q}><legend>{q.q}</legend>{q.o.map((o,j)=><button key={o} className={answers[i]===j?(j===q.a?'ok':'bad'):''} onClick={()=>setAnswers(v=>v.map((x,k)=>k===i?j:x))}>{o}</button>)}</fieldset>)}<strong aria-live="polite">{answers.every(x=>x>=0)?`${score}/3 · ${score===3?'listo para construir':'revisa el contrato'}`:'Responde las 3 decisiones'}</strong></div>;
}

function Downloads() {
  const files=[
    ['Solicitud → acción','workflows/01-solicitud-a-accion.json'],
    ['Reunión → ejecución','workflows/02-reunion-a-ejecucion.json'],
    ['Documento → decisión','workflows/03-documento-a-decision.json'],
    ['Codex · auditoría diaria','codex/01-auditoria-diaria.md'],
  ];
  return <div className="downloads reveal">{files.map(f=><a key={f[1]} href={`${base}${f[1]}`} download><span>DESCARGAR</span><b>{f[0]}</b><small>{f[1].split('.').pop()?.toUpperCase()}</small></a>)}</div>;
}

function makeSlides(): Slide[] {
  return [
    {title:'IA + herramientas low-code',label:'Portada',note:'Abre con la promesa: hoy no verán una lista de herramientas; convertirán una tarea recurrente en un flujo operable.',node:<div className="cover reveal"><p className="eyebrow">DÍA 2 · FLUJOS AUTOMATIZADOS</p><h1>IA + herramientas<br/><span>low-code</span></h1><p>De la tarea manual al flujo asistido.</p><div className="cover-contract"><span>45 min</span><span>3 casos</span><span>1 patrón reutilizable</span></div></div>},
    {title:'¿Qué trabajo te roba cada semana?',label:'Encuesta',note:'Haz votar. No expliques todavía. Usa el patrón más votado como ejemplo durante el resto del taller.',node:<><Title eyebrow="ACTIVACIÓN">¿Qué trabajo te roba cada semana?</Title><Poll/></>},
    {title:'Una salida que ya puedes usar',label:'Resultado',note:'El resultado observable es dibujar y probar un contrato de flujo, no aprender botones de n8n.',node:<><Title eyebrow="PROMESA">En 45 minutos podrás convertir una tarea en un flujo controlado.</Title><div className="outcome"><span><b>1</b>Detectar el tramo estable</span><span><b>2</b>Ubicar la ambigüedad</span><span><b>3</b>Definir aprobación y evidencia</span></div></>},
    {title:'La tarea no es un bloque',label:'Radiografía',note:'Pide que verbalicen qué parte es evento, regla, interpretación y responsabilidad.',node:<><Title eyebrow="RADIOGRAFÍA">La tarea no es un bloque. Es una secuencia de decisiones.</Title><NodeFlow items={[{k:'Llega',v:'Un evento observable inicia el trabajo.'},{k:'Ordena',v:'Reglas limpian y enrutan datos.'},{k:'Interpreta',v:'IA trabaja donde el lenguaje varía.'},{k:'Responde',v:'Una persona conserva autoridad.'}]} human={3}/></>},
    {title:'No todo necesita IA',label:'Comparación',note:'Cambia el toggle. La diferencia es dónde vive el contexto y cómo se registra la decisión.',node:<><Title eyebrow="ANTES / DESPUÉS">No todo necesita IA. Todo flujo necesita estado.</Title><ToggleCompare/></>},
    {title:'No-code, low-code y código',label:'Criterio',note:'No son niveles de madurez. Son superficies distintas. Low-code gana cuando hay integraciones y lógica visible.',node:<><Title eyebrow="ELECCIÓN DE SUPERFICIE">Elige por complejidad y control, no por moda.</Title><div className="three-ways"><article><span>NO-CODE</span><h3>Configurar</h3><p>Casos simples, plantillas y usuarios no técnicos.</p></article><article className="focus"><span>LOW-CODE</span><h3>Orquestar</h3><p>Integraciones, lógica visible y extensiones puntuales.</p></article><article><span>CÓDIGO</span><h3>Construir</h3><p>Experiencias propias, escala y control profundo.</p></article></div></>},
    {title:'Una etiqueta joven para una práctica antigua',label:'Anécdota',note:'Dato anecdótico: Forrester consolidó el término low-code en 2014; n8n nació en 2019 y su nombre viene de nodemation.',node:<><Title eyebrow="DOS DATOS PARA RECORDAR">La idea es antigua. La interfaz cambió.</Title><div className="timeline"><article><b>2014</b><p>Forrester consolida la categoría “low-code”.</p></article><i/><article><b>2019</b><p>n8n nace como “nodemation”: automatización por nodos.</p></article><i/><article><b>HOY</b><p>Los LLM agregan interpretación a flujos antes rígidos.</p></article></div></>},
    {title:'La tesis del taller',label:'Tesis',note:'Deja la frase en silencio. Esta es la regla de diseño que ordena todo el workshop.',node:<div className="statement reveal"><p>Automatiza lo estable.</p><h2>Usa IA donde existan patrones, ambigüedad o variación.</h2></div>,tone:'ink'},
    {title:'Anatomía de un flujo asistido',label:'Anatomía',note:'Haz clic en cada nodo. Un flujo completo incluye trigger, reglas, IA, humano y registro.',node:<><Title eyebrow="PATRÓN MAESTRO">Cinco contratos convierten una demo en operación.</Title><NodeFlow items={[{k:'Trigger',v:'Qué inicia y con qué datos.'},{k:'Normalizar',v:'Qué formato entra al sistema.'},{k:'Interpretar',v:'Qué propone la IA y en qué esquema.'},{k:'Aprobar',v:'Quién puede aceptar o corregir.'},{k:'Registrar',v:'Qué evidencia queda y dónde.'}]} human={3}/></>},
    {title:'¿Regla, IA o humano?',label:'Clasificador',note:'La IA no reemplaza las reglas. Propone dentro de límites; la persona conserva el punto de responsabilidad.',node:<><Title eyebrow="DECISIÓN POR DECISIÓN">Ubica cada paso donde cuesta menos equivocarse.</Title><StepClassifier/></>},
    {title:'n8n, LLM y Codex no hacen lo mismo',label:'Stack',note:'Codex produce y revisa artefactos del proyecto; n8n reacciona a eventos e integra sistemas; el LLM interpreta.',node:<><Title eyebrow="ARQUITECTURA MÍNIMA">Tres capas. Un solo flujo de valor.</Title><StackExplorer/></>},
    {title:'De tarea manual a flujo asistido',label:'Remotion',note:'Reproduce el clip. Observa cómo el contexto sale de la memoria humana y entra al sistema.',node:<><Title eyebrow="MOTION · CAUSALIDAD">El valor no es el modelo. Es el cambio de estado.</Title><MotionPlayer scene="flow"/></>},
    {title:'El humano no es un parche',label:'Control humano',note:'Un gate humano tiene tres salidas y un tiempo límite. Sin eso, solo mueve el cuello de botella.',node:<><Title eyebrow="HUMAN IN THE LOOP">La aprobación debe poder aceptar, corregir o rechazar.</Title><div className="approval"><div><span>PROPUESTA IA</span><b>Prioridad alta · owner compras</b></div><i>→</i><div className="human"><span>GATE HUMANO</span><b>Aceptar · corregir · rechazar</b></div><i>→</i><div><span>EVIDENCIA</span><b>Estado · responsable · timestamp</b></div></div></>},
    {title:'Caso 1 · Solicitud a acción',label:'Caso 1',note:'Ejemplo transversal: una solicitud llega, se estructura, se aprueba y se registra.',node:<><Title eyebrow="CASO 01">Una solicitud deja de vivir en la bandeja de entrada.</Title><NodeFlow items={[{k:'Formulario',v:'Necesidad, fecha, monto y área.'},{k:'Clasificar',v:'Categoría, prioridad y owner.'},{k:'Proponer',v:'Resumen, riesgo y siguiente acción.'},{k:'Aprobar',v:'El responsable valida alcance.'},{k:'Registrar',v:'Tarea + hoja + notificación.'}]} human={3}/></>},
    {title:'Prueba el contrato',label:'Simulador',note:'Cambia de caso y procesa. La demo es local y determinista; enseña el contrato de salida, no una API.',node:<><Title eyebrow="LABORATORIO">De texto libre a decisión revisable.</Title><Simulator/></>},
    {title:'Así se ve en n8n',label:'n8n',note:'Haz clic en nodos. El flujo JSON se entrega desactivado y sin credenciales.',node:<><Title eyebrow="WORKFLOW IMPORTABLE">El canvas muestra responsabilidad y estado.</Title><WorkflowMap/></>},
    {title:'Caso 2 · Reunión a ejecución',label:'Caso 2',note:'La transcripción no es el valor. El valor aparece cuando cada compromiso tiene owner, fecha y evidencia.',node:<><Title eyebrow="CASO 02">Una reunión termina cuando el compromiso entra al sistema.</Title><div className="meeting-lanes"><article><span>DICHO</span><b>“Carla envía la versión el jueves.”</b></article><article><span>ESTRUCTURADO</span><b>Owner · entregable · fecha · dependencia</b></article><article className="accent"><span>EJECUCIÓN</span><b>Tareas enlazadas + seguimiento Codex</b></article></div></>},
    {title:'Caso 3 · Documento a decisión',label:'Caso 3',note:'El sistema extrae obligaciones y riesgos; la interpretación legal o técnica queda con el owner competente.',node:<><Title eyebrow="CASO 03">Un documento útil termina en obligaciones visibles.</Title><div className="document-scan"><div className="paper"><span>CLÁUSULA 8</span><p>Entrega dentro de 10 días calendario. El incumplimiento activa penalidad.</p><i/></div><aside><dl><div><dt>Obligación</dt><dd>Entregar informe</dd></div><div><dt>Plazo</dt><dd>10 días</dd></div><div><dt>Riesgo</dt><dd>Penalidad</dd></div><div><dt>Control</dt><dd>Revisión legal</dd></div></dl></aside></div></>},
    {title:'El patrón permanece',label:'Remotion 2',note:'Reproduce el clip. Cambia el caso, pero se mantienen normalización, IA estructurada, gate y log.',node:<><Title eyebrow="MOTION · REUSO">Cambia la entrada. El contrato permanece.</Title><MotionPlayer scene="cases"/></>},
    {title:'Qué automatizar con Codex',label:'Codex',note:'Las tareas programadas de Codex sirven para revisiones periódicas de proyecto. Primero prueba el prompt manualmente y usa worktree si modifica Git.',node:<><Title eyebrow="AUTOMATIZACIÓN CODEX">Programa razonamiento recurrente; conserva la revisión.</Title><div className="automation-split"><article><span>DIARIO</span><h3>Auditar entradas y producir un brief</h3><p>Lee fuentes del proyecto, distingue hecho/WIP/riesgo y entrega un artefacto revisable.</p></article><article><span>SEMANAL</span><h3>Revisar fallas y oportunidades</h3><p>Analiza logs exportados por n8n, detecta patrones y propone cambios sin activarlos.</p></article><article><span>POR CHAT</span><h3>Seguir una operación larga</h3><p>Regresa al mismo contexto hasta terminar o pedir una decisión.</p></article></div></>},
    {title:'Qué automatizar con n8n',label:'n8n',note:'n8n es mejor para eventos y movimiento de datos entre sistemas. Mantén credenciales fuera del workflow exportado.',node:<><Title eyebrow="AUTOMATIZACIÓN N8N">Orquesta eventos; no escondas decisiones.</Title><div className="automation-split"><article><span>EVENTO</span><h3>Formulario, correo o archivo nuevo</h3><p>Activa el flujo cuando existe una señal observable.</p></article><article><span>INTEGRACIÓN</span><h3>OpenAI + Google Sheets + correo</h3><p>Interpreta, registra y notifica con estados explícitos.</p></article><article><span>CONTROL</span><h3>Aprobación, timeout y fallback</h3><p>Detiene la acción si falta información o autoridad.</p></article></div></>},
    {title:'Automatizar el caos multiplica el error',label:'Fallas',note:'Haz clic en cada falla. La corrección siempre agrega contrato, límite o evidencia.',node:<><Title eyebrow="LABORATORIO DE FALLAS">Corrige antes de conectar herramientas.</Title><FailureLab/></>},
    {title:'Diseña tu primer flujo',label:'Canvas',note:'Pide que cada participante construya una frase de contrato. No necesita entrar todavía a n8n.',node:<><Title eyebrow="PRÁCTICA">Completa una frase operable, no un prompt bonito.</Title><BuilderCanvas/></>},
    {title:'Tres decisiones antes de construir',label:'Evaluación',note:'La evidencia mínima es responder bien y mostrar un flujo con trigger, esquema, gate y log.',node:<><Title eyebrow="CHECK DE COMPRENSIÓN">Si puedes decidir esto, ya puedes empezar.</Title><FinalQuiz/></>},
    {title:'Del trabajo repetido al sistema',label:'Cierre',note:'Cierra con la evidencia: un flujo dibujado, un JSON importable y un contrato con tres criterios.',node:<><Title eyebrow="SALIDA DEL TALLER">No automatices más. Automatiza mejor.</Title><Downloads/><div className="rubric"><span><b>01</b>Trigger y salida definidos</span><span><b>02</b>IA solo donde aporta</span><span><b>03</b>Aprobación y evidencia visibles</span></div></>},
  ];
}

export function App() {
  const slides=useMemo(makeSlides,[]); const total=slides.length;
  const hashIndex=()=>{const m=location.hash.match(/\/(\d+)$/);return Math.max(0,Math.min(total-1,(m?Number(m[1]):1)-1));};
  const [current,setCurrent]=useState(hashIndex); const [overview,setOverview]=useState(false); const [presenter,setPresenter]=useState(false); const [seconds,setSeconds]=useState(0); const [dark,setDark]=useState(false);
  const currentRef=useRef(current); currentRef.current=current; const touch=useRef<{x:number;y:number}|null>(null);
  const go=useCallback((i:number)=>setCurrent(Math.max(0,Math.min(total-1,i))),[total]);
  useEffect(()=>{history.replaceState(null,'',`#/${current+1}`)},[current]);
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light'},[dark]);
  useEffect(()=>{if(!presenter)return;const id=window.setInterval(()=>setSeconds(s=>s+1),1000);return()=>clearInterval(id)},[presenter]);
  useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const t=e.target as HTMLElement;if(t.closest('input,textarea,select,[contenteditable="true"]'))return;if(e.key===' '&&t.closest('button,a'))return;switch(e.key){case'ArrowRight':case'PageDown':case' ':e.preventDefault();go(currentRef.current+1);break;case'ArrowLeft':case'PageUp':e.preventDefault();go(currentRef.current-1);break;case'Home':go(0);break;case'End':go(total-1);break;case'g':case'G':setOverview(v=>!v);break;case'n':case'N':setPresenter(v=>!v);break;case't':case'T':setDark(v=>!v);break;case'f':case'F':if(document.fullscreenElement)void document.exitFullscreen();else void document.documentElement.requestFullscreen();break;case'Escape':setOverview(false);setPresenter(false);break;}};addEventListener('keydown',key,true);return()=>removeEventListener('keydown',key,true)},[go,total]);
  const slide=slides[current]; const mm=String(Math.floor(seconds/60)).padStart(2,'0'); const ss=String(seconds%60).padStart(2,'0');
  return <div className="deck" data-tone={slide.tone}>
    <div className="tech-bg" aria-hidden="true"><i/><i/><i/><i/><i/><i/><svg viewBox="0 0 1200 700" preserveAspectRatio="none"><path d="M80 140H310V260H520V110H780V330H1080M180 590V460H420V560H690V430H940V590"/><path d="M1050 80V190H880M110 360H250V410H560"/></svg></div>
    <div className="progress" aria-hidden="true"><span style={{width:`${((current+1)/total)*100}%`}}/></div>
    <header className="topbar"><div className="brand"><AecodeLogo/><span>WORKSHOP · IA LOW-CODE</span></div><nav aria-label="Herramientas de presentación"><button onClick={()=>setPresenter(v=>!v)} aria-pressed={presenter} title="Notas (N)">N</button><button onClick={()=>setOverview(true)} title="Índice (G)">G</button><button onClick={()=>setDark(v=>!v)} title="Tema (T)">T</button><button onClick={()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()} title="Pantalla completa (F)">F</button></nav></header>
    <main className="stage" onTouchStart={e=>{const t=e.touches[0];touch.current={x:t.clientX,y:t.clientY}}} onTouchEnd={e=>{const p=touch.current;if(!p)return;const dx=e.changedTouches[0].clientX-p.x,dy=e.changedTouches[0].clientY-p.y;touch.current=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.3)go(current+(dx<0?1:-1));}}>
      <section key={current} className="slide" aria-label={`Diapositiva ${current+1} de ${total}: ${slide.title}`}><div className="slide-inner">{slide.node}</div></section>
    </main>
    <footer className="nav"><button onClick={()=>go(current-1)} disabled={current===0} aria-label="Anterior">←</button><button className="counter" onClick={()=>setOverview(true)}><b>{String(current+1).padStart(2,'0')}</b><span>/</span><i>{String(total).padStart(2,'0')}</i><em>{slide.label}</em></button><button onClick={()=>go(current+1)} disabled={current===total-1} aria-label="Siguiente">→</button></footer>
    {presenter&&<aside className="presenter"><header><span>{current+1}/{total} · {slide.title}</span><b>{mm}:{ss}</b><button onClick={()=>setSeconds(0)}>reiniciar</button><button onClick={()=>setPresenter(false)}>cerrar</button></header><p>{slide.note}</p></aside>}
    {overview&&<div className="overview" role="dialog" aria-modal="true" aria-label="Índice"><div><header><h2>25 decisiones · 45 minutos</h2><button onClick={()=>setOverview(false)}>Cerrar</button></header><ol>{slides.map((s,i)=><li key={s.title}><button className={i===current?'on':''} onClick={()=>{go(i);setOverview(false)}}><span>{String(i+1).padStart(2,'0')}</span><b>{s.title}</b><small>{s.label}</small></button></li>)}</ol></div></div>}
  </div>;
}
