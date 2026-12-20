const stages=[
  {action:'deploy',role:'ADMIN',title:'Create escrow',desc:'Administrator · define actors and milestone',button:'Simulate creation'},
  {action:'fund',role:'COMPANY',title:'Lock payment',desc:'Company · 10 test USDC',button:'Simulate funding'},
  {action:'attest',role:'PLANT',title:'Submit evidence',desc:'Plant · recycling attestation',button:'Simulate evidence submission'},
  {action:'release',role:'COMPANY',title:'Approve & release',desc:'Company · single release',button:'Simulate approval & release'}
];
const states={DRAFT:'Draft',DEPLOYED:'Created (simulated)',FUNDED:'Funded (simulated)',EVIDENCE_SUBMITTED:'Evidence submitted',RELEASED:'Released (simulated)'};
let state=null,busy=false;
const $=id=>document.getElementById(id);
function message(text){$('msg').textContent=text;}
async function post(path,body){
  const response=await fetch('/api/demo/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const data=await response.json();
  if(!response.ok) throw new Error(data.error||'Request failed');
  return data;
}
function render(){
  const index=state.history.length, step=stages[index];
  $('batch').textContent=state.battery;
  $('status').textContent=states[state.status];
  $('milestone').textContent=state.status==='RELEASED'?'1 / 1':'0 / 1';
  $('status-info').textContent=index===4?'Completed demo only.':step.desc;
  $('steps').replaceChildren(...stages.map((s,i)=>{
    const li=document.createElement('li');li.className=i<index?'done':i===index?'active':'';
    const number=document.createElement('span');number.className='cb-step-no';number.textContent=i<index?'✓':String(i+1);
    const text=document.createElement('div');text.textContent=s.title;
    const sub=document.createElement('small');sub.textContent=s.desc;text.append(sub);li.append(number,text);return li;
  }));
  $('reference-field').hidden=index!==2;
  $('action').textContent=step?.button||'Demo complete';$('action').disabled=busy||!step;
  $('role').disabled=!step;
  if(step)$('role').value=step.role;
  if(state.evidence){
    const hash=document.createElement('code');hash.textContent=state.evidence.sha256;
    const manifest=state.evidence.manifest;
    const p=document.createElement('p');p.textContent='Lot '+manifest.battery+' · '+(manifest.date||'Date unavailable');
    const description=document.createElement('p');description.textContent=manifest.description||manifest.reference;
    $('evidence-output').replaceChildren(hash,p,description);
  }else $('evidence-output').textContent='No evidence has been submitted.';
  const history=state.history.map(h=>{
    const div=document.createElement('div');div.className='cb-history-row';
    const left=document.createElement('strong');left.textContent=h.action.toUpperCase()+' · '+h.role;
    const time=document.createElement('span');time.textContent='SIMULATED · '+h.at;div.append(left,time);return div;
  }).reverse();
  $('history').replaceChildren(...(history.length?history:[Object.assign(document.createElement('p'),{textContent:'No simulated operations yet.'})]));
}
async function reset(){
  busy=true;$('action').disabled=true;$('reset').disabled=true;
  try{state=await post('new',{battery:$('lot').value.trim()});$('reference').value='';$('evidence-date').value=new Date().toISOString().slice(0,10);message('');}
  catch(e){message(e.message);}
  finally{busy=false;$('reset').disabled=false;if(state)render();}
}
async function refreshQuote(){
  const button=$('refresh-quote'), target=$('oracle-output');
  button.disabled=true;
  try{
    const response=await fetch('/api/oracle/quote');
    const quote=await response.json();
    if(!response.ok) throw new Error(quote.error);
    const value=document.createElement('strong');
    value.textContent='1 USDC ≈ $'+Number(quote.price).toFixed(4)+' USD';
    const service=document.createElement('p');
    service.textContent='10 USDC service ≈ $'+Number(quote.nominalServiceUsd).toFixed(2)+' USD';
    const source=document.createElement('small');
    source.textContent=quote.source+' · '+(quote.stale?'Stale quote · ':'Updated ')+new Date(quote.updatedAt).toLocaleString('en-US',{timeZone:'UTC'})+' UTC';
    target.replaceChildren(value,service,source);
  }catch(e){target.textContent=e.message||'Reflector quote unavailable.';}
  finally{button.disabled=false;}
}
$('refresh-quote').addEventListener('click',refreshQuote);
$('reset').addEventListener('click',reset);
$('action-form').addEventListener('submit',async e=>{
  e.preventDefault();if(!state||busy)return;
  const step=stages[state.history.length];if(!step)return;
  busy=true;$('action').disabled=true;$('reset').disabled=true;
  try{state=await post('step',{id:state.id,revision:state.history.length,action:step.action,role:$('role').value,date:$('evidence-date').value,description:$('reference').value});message('Simulated action completed. No transaction sent.');}
  catch(e){message(e.message);}
  finally{busy=false;$('reset').disabled=false;render();}
});
$('show-demo').addEventListener('click',()=>{if(!state&&!busy)reset();});
refreshQuote();
