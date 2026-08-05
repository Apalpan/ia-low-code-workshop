import '@fontsource-variable/inter';
import '@fontsource-variable/manrope';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';

const ink = '#101b3f';
const blue = '#087df1';
const violet = '#6d4aff';
const green = '#11a36a';
const muted = '#69738c';
const display = "'Manrope Variable', Manrope, 'Inter Variable', Inter, sans-serif";
const body = "'Inter Variable', Inter, sans-serif";

function Grid() {
  return <AbsoluteFill style={{position: 'fixed', overflow: 'hidden', backgroundColor: '#f7f8fb', backgroundImage: 'linear-gradient(rgba(16,27,63,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(16,27,63,.035) 1px,transparent 1px)', backgroundSize: '40px 40px'}} />;
}

const show = (frame: number, from: number) => frame >= from ? 1 : 0;

function Node({label, role, x, active, human}: {label: string; role: string; x: number; active: number; human?: boolean}) {
  return <div style={{position: 'absolute', left: x, top: 430, width: 260, padding: '25px 26px', borderRadius: 22, background: '#fff', border: `2px solid ${human ? violet : active > .65 ? blue : '#dfe4ee'}`, boxShadow: '0 24px 70px rgba(27,44,86,.12)', opacity: active}}>
    <div style={{font: '700 18px sans-serif', fontFamily: body, letterSpacing: 1.5, textTransform: 'uppercase', color: human ? violet : blue}}>{role}</div>
    <div style={{font: '650 34px sans-serif', fontFamily: display, color: ink, marginTop: 12}}>{label}</div>
  </div>;
}

export function ManualToAssistedFlow() {
  const frame = useCurrentFrame();
  const manualOut = frame < 75 ? 1 : 0;
  const progress = interpolate(frame, [120, 290], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const xs = [150, 520, 890, 1260];
  const labels = [['Llega', 'trigger'], ['Ordena', 'regla'], ['Interpreta', 'IA'], ['Aprueba', 'humano']];
  return <AbsoluteFill style={{position: 'fixed', overflow: 'hidden', fontFamily: 'Inter, sans-serif'}}><Grid />
    <div style={{position: 'absolute', left: 110, top: 80, font: '700 24px sans-serif', fontFamily: body, color: blue, letterSpacing: 2}}>DE TAREA MANUAL A FLUJO ASISTIDO</div>
    <div style={{position: 'absolute', left: 110, top: 132, font: '600 58px sans-serif', fontFamily: display, color: ink}}>El valor vive en el flujo.</div>
    <div style={{position: 'absolute', inset: '250px auto auto 650px', width: 620, padding: 34, borderRadius: 26, background: '#fff', border: '1px solid #dde3ed', boxShadow: '0 30px 90px rgba(27,44,86,.13)', opacity: manualOut}}>
      <div style={{font: '700 18px sans-serif', fontFamily: body, color: muted}}>TAREA MANUAL</div>
      <div style={{font: '600 42px sans-serif', fontFamily: display, color: ink, marginTop: 14}}>Leer → copiar → decidir → avisar</div>
      <div style={{display: 'flex', gap: 10, marginTop: 24}}>{['contexto disperso','retrabajo','espera'].map(x=><span key={x} style={{font: '600 17px sans-serif', fontFamily: body, color: '#9b4650', background: '#fff1f2', borderRadius: 999, padding: '10px 15px'}}>{x}</span>)}</div>
    </div>
    <div style={{position: 'absolute', top: 530, left: 365, right: 365, height: 3, background: '#dce2ec', opacity: show(frame, 75)}}><div style={{height: '100%', width: `${progress*100}%`, background: `linear-gradient(90deg,${blue},${violet})`}} /></div>
    {labels.map((n,i)=><Node key={n[0]} label={n[0]} role={n[1]} x={xs[i]} active={show(frame, 84+i*34)} human={i===3}/>) }
    <div style={{position: 'absolute', left: 110, right: 110, bottom: 84, display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: show(frame, 280)}}>
      <span style={{font: '600 28px sans-serif', fontFamily: display, color: ink}}>Contexto dentro del sistema · decisión visible · evidencia guardada</span>
      <span style={{font: '700 20px sans-serif', fontFamily: body, color: green, border: `1px solid ${green}55`, background: '#eaf8f2', padding: '14px 20px', borderRadius: 999}}>HUMANO EN CONTROL</span>
    </div>
  </AbsoluteFill>;
}

export function OnePatternThreeCases() {
  const frame = useCurrentFrame();
  const cases = [
    {k:'SOLICITUD', from:'Formulario', to:'Acción', color:blue},
    {k:'REUNIÓN', from:'Transcripción', to:'Compromisos', color:violet},
    {k:'DOCUMENTO', from:'Archivo', to:'Decisión', color:green},
  ];
  return <AbsoluteFill style={{position: 'fixed', overflow: 'hidden', fontFamily: 'Inter, sans-serif'}}><Grid />
    <div style={{position: 'absolute', left: 110, top: 80, font: '700 24px sans-serif', fontFamily: body, color: violet, letterSpacing: 2}}>UN PATRÓN · TRES CASOS</div>
    <div style={{position: 'absolute', left: 110, top: 132, font: '600 58px sans-serif', fontFamily: display, color: ink}}>Cambia la entrada. El contrato permanece.</div>
    <div style={{position: 'absolute', top: 290, left: 110, right: 110, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 28}}>
      {cases.map((c,i)=>{
        const a=show(frame, 25+i*45);
        return <div key={c.k} style={{padding: 30, borderRadius: 26, background: '#fff', border: `1px solid ${c.color}55`, boxShadow: '0 28px 80px rgba(27,44,86,.1)', opacity:a}}>
          <div style={{font:'750 18px sans-serif', fontFamily:body, letterSpacing:1.4, color:c.color}}>{c.k}</div>
          <div style={{font:'600 34px sans-serif', fontFamily:display, color:ink, marginTop:24}}>{c.from}</div>
          <div style={{height:3, background:'#e1e6ef', margin:'28px 0', position:'relative'}}><div style={{height:3, background:c.color, width:`${interpolate(frame,[100+i*28,190+i*28],[0,100],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}%`}}/></div>
          <div style={{font:'600 34px sans-serif', fontFamily:display, color:ink}}>{c.to}</div>
        </div>;
      })}
    </div>
    <div style={{position:'absolute',left:110,right:110,bottom:88,display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:14,opacity:show(frame,245)}}>
      {['Trigger','Normalizar','Interpretar','Aprobar','Registrar'].map((x,i)=><div key={x} style={{padding:'18px 12px',textAlign:'center',borderRadius:16,background:i===3?'#f1edff':'#fff',border:`1px solid ${i===3?violet:'#dce2ec'}`,font:'650 21px sans-serif',fontFamily:body,color:i===3?violet:ink}}>{x}</div>)}
    </div>
  </AbsoluteFill>;
}
