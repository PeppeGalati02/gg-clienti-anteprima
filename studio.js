'use strict';
const q=id=>document.getElementById(id);
let owner=false, key='consegne', unlocked=false;
const records=new Map();
const contenu={
 consegne:['CONSEGNA / NAS','Cartella consegna finale','Qui trovi i file che il titolare ha condiviso con il tuo profilo.','4 file di esempio','Anteprima cartella'],
 revisioni:['REVISIONE / MONTAGGIO','Montaggio v02','Rivedi l’ultima versione e lascia indicazioni sul punto esatto del video.','Originale non autorizzato','Mostra anteprima'],
 preventivi:['DOCUMENTI / PREVENTIVI','Preventivo video evento','Apri il preventivo, controlla il riepilogo e firma qui quando sei pronto.','In attesa di firma','Visualizza e firma'],
 fatture:['DOCUMENTI / FATTURE','Copia di cortesia n. 001','Qui ritrovi la copia di cortesia con la grafica GG Produzioni.','Documento di esempio','Visualizza copia di cortesia']
};
function el(tag,txt,cls){let e=document.createElement(tag);e.textContent=txt;if(cls)e.className=cls;return e}
function render(){
 const name=q('cliente').value,c=contenu[key],card=q('dettaglio');
 q('profile').textContent=(owner?'Titolare · ':'')+name;
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===key)));
 card.replaceChildren(el('small',c[0]),el('h3',c[1]),el('p',c[2]));
 const tag=el('span',key==='revisioni'&&unlocked?'Download autorizzato · simulazione':c[3]);
 tag.className='tag';card.append(tag,el('br'));
 const act=el('button',c[4]);act.onclick=()=>{note.textContent='Questa è una simulazione: non è collegata a contenuti o documenti veri.'};card.append(act);
 if(owner&&key==='revisioni'){let t=el('button',unlocked?'Revoca download':'Autorizza download');t.className='ghost';t.onclick=()=>{unlocked=!unlocked;render()};card.append(t)}
 let note=el('p','');note.className='muted';note.setAttribute('role','status');card.append(note);
 renderRecords(card,name);renderOwner(name);
}
function show(isOwner){owner=isOwner;unlocked=false;key='consegne';if(isOwner&&!q('cliente').value)q('cliente').selectedIndex=0;q('selettore').hidden=!owner;q('gestione').hidden=!owner;q('entra').hidden=true;q('area').hidden=false;render();q('chiudi').focus()}
q('apri').onclick=()=>show(false);q('gestisci').onclick=()=>show(true);q('chiudi').onclick=()=>{q('area').hidden=true;q('entra').hidden=false;q('apri').focus()};q('cliente').onchange=()=>{unlocked=false;render()};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{key=b.dataset.tab;render()});

const fixtures = {
 StudioAurora: ['Progetto Aurora / Consegna finale','Progetto Aurora / Materiale social'],
 AtelierArco: ['Progetto Arco / Consegna finale','Progetto Arco / Bozze social']
};
const settings={
 consegne:{title:'Condividi una cartella NAS',intro:'Scegli una cartella di esempio per il cliente selezionato. Il cliente vedrà solo quella che condividi.',cta:'Condividi cartella (demo)'},
 revisioni:{title:'Invia un video in revisione',intro:'Scegli un video dal progetto oppure incolla il link di anteprima. Il download dell’originale parte bloccato.',cta:'Aggiungi alla revisione (demo)'},
 fatture:{title:'Genera una copia di cortesia',intro:'Prova la grafica GG Produzioni con un XML fittizio. L’XML viene letto qui nel browser: non viene inviato né salvato su GitHub o Drive.',cta:'Genera dall’XML (demo)'}
};
const sample = '<?xml version="1.0"?><FatturaElettronica><FatturaElettronicaHeader><CessionarioCommittente><DatiAnagrafici><Anagrafica><Denominazione>Studio di esempio</Denominazione></Anagrafica></DatiAnagrafici></CessionarioCommittente></FatturaElettronicaHeader><FatturaElettronicaBody><DatiGenerali><DatiGeneraliDocumento><Divisa>EUR</Divisa><Data>2026-12-15</Data><Numero>DEMO-01</Numero><ImportoTotaleDocumento>1220.00</ImportoTotaleDocumento></DatiGeneraliDocumento></DatiGenerali><DatiBeniServizi><DettaglioLinee><Descrizione>Produzione e montaggio video</Descrizione><PrezzoTotale>1000.00</PrezzoTotale></DettaglioLinee></DatiBeniServizi></FatturaElettronicaBody></FatturaElettronica>';
function stored(name){if(!records.has(name))records.set(name,[]);return records.get(name)}
function field(form,label,control){let l=el('label',label);l.append(control);form.append(l);return control}
function input(type,place,required=false){let i=el('input','');i.type=type;if(place)i.placeholder=place;i.required=required;i.autocomplete='off';i.maxLength=1024;return i}
function select(items){let s=el('select','');for(let [value,label] of items){let o=el('option',label);o.value=value;s.append(o)}return s}
function button(txt,fn,cls){let b=el('button',txt);b.type='button';b.onclick=fn;if(cls)b.className=cls;return b}
function validLink(value){
 try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||!u.hostname.includes('.'))return null;
 return u;}catch{return null;}
}
function invoiceData(raw){
 if(raw.length>1500000||/<!DOCTYPE|<!ENTITY/i.test(raw))throw Error('XML non supportato.');
 const xml=new DOMParser().parseFromString(raw,'application/xml');
 if(xml.querySelector('parsererror')||xml.documentElement.localName!=='FatturaElettronica')throw Error('Scegli un XML FatturaPA non firmato.');
 const one=(root,k)=>Array.from(root?.getElementsByTagNameNS('*',k)||[])[0];
 const t=(root,k)=>one(root,k)?.textContent.trim().slice(0,200)||'';
 const bodies=Array.from(xml.getElementsByTagNameNS('*','FatturaElettronicaBody'));
 if(bodies.length!==1)throw Error('Per questa anteprima è supportata una sola fattura per file.');
 const body=bodies[0],gen=one(body,'DatiGeneraliDocumento');
 if(!gen||!t(gen,'Numero')||!/^\d{4}-\d{2}-\d{2}$/.test(t(gen,'Data')))throw Error('Mancano numero o data della fattura.');
 const client=one(xml,'CessionarioCommittente');
 let currency=t(gen,'Divisa')||'EUR';
 if(!/^[A-Z]{3}$/.test(currency))throw Error('Divisa non valida.');
 const fmt=v=>/^-?\d{1,15}(?:[.]\d{1,8})?$/.test(v)?Intl.NumberFormat('it-IT',{style:'currency',currency}).format(Number(v)):'Importo non indicato';
 const lines=Array.from(body.getElementsByTagNameNS('*','DettaglioLinee'));
 if(lines.length>100)throw Error('Il file supera il limite della demo.');
 return {no:t(gen,'Numero'),date:t(gen,'Data'),who:t(client,'Denominazione')||[t(client,'Nome'),t(client,'Cognome')].filter(Boolean).join(' '),total:fmt(t(gen,'ImportoTotaleDocumento')),lines:lines.map(row=>[t(row,'Descrizione'),fmt(t(row,'PrezzoTotale'))])};
}
function makeInvoice(data){
 const paper=el('section','', 'invoice');
 paper.append(el('div','GG PRODUZIONI','invoice-label'),el('h4','Copia di cortesia · SIMULAZIONE'),el('p',data.no+' · '+data.date),el('p','Intestata a: '+(data.who||'non indicato')));
 const table=el('table',''),head=el('tr','');
 head.append(el('th','Descrizione'),el('th','Importo'));table.append(head);
 for(const row of data.lines){const tr=el('tr','');tr.append(el('td',row[0]),el('td',row[1]));table.append(tr)}
 paper.append(table,el('strong','Totale documento: '+data.total),el('p','Anteprima non fiscale. Non emessa tramite SdI.','muted'));
 paper.append(button('Stampa / salva in PDF',()=>{paper.classList.add('printing');try{window.print()}finally{paper.classList.remove('printing')}},'ghost'));
 return paper;
}
function renderRecords(parent,name){
 const entries=stored(name).filter(x=>x.kind===key&&(owner||x.visible));if(!entries.length)return;
 const list=el('div','','demo-records');list.append(el('small',owner?'AGGIUNTE DI QUESTA SESSIONE':'CONDIVISO CON TE · ESEMPIO'));
 for(const x of entries){const d=el('div','','record');d.append(el('h4',x.title));
 if(x.source)d.append(el('p',x.source,'muted'));
 if(x.origin&&owner)d.append(el('p','Link configurato: '+x.origin+' (non aperto)','muted'));
 if(x.invoice)d.append(makeInvoice(x.invoice));
 if(x.quote){renderQuoteRecord(d,x);list.append(d);continue;}
 if(x.kind==='revisioni'){d.append(el('p',x.unlocked?'Download autorizzato (demo)':'Originale non autorizzato','muted'));
 if(owner)d.append(button(x.unlocked?'Blocca download':'Autorizza download',()=>{x.unlocked=!x.unlocked;render()},'ghost'));}
 if(owner){d.append(button(x.visible?'Nascondi al cliente':'Mostra al cliente',()=>{x.visible=!x.visible;render()},'ghost'));
 d.append(button('Rimuovi dalla demo',()=>{const a=stored(name),i=a.indexOf(x);if(i>=0)a.splice(i,1);render()},'ghost'));}
 list.append(d);}
 parent.append(list);
}
function renderOwner(name){
 const panel=q('gestione');panel.hidden=!owner;panel.replaceChildren();if(!owner)return;
 if(key==='preventivi'){buildQuote(panel,name);return;}
 const spec=settings[key],form=el('form',''),info=el('p','','muted');info.setAttribute('role','status');
 panel.append(el('small','GESTIONE TITOLARE · '+name.toUpperCase()),el('h3',spec.title),el('p',spec.intro,'muted'),form);
 let title,source,mode,link,file;
 const sampleFolders=fixtures[name.replace(' ','')]||fixtures.StudioAurora;
 if(key==='consegne')source=field(form,'Cartella NAS',select(sampleFolders.map(x=>[x,x])));
 if(key==='revisioni'){
  title=field(form,'Titolo della revisione',input('text','Es. Montaggio v03',true));title.maxLength=100;
  mode=field(form,'Origine del video',select([['sample','Scegli un video del progetto'],['link','Incolla un link di anteprima']]));
  source=field(form,'Video disponibile',select([['Montaggio v02.mp4','Montaggio v02.mp4'],['Teaser verticale.mp4','Teaser verticale.mp4']]));
  link=field(form,'Link video HTTPS',input('url','https://esempio.it/anteprima'));
  const toggle=()=>{let use=mode.value==='link';source.parentElement.hidden=use;link.parentElement.hidden=!use;link.required=use;};mode.onchange=toggle;toggle();
 }
 if(key==='fatture'){
  file=input('file','');file.accept='.xml,application/xml,text/xml';field(form,'XML FatturaPA di prova',file);
  form.append(button('Usa XML di esempio',()=>addInvoice(sample),'ghost'));
 }
 const cta=el('button',spec.cta);cta.type='submit';form.append(cta,info);
 function addInvoice(raw){
  try{const inv=invoiceData(raw);stored(name).push({kind:key,title:'Cortesia '+inv.no,invoice:inv,visible:false});render();q('gestione').querySelector('[role=status]').textContent='Copia generata. Puoi stamparla o simulare la pubblicazione per questo cliente.';}catch(err){info.textContent=err.message;}
 }
 form.onsubmit=async ev=>{
  ev.preventDefault();const current=key;
  if(current==='fatture'){
   const x=file.files?.[0];if(!x||!x.name.toLowerCase().endsWith('.xml')||x.size>1500000){info.textContent='Scegli un XML fittizio fino a 1,5 MB oppure usa l’esempio.';return;}
   try{const raw=await x.text();if(owner&&key===current&&q('cliente').value===name)addInvoice(raw);}catch{info.textContent='Impossibile leggere il file.';}return;
  }
  const usesLink=current==='revisioni'&&mode.value==='link';
  const u=usesLink?validLink(link.value.trim()):null;
  if(usesLink&&!u){info.textContent='Incolla un link HTTPS valido.';return;}
  const label=current==='consegne'?source.value:(title.value.trim());
  if(!label){info.textContent='Inserisci un titolo.';return;}
  stored(name).push({kind:current,title:label,source:current==='revisioni'&&!usesLink?source.value:null,origin:u?.origin,ref:u?.href,visible:true,unlocked:false});
  render();q('gestione').querySelector('[role=status]').textContent='Aggiunto a '+name+' in questa sessione di prova. Nessun invio reale.';
 };
}

let quoteSequence=1;
const eur=c=>Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'}).format(c/100);
function decimal(value){const v=value.trim().replace(',','.');if(!/^\d{1,7}(?:\.\d{1,2})?$/.test(v))return null;const [a,b='']=v.split('.');return Number(a)*100+Number(b.padEnd(2,'0'));}
function buildQuote(panel,name){
 const form=el('form',''),grid=el('div','','quote-fields'),lines=el('div',''),tot=el('p','','quote-total'),note=el('p','','muted');
 note.setAttribute('role','status');tot.setAttribute('aria-live','polite');
 panel.append(el('small','GESTIONE TITOLARE · '+name.toUpperCase()),el('h3','Crea preventivo e contratto'),el('p','Intestazione, voci di spesa, importo e condizioni. Come nel tuo modello GG Produzioni.','muted'),form);
 form.append(grid);
 function tf(label,value='',max=100,required=false){const i=field(grid,label,input('text','',required));i.value=value;i.maxLength=max;return i;}
 const no=tf('Numero preventivo','DEMO-'+String(quoteSequence).padStart(3,'0'),30,true);
 const date=field(grid,'Data',input('date','',true));date.value=new Date().toISOString().slice(0,10);
 const who=tf('Intestazione cliente',name,120,true),address=tf('Indirizzo','',150),fiscal=tf('P. IVA / Codice fiscale','',30),job=tf('Oggetto','Produzione video evento',120,true),validity=tf('Validità offerta','30 giorni',60,true);
 const type=field(grid,'Tipo di prestazione',select([['singola','Prestazione singola'],['ricorrente','Prestazione ricorrente']]));
 const when=tf('Data o durata delle riprese','Una giornata',90),delivery=tf('Modalità e tempi di consegna','Video finale in formato digitale',160),discount=tf('Sconto (€)','0',12,true),tax=tf('IVA (%)','0',6,true);
 function area(label,value){const a=el('textarea','');a.value=value;a.maxLength=1600;field(grid,label,a).parentElement.className='full';return a;}
 const terms=area('Modalità di pagamento e scadenze','50% di acconto alla conferma; saldo alla consegna.');
 const extras=area('Revisioni, extra e altre condizioni','Revisioni e prestazioni extra da concordare prima dell’esecuzione.');
 form.append(el('h4','Voci di spesa'),lines);
 const list=[];
 function addRow(label='',qty='1',amount=''){
  if(list.length>=12){note.textContent='Puoi inserire fino a 12 voci nella demo.';return;}
  const row=el('div','','quote-line'),desc=field(row,'Voce e dettaglio',input('text','Es. Montaggio e consegna',true)),q=field(row,'Quantità',input('text','1',true)),p=field(row,'Unitario €',input('text','0,00',true));
  desc.maxLength=160;desc.value=label;q.value=qty;q.inputMode='decimal';q.maxLength=10;p.value=amount;p.inputMode='decimal';p.maxLength=12;
  const entry={row,desc,q,p};list.push(entry);
  const remove=button('−',()=>{if(list.length>1){list.splice(list.indexOf(entry),1);row.remove();calculate();}},'ghost');remove.setAttribute('aria-label','Rimuovi voce');
  row.append(remove);lines.append(row);
 }
 addRow('Riprese e montaggio','1','450');
 function calculate(){
  const rows=list.map(x=>({desc:x.desc.value.trim(),qty:decimal(x.q.value),unit:decimal(x.p.value)}));
  const dis=decimal(discount.value),rate=decimal(tax.value);
  if(rows.some(x=>x.qty===null||x.qty<=0||x.qty>10000000||x.unit===null)||dis===null||rate===null||rate>10000){tot.textContent='Controlla quantità, prezzi, sconto e IVA.';return null;}
  for(const x of rows)x.amount=Math.round(x.qty*x.unit/100);
  const gross=rows.reduce((s,x)=>s+x.amount,0);if(dis>gross){tot.textContent='Lo sconto supera il totale delle voci.';return null;}
  const net=gross-dis,vat=Math.round(net*rate/10000),total=net+vat;
  tot.textContent='Totale preventivo: '+eur(total);return {rows,dis,rate,gross,net,vat,total};
 }
 form.addEventListener('input',calculate);form.append(button('+ Aggiungi voce',()=>{addRow();calculate();},'ghost'),tot,el('p','Importi e IVA sono modificabili. Usa solo dati inventati nella demo.','muted'));
 const submit=el('button','Genera anteprima');submit.type='submit';form.append(submit,note);calculate();
 form.onsubmit=e=>{
  e.preventDefault();const math=calculate();if(!math||math.rows.some(x=>!x.desc)||!who.value.trim()||!job.value.trim()){note.textContent='Completa i dati del cliente e le voci prima di continuare.';return;}
  const values={no,date,who,address,fiscal,job,validity,type,when,delivery,terms,extras};
  const quote={...math,...Object.fromEntries(Object.entries(values).map(([k,v])=>[k,v.value.trim()]))};
  stored(name).push({kind:'preventivi',title:quote.job,quote,visible:false,signed:null,expanded:true});quoteSequence++;render();
  const inserted=q('dettaglio').querySelector('.quote-doc');if(inserted){inserted.tabIndex=-1;inserted.focus();}
 };
}
function signedQuotePaper(x){
 const r=x.quote, box=el('section','','invoice quote-doc');
 box.append(el('p','GG PRODUZIONI','invoice-label'),el('h4','Preventivo e contratto di prestazione d’opera'),el('p','N. '+r.no+' · '+r.date),el('p','Cliente: '+r.who));
 if(r.address)box.append(el('p',r.address));if(r.fiscal)box.append(el('p','P. IVA / C. F.: '+r.fiscal));
 box.append(el('h4',r.job),el('p','Prestazione '+r.type+(r.when?' · '+r.when:'')),el('p','Validità: '+r.validity));
 const table=el('table',''),head=el('tr','');
 for(const v of ['Voce di spesa','Qtà','Unitario','Importo'])head.append(el('th',v));
 table.append(head);for(const row of r.rows){const tr=el('tr','');for(const v of [row.desc,String(row.qty/100).replace('.',','),eur(row.unit),eur(row.amount)])tr.append(el('td',v));table.append(tr);}box.append(table);
 box.append(el('p','Totale parziale: '+eur(r.gross)),el('p','Sconto: '+eur(r.dis)),el('p','Imponibile netto: '+eur(r.net)),el('p','IVA ('+String(r.rate/100).replace('.',',')+'%): '+eur(r.vat)),el('strong','Totale: '+eur(r.total),'quote-total'));
 for(const [label,value] of [['Modalità di pagamento e scadenze',r.terms],['Consegna',r.delivery],['Revisioni, extra e altre condizioni',r.extras]])if(value)box.append(el('h4',label),el('p',value,'clause'));
 if(x.signed)box.append(el('h4','Accettazione del cliente · simulazione'),el('p',x.signed.name),el('p',new Date(x.signed.at).toLocaleString('it-IT',{dateStyle:'short',timeStyle:'short'})));
 box.append(el('p','DOCUMENTO DI PROVA. Nessuna firma reale o archiviazione su Drive.','muted'));
 box.append(button(x.signed?'Scarica PDF firmato (demo)':'Scarica PDF di anteprima',()=>downloadQuote(x),'ghost'));return box;
}
function renderQuoteRecord(d,x){
 d.append(el('p',x.signed?'Firmato (demo) · pronto da scaricare':(x.visible?'In attesa di firma (demo)':'Bozza · non visibile al cliente'),'muted'));
 if(owner&&!x.signed)d.append(button(x.visible?'Ritira dal cliente':'Rendi disponibile per la firma',()=>{x.visible=!x.visible;x.expanded=true;render()},'ghost'));
 d.append(button(x.expanded?'Chiudi documento':'Apri documento',()=>{x.expanded=!x.expanded;render()},'ghost'));
 if(x.expanded){
  d.append(signedQuotePaper(x));
  if(!owner&&!x.signed&&x.visible){
   const f=el('form','','quote-sign'),name=field(f,'Nome e cognome (di prova)',input('text','Es. Mario Rossi',true));name.maxLength=120;
   const check=input('checkbox','',true);field(f,'Ho letto e accetto il preventivo e le condizioni mostrate.',check);
   const b=el('button','Firma per prova');b.type='submit';f.append(b);d.append(f);
   f.onsubmit=e=>{e.preventDefault();const value=name.value.trim();if(!value||!check.checked)return;x.signed={name:value,at:new Date().toISOString()};x.expanded=true;render();};
  }
 }
 if(x.signed&&owner)d.append(el('p','Copia firmata visibile al cliente. Archivio Drive previsto nella versione connessa.','muted'));
}
function pdfLiteral(text){
 let out='';for(const ch of text.replace(/\s+/g,' ')){let cp=ch.charCodeAt(0);if(ch==='€')cp=128;if(ch==='’')cp=146;if(ch==='–')cp=150;
 if(cp<32||cp>255)cp=63;if(cp>126)out+='\\'+cp.toString(8).padStart(3,'0');else if(cp===40||cp===41||cp===92)out+='\\'+ch;else out+=ch;}return '('+out+')';
}
function downloadQuote(x){
 const r=x.quote, rows=[];
 function push(value,style='line'){for(const text of String(value).match(/.{1,76}(?:\s|$)|.{1,76}/g)||[])rows.push({text,style});}
 push('PREVENTIVO E CONTRATTO DI PRESTAZIONE D’OPERA','head');push('N. '+r.no+'   /   '+r.date);push('Intestazione: '+r.who);if(r.address)push(r.address);if(r.fiscal)push('P. IVA / C.F.: '+r.fiscal);
 push('Oggetto: '+r.job,'head');push('Prestazione '+r.type+' · '+r.when);push('Validità: '+r.validity);push('VOCI DI SPESA','head');
 for(const line of r.rows)push(line.desc+'   |   '+String(line.qty/100).replace('.',',')+' × '+eur(line.unit)+'   |   '+eur(line.amount));
 push('Parziale '+eur(r.gross)+'   ·   Sconto '+eur(r.dis)+'   ·   Imponibile '+eur(r.net));push('IVA '+eur(r.vat));push('TOTALE: '+eur(r.total),'head');
 for(const [title,desc] of [['Modalità di pagamento e scadenze',r.terms],['Consegna',r.delivery],['Revisioni, extra e altre condizioni',r.extras]])if(desc){push(title,'head');push(desc);}
 if(x.signed){push('ACCETTAZIONE DEL CLIENTE (SIMULAZIONE)','head');push(x.signed.name+' / '+new Date(x.signed.at).toLocaleString('it-IT'));}
 const chunks=[];for(let i=0;i<rows.length;i+=34)chunks.push(rows.slice(i,i+34));
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
 const kids=[];
 for(const [i,chunk] of chunks.entries()){
  const page=objects.length+1,k=page+1;kids.push(page+' 0 R');
  let stream='1 0.975 0.95 rg 0 0 595 842 re f\n0.16 0.11 0.08 rg 0 741 595 101 re f\n0.99 0.66 0.45 rg 46 757 90 2 re f\n';
  const txt=(label,y,bold,size=11,color='0.17 0.11 0.08')=>color+' rg BT /F'+(bold?'2':'1')+' '+size+' Tf 46 '+y+' Td '+pdfLiteral(label)+' Tj ET\n';
  stream+=txt('GG PRODUZIONI',789,true,24,'1 0.81 0.65');
  let y=708;for(const row of chunk){stream+=txt(row.text,y,row.style==='head',row.style==='head'?11.5:10);y-=17;}
  stream+=txt('ANTEPRIMA / FIRMA DI PROVA / '+(i+1)+' DI '+chunks.length,46,true,8);
  objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+k+' 0 R >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream');
 }
 objects[1]='<< /Type /Pages /Kids [ '+kids.join(' ')+' ] /Count '+kids.length+' >>';
 let data='%PDF-1.4\n', offsets=[0];for(let i=0;i<objects.length;i++){offsets.push(data.length);data+=(i+1)+' 0 obj\n'+objects[i]+'\nendobj\n';}
 const xref=data.length;data+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(z=>String(z).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
 const url=URL.createObjectURL(new Blob([data],{type:'application/pdf'}));const a=el('a','');a.href=url;a.download='Preventivo-'+r.no.replace(/[^A-Za-z0-9_-]/g,'-')+(x.signed?'-firmato-demo':'-anteprima')+'.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
