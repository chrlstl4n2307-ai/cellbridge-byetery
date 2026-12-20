const $=id=>document.getElementById(id);
const explorer='https://stellar.expert/explorer/testnet/';
const date=value=>new Date(value).toLocaleString('en-GB',{timeZone:'UTC',dateStyle:'medium',timeStyle:'short'})+' UTC';
const formatted=amount=>Number(amount).toFixed(2)+' USDC';
let receipt;

function element(tag,text,css) {
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  if(css)node.className=css;
  return node;
}
function explorerLink(type,id,label) {
  const link=element('a',label);
  link.href=explorer+type+'/'+id;
  link.target='_blank';
  link.rel='noopener';
  link.title=id;
  return link;
}
function mode(live) {
  $('live-view').hidden=!live;
  $('simulation-view').hidden=live;
  for(const [id,active] of [['show-live',live],['show-demo',!live]]) {
    $(id).classList.toggle('active',active);
    $(id).setAttribute('aria-pressed',String(active));
  }
}
$('show-live').addEventListener('click',()=>mode(true));
$('show-demo').addEventListener('click',()=>mode(false));

function renderReceipt(r) {
  $('live-lot').textContent=r.lot;
  $('live-status').textContent='Released · Verified';
  for(const [id,value] of [
    ['live-gross',r.gross],['live-payout',r.receiverAmount],['live-balance',r.escrowBalance],
    ['distribution-gross',r.gross],['distribution-protocol',r.protocolFee],
    ['distribution-platform',r.platformFee],['distribution-net',r.receiverAmount],
  ]) $(id).textContent=formatted(value);
  $('live-approval').textContent='Approval '+r.approvalCount+' / '+r.approvalTarget;
  $('live-contract').href=explorer+'contract/'+r.contractId;
  $('live-contract').textContent=r.contractId+' ↗';
  $('live-check').textContent='Receipt snapshot verified '+date(r.observedAt);
  $('evidence-lot').textContent=r.lot;
  $('evidence-record-date').textContent=r.evidence.date;
  $('evidence-description').textContent=r.evidence.description;
  $('evidence-hash').textContent=r.evidence.sha256;
  $('live-transactions').replaceChildren(...r.transactions.map(t=>{
    const item=element('li');
    const check=element('span','✓','cb-check');
    check.setAttribute('aria-label','Confirmed');
    const detail=element('div');
    detail.append(element('strong',t.step),element('small',t.role),element('small',date(t.at)+' · Ledger '+t.ledger));
    item.append(check,detail,explorerLink('tx',t.hash,'View receipt ↗'));
    return item;
  }));
  $('live-roles').replaceChildren(...r.roles.map(role=>{
    const row=element('div',null,'cb-role');
    const info=element('div');
    info.append(element('strong',role.name+' · '+role.wallet),element('small',role.permissions));
    row.append(info,explorerLink('account',role.address,role.address.slice(0,4)+'…'+role.address.slice(-4)+' ↗'));
    return row;
  }));
}

async function refreshStatus() {
  if(!receipt)return;
  $('refresh-live').disabled=true;
  try {
    const response=await fetch('/api/testnet/status');
    const live=await response.json();
    if(!response.ok)throw new Error(live.error);
    if(live.contractId!==receipt.contractId)throw new Error('Contract mismatch');
    $('live-balance').textContent=formatted(live.balance);
    $('live-approval').textContent='Approval '+live.milestone.approvalCount+' / '+live.milestone.approvalTarget;
    const matches=live.released&&live.balance==='0.0000000'&&!live.disputed&&
      live.milestone.status==='completed'&&live.milestone.approvalCount===1&&
      live.milestone.evidence==='sha256:'+receipt.evidence.sha256;
    $('live-status').textContent=matches?'Released · Live verified':'State changed · Review';
    $('live-check').textContent=(matches?'Live RPC verified':'Current state differs from receipt')+
      ' · Ledger '+live.ledger+' · '+date(live.observedAt);
  }catch(e) {
    $('live-status').textContent='Released · Receipt snapshot';
    $('live-balance').textContent=formatted(receipt.escrowBalance);
    $('live-approval').textContent='Approval '+receipt.approvalCount+' / '+receipt.approvalTarget;
    $('live-check').textContent='Live RPC unavailable. Receipt snapshot verified '+date(receipt.observedAt);
  }finally {
    $('refresh-live').disabled=false;
  }
}
$('refresh-live').addEventListener('click',refreshStatus);

try {
  const response=await fetch('/api/testnet/receipts');
  if(!response.ok)throw new Error('Receipt history unavailable');
  receipt=await response.json();
  renderReceipt(receipt);
  $('live-load').hidden=true;
  $('live-content').hidden=false;
  refreshStatus();
}catch(e) {
  $('live-load').textContent=e.message;
  $('live-status').textContent='Receipt unavailable';
}
