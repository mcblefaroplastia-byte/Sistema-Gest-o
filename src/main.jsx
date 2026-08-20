import React, {useMemo, useState} from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const EXAMS = ["Paquimetria","Mapeamento de Retina","Retinografia","Campimetria","Topografia","Microscopia","Biometria","OCT","Teste Ortóptico","Teste Schirmer","Teste de Ishihara","VFA Laser","Check-up Retina","Check-up Glaucoma","Ultrassom"];
const DOCTORS = ["Dra. Mariana","Dra. Andréia","Dra. Fernanda","Dra. Estela","Dr. Edmar","Dr. Daniel","Dr. Alexandre","Dr. Lucas","Dr. Cassiano","Dr. Flávio"];
const PROCEDURES = ["Catarata","Blefaroplastia Superior","Blefaroplastia Inferior","Blefaroplastia Superior + Inferior","Pterígio","Pterígio com cola","Laser CO2 Full Face","Laser CO2 Face + Pescoço + Colo","Cirurgia de Retina","Cirurgia de Glaucoma","Outra cirurgia"];
const USERS = ["Juliana","Elisangela","Luiza","ADM"];
const INSURANCES = ["Particular","Unimed","Iamspe","Oeste Saúde","Organização Presidente","Interplan","SulAmérica","Cassi","APAS PV","Hapvida","Outro"];

const monthNow = new Date().toISOString().slice(0,7);
const uid = () => Date.now() + Math.floor(Math.random()*10000);
const load = (k) => JSON.parse(localStorage.getItem(k) || '[]');
const save = (k,v) => localStorage.setItem(k, JSON.stringify(v));
const brDate = s => { if(!s) return ''; const [y,m,d]=s.split('-'); return `${d}/${m}/${y}`; };

function Bars({data}){
  const entries = Object.entries(data).sort((a,b)=>b[1]-a[1]);
  if(!entries.length) return <div className="empty">Sem dados para este período.</div>;
  const max = Math.max(...entries.map(([,v])=>v),1);
  return <>{entries.slice(0,15).map(([k,v])=><div className="bar-row" key={k}><div className="ellipsis">{k}</div><div className="bar-bg"><div className="bar" style={{width:`${v/max*100}%`}} /></div><b>{v}</b></div>)}</>;
}

function Modal({open,onClose,title,children,onSave,saveText}){
  if(!open) return null;
  return <div className="modal"><div className="card modal-card"><div className="section-title"><h2>{title}</h2><button className="btn btn-light" onClick={onClose}>Fechar</button></div>{children}<div className="form-actions"><button className="btn btn-light" onClick={onClose}>Cancelar</button><button className="btn btn-primary" onClick={onSave}>{saveText}</button></div></div></div>
}

function App(){
  const [page,setPage] = useState('exames');
  const [records,setRecords] = useState(()=>load('oftalmo_records_react'));
  const [surgeries,setSurgeries] = useState(()=>load('oftalmo_surgeries_react'));
  const [examModal,setExamModal] = useState(false);
  const [surgeryModal,setSurgeryModal] = useState(false);
  const [filterMonth,setFilterMonth] = useState(monthNow);
  const [filterDoctor,setFilterDoctor] = useState('');
  const [filterExam,setFilterExam] = useState('');
  const [sMonth,setSMonth] = useState(monthNow);
  const [sDoctor,setSDoctor] = useState('');
  const [sProcedure,setSProcedure] = useState('');
  const [dashMonth,setDashMonth] = useState(monthNow);
  const [dashDoctor,setDashDoctor] = useState('');
  const [dashUser,setDashUser] = useState('');
  const [dashStatus,setDashStatus] = useState('');

  const [examForm,setExamForm] = useState({date:new Date().toISOString().slice(0,10),patient:'',doctor:'',exam:'',status:'Agendado',launchedBy:'',obs:''});
  const [sForm,setSForm] = useState({date:new Date().toISOString().slice(0,10),patient:'',doctor:'',procedure:'',eye:'Não se aplica',insurance:'Particular',status:'Solicitação',arrival:'',time:'',payment:'Não informado',launchedBy:'',obs:''});

  const filteredExams = useMemo(()=>records.filter(r=>(!filterMonth||r.date.startsWith(filterMonth))&&(!filterDoctor||r.doctor===filterDoctor)&&(!filterExam||r.exam===filterExam)).sort((a,b)=>a.date.localeCompare(b.date)),[records,filterMonth,filterDoctor,filterExam]);
  const filteredSurgeries = useMemo(()=>surgeries.filter(r=>(!sMonth||r.date.startsWith(sMonth))&&(!sDoctor||r.doctor===sDoctor)&&(!sProcedure||r.procedure===sProcedure)).sort((a,b)=>a.date.localeCompare(b.date)),[surgeries,sMonth,sDoctor,sProcedure]);

  const dashboardExams = useMemo(()=>records.filter(r=>(!dashMonth||r.date.startsWith(dashMonth))&&(!dashDoctor||r.doctor===dashDoctor)&&(!dashUser||r.launchedBy===dashUser)&&(!dashStatus||r.status===dashStatus)),[records,dashMonth,dashDoctor,dashUser,dashStatus]);
  const dashboardSurgeries = useMemo(()=>surgeries.filter(r=>(!dashMonth||r.date.startsWith(dashMonth))&&(!dashDoctor||r.doctor===dashDoctor)&&(!dashUser||r.launchedBy===dashUser)&&(!dashStatus||r.status===dashStatus)),[surgeries,dashMonth,dashDoctor,dashUser,dashStatus]);

  const addExam = ()=>{
    if(!examForm.date||!examForm.patient.trim()||!examForm.doctor||!examForm.exam||!examForm.launchedBy) return alert('Preencha data, paciente, médico, exame e lançado por.');
    const next=[...records,{...examForm,id:uid(),patient:examForm.patient.trim()}]; setRecords(next); save('oftalmo_records_react',next); setExamModal(false); setExamForm({...examForm,patient:'',obs:'',launchedBy:''});
  };
  const addSurgery = ()=>{
    if(!sForm.date||!sForm.patient.trim()||!sForm.doctor||!sForm.procedure||!sForm.launchedBy) return alert('Preencha data, paciente, cirurgião, procedimento e lançado por.');
    const next=[...surgeries,{...sForm,id:uid(),patient:sForm.patient.trim()}]; setSurgeries(next); save('oftalmo_surgeries_react',next); setSurgeryModal(false); setSForm({...sForm,patient:'',obs:'',arrival:'',time:'',launchedBy:''});
  };
  const delExam=id=>{ if(confirm('Excluir este lançamento?')){ const n=records.filter(r=>r.id!==id); setRecords(n); save('oftalmo_records_react',n);} };
  const delSurgery=id=>{ if(confirm('Excluir esta cirurgia?')){ const n=surgeries.filter(r=>r.id!==id); setSurgeries(n); save('oftalmo_surgeries_react',n);} };

  const countBy=(arr,key)=>arr.reduce((o,x)=>(o[x[key]]=(o[x[key]]||0)+1,o),{});
  const userRows = USERS.map(u=>({name:u,exams:dashboardExams.filter(x=>x.launchedBy===u).length,surgeries:dashboardSurgeries.filter(x=>x.launchedBy===u).length}));

  const exportCSV=()=>{
    const rows=[['TIPO','Data','Paciente','Médico/Cirurgião','Exame/Procedimento','Status','Lançado por','Observação'],...records.map(r=>['Exame',r.date,r.patient,r.doctor,r.exam,r.status,r.launchedBy,r.obs||'']),...surgeries.map(r=>['Cirurgia',r.date,r.patient,r.doctor,r.procedure,r.status,r.launchedBy,r.obs||''])];
    const csv=rows.map(row=>row.map(v=>`"${String(v??'').replaceAll('"','""')}"`).join(';')).join('\n');
    const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='oftalmocastro_controle.csv'; a.click(); URL.revokeObjectURL(a.href);
  };

  return <div className="app">
    <aside className="sidebar"><div className="brand"><b>Oftalmocastro</b><span>Controle de exames e cirurgias</span></div><div className="nav">
      <button className={page==='exames'?'active':''} onClick={()=>setPage('exames')}>📋 Exames</button>
      <button className={page==='cirurgias'?'active':''} onClick={()=>setPage('cirurgias')}>🏥 Cirurgias</button>
      <button className={page==='resultados'?'active':''} onClick={()=>setPage('resultados')}>📊 Resultados</button>
    </div><div className="notice"><b>Dica</b><br/>Todos os lançamentos alimentam automaticamente o dashboard.</div></aside>

    <main className="main">
      {page==='exames' && <section><div className="topbar"><div><h1>Controle mensal de exames</h1><div className="subtitle">Organize médicos, pacientes e exames em um só lugar.</div></div><button className="btn btn-primary" onClick={()=>setExamModal(true)}>+ Novo exame</button></div>
        <div className="kpis"><Kpi label="Exames no mês" value={filteredExams.length}/><Kpi label="Agendados" value={filteredExams.filter(x=>x.status==='Agendado').length}/><Kpi label="Realizados" value={filteredExams.filter(x=>x.status==='Realizado').length}/><Kpi label="Cancelados" value={filteredExams.filter(x=>x.status==='Cancelado').length}/></div>
        <div className="card"><div className="filters"><input type="month" value={filterMonth} onChange={e=>setFilterMonth(e.target.value)}/><Select value={filterDoctor} setValue={setFilterDoctor} options={DOCTORS} first="Todos os médicos"/><Select value={filterExam} setValue={setFilterExam} options={EXAMS} first="Todos os exames"/><button className="btn btn-light" onClick={()=>{setFilterMonth(monthNow);setFilterDoctor('');setFilterExam('')}}>Limpar</button></div><div className="table-wrap"><table><thead><tr><th>Data</th><th>Paciente</th><th>Médico</th><th>Exame</th><th>Status</th><th>Lançado por</th><th></th></tr></thead><tbody>{filteredExams.length?filteredExams.map(r=><tr key={r.id}><td>{brDate(r.date)}</td><td><b>{r.patient}</b></td><td>{r.doctor}</td><td>{r.exam}</td><td><span className={`status ${r.status.toLowerCase()}`}>{r.status}</span></td><td>{r.launchedBy||'-'}</td><td><button className="btn btn-light" onClick={()=>delExam(r.id)}>Excluir</button></td></tr>):<tr><td colSpan="7" className="empty">Nenhum exame encontrado.</td></tr>}</tbody></table></div></div>
      </section>}

      {page==='cirurgias' && <section><div className="topbar"><div><h1>Controle de cirurgias</h1><div className="subtitle">Organize o fluxo cirúrgico, autorizações e programação.</div></div><button className="btn btn-primary" onClick={()=>setSurgeryModal(true)}>+ Nova cirurgia</button></div>
        <div className="kpis"><Kpi label="Cirurgias no período" value={filteredSurgeries.length}/><Kpi label="Agendadas" value={filteredSurgeries.filter(x=>x.status==='Agendada').length}/><Kpi label="Autorizadas" value={filteredSurgeries.filter(x=>x.status==='Autorizada').length}/><Kpi label="Realizadas" value={filteredSurgeries.filter(x=>x.status==='Realizada').length}/></div>
        <div className="card"><div className="filters"><input type="month" value={sMonth} onChange={e=>setSMonth(e.target.value)}/><Select value={sDoctor} setValue={setSDoctor} options={DOCTORS} first="Todos os cirurgiões"/><Select value={sProcedure} setValue={setSProcedure} options={PROCEDURES} first="Todos os procedimentos"/><button className="btn btn-light" onClick={()=>{setSMonth(monthNow);setSDoctor('');setSProcedure('')}}>Limpar</button></div><div className="table-wrap"><table><thead><tr><th>Data</th><th>Paciente</th><th>Cirurgião</th><th>Procedimento</th><th>Olho</th><th>Convênio</th><th>Status</th><th>Lançado por</th><th></th></tr></thead><tbody>{filteredSurgeries.length?filteredSurgeries.map(r=><tr key={r.id}><td>{brDate(r.date)}{r.time&&<><br/><small>{r.time}</small></>}</td><td><b>{r.patient}</b></td><td>{r.doctor}</td><td>{r.procedure}</td><td>{r.eye}</td><td>{r.insurance}</td><td><span className="status">{r.status}</span></td><td>{r.launchedBy||'-'}</td><td><button className="btn btn-light" onClick={()=>delSurgery(r.id)}>Excluir</button></td></tr>):<tr><td colSpan="9" className="empty">Nenhuma cirurgia encontrada.</td></tr>}</tbody></table></div></div>
        <div className="grid"><div className="card chart-card"><h2>Cirurgias por procedimento</h2><Bars data={countBy(filteredSurgeries,'procedure')}/></div><div className="card chart-card"><h2>Cirurgias por cirurgião</h2><Bars data={countBy(filteredSurgeries,'doctor')}/></div></div>
      </section>}

      {page==='resultados' && <section><div className="topbar"><div><h1>Resultados e indicadores</h1><div className="subtitle">Dashboard de gestão de exames, cirurgias e lançamentos.</div></div><button className="btn btn-light" onClick={exportCSV}>⬇ Exportar CSV</button></div>
        <div className="filters results-filters"><input type="month" value={dashMonth} onChange={e=>setDashMonth(e.target.value)}/><Select value={dashDoctor} setValue={setDashDoctor} options={DOCTORS} first="Todos os médicos"/><Select value={dashUser} setValue={setDashUser} options={USERS} first="Todos os colaboradores"/><Select value={dashStatus} setValue={setDashStatus} options={['Agendado','Realizado','Cancelado','Solicitação','Aguardando autorização','Autorizada','Agendada','Realizada','Cancelada']} first="Todos os status"/></div>
        <h3 className="group-title">Exames</h3><div className="kpis"><Kpi label="Total de exames" value={dashboardExams.length}/><Kpi label="Agendados" value={dashboardExams.filter(x=>x.status==='Agendado').length}/><Kpi label="Realizados" value={dashboardExams.filter(x=>x.status==='Realizado').length}/><Kpi label="Cancelados" value={dashboardExams.filter(x=>x.status==='Cancelado').length}/></div>
        <h3 className="group-title">Cirurgias</h3><div className="kpis"><Kpi label="Total de cirurgias" value={dashboardSurgeries.length}/><Kpi label="Agendadas" value={dashboardSurgeries.filter(x=>x.status==='Agendada').length}/><Kpi label="Autorizadas" value={dashboardSurgeries.filter(x=>x.status==='Autorizada').length}/><Kpi label="Realizadas" value={dashboardSurgeries.filter(x=>x.status==='Realizada').length}/></div>
        <div className="grid"><div className="card chart-card"><h2>Exames por tipo</h2><Bars data={countBy(dashboardExams,'exam')}/></div><div className="card chart-card"><h2>Exames por médico</h2><Bars data={countBy(dashboardExams,'doctor')}/></div></div>
        <div className="grid"><div className="card chart-card"><h2>Cirurgias por procedimento</h2><Bars data={countBy(dashboardSurgeries,'procedure')}/></div><div className="card chart-card"><h2>Cirurgias por cirurgião</h2><Bars data={countBy(dashboardSurgeries,'doctor')}/></div></div>
        <div className="card" style={{marginTop:18}}><div className="section-title"><h2>Lançamentos por colaborador</h2></div><div className="table-wrap"><table><thead><tr><th>Colaborador</th><th>Exames</th><th>Cirurgias</th><th>Total</th></tr></thead><tbody>{userRows.map(r=><tr key={r.name}><td><b>{r.name}</b></td><td>{r.exams}</td><td>{r.surgeries}</td><td><b>{r.exams+r.surgeries}</b></td></tr>)}</tbody></table></div></div>
      </section>}
    </main>

    <Modal open={examModal} onClose={()=>setExamModal(false)} title="Novo exame" onSave={addExam} saveText="Salvar exame"><div className="form-grid"><Field label="Data"><input type="date" value={examForm.date} onChange={e=>setExamForm({...examForm,date:e.target.value})}/></Field><Field label="Paciente"><input value={examForm.patient} onChange={e=>setExamForm({...examForm,patient:e.target.value})} placeholder="Nome do paciente"/></Field><Field label="Médico"><Select value={examForm.doctor} setValue={v=>setExamForm({...examForm,doctor:v})} options={DOCTORS} first="Selecione o médico"/></Field><Field label="Exame"><Select value={examForm.exam} setValue={v=>setExamForm({...examForm,exam:v})} options={EXAMS} first="Selecione o exame"/></Field><Field label="Status"><Select value={examForm.status} setValue={v=>setExamForm({...examForm,status:v})} options={['Agendado','Realizado','Cancelado']}/></Field><Field label="Lançado por"><Select value={examForm.launchedBy} setValue={v=>setExamForm({...examForm,launchedBy:v})} options={USERS} first="Selecione"/></Field><Field label="Observação" wide><input value={examForm.obs} onChange={e=>setExamForm({...examForm,obs:e.target.value})} placeholder="Opcional"/></Field></div></Modal>

    <Modal open={surgeryModal} onClose={()=>setSurgeryModal(false)} title="Nova cirurgia" onSave={addSurgery} saveText="Salvar cirurgia"><div className="form-grid"><Field label="Data da cirurgia"><input type="date" value={sForm.date} onChange={e=>setSForm({...sForm,date:e.target.value})}/></Field><Field label="Paciente"><input value={sForm.patient} onChange={e=>setSForm({...sForm,patient:e.target.value})}/></Field><Field label="Cirurgião"><Select value={sForm.doctor} setValue={v=>setSForm({...sForm,doctor:v})} options={DOCTORS} first="Selecione"/></Field><Field label="Procedimento"><Select value={sForm.procedure} setValue={v=>setSForm({...sForm,procedure:v})} options={PROCEDURES} first="Selecione"/></Field><Field label="Olho"><Select value={sForm.eye} setValue={v=>setSForm({...sForm,eye:v})} options={['Não se aplica','Direito (OD)','Esquerdo (OE)','Ambos']}/></Field><Field label="Convênio / Particular"><Select value={sForm.insurance} setValue={v=>setSForm({...sForm,insurance:v})} options={INSURANCES}/></Field><Field label="Status"><Select value={sForm.status} setValue={v=>setSForm({...sForm,status:v})} options={['Solicitação','Aguardando autorização','Autorizada','Agendada','Realizada','Cancelada']}/></Field><Field label="Horário de chegada"><input type="time" value={sForm.arrival} onChange={e=>setSForm({...sForm,arrival:e.target.value})}/></Field><Field label="Horário da cirurgia"><input type="time" value={sForm.time} onChange={e=>setSForm({...sForm,time:e.target.value})}/></Field><Field label="Pagamento / sinal"><Select value={sForm.payment} setValue={v=>setSForm({...sForm,payment:v})} options={['Não informado','Pendente','20% pago','Pago','Convênio']}/></Field><Field label="Lançado por"><Select value={sForm.launchedBy} setValue={v=>setSForm({...sForm,launchedBy:v})} options={USERS} first="Selecione"/></Field><Field label="Observações" wide><input value={sForm.obs} onChange={e=>setSForm({...sForm,obs:e.target.value})} placeholder="Preparo, lente, autorização..."/></Field></div></Modal>
  </div>
}

function Kpi({label,value}){return <div className="kpi"><small>{label}</small><strong>{value}</strong></div>}
function Select({value,setValue,options,first}){return <select value={value} onChange={e=>setValue(e.target.value)}>{first&&<option value="">{first}</option>}{options.map(o=><option key={o} value={o}>{o}</option>)}</select>}
function Field({label,children,wide}){return <div className={wide?'wide':''}><label>{label}</label>{children}</div>}

createRoot(document.getElementById('root')).render(<App/>);
