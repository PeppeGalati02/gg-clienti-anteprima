'use strict';
const q=id=>document.getElementById(id);
let owner=false, key='consegne', unlocked=false;
const records=new Map();
const contenu={
 consegne:['CONSEGNA / NAS','Cartella consegna finale','Qui trovi i file che il titolare ha condiviso con il tuo profilo.','4 file di esempio','Anteprima cartella'],
 revisioni:['REVISIONE / MONTAGGIO','Montaggio v02','Rivedi l’ultima versione e lascia indicazioni sul punto esatto del video.','Originale non autorizzato','Mostra anteprima'],
 preventivi:['DOCUMENTI / PREVENTIVI','Preventivo video evento','Dal portale puoi aprire il preventivo originale e firmarlo nel flusso di firma.','In attesa di firma','Visualizza e firma'],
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
 preventivi:{title:'Collega un preventivo',intro:'Il documento rimane su Google Docs. Incolla il link Apps Script con cui il cliente può visualizzarlo e firmarlo.',cta:'Aggiungi link preventivo (demo)'},
 fatture:{title:'Genera una copia di cortesia',intro:'Prova la grafica GG Produzioni con un XML fittizio. L’XML viene letto qui nel browser: non viene inviato né salvato su GitHub o Drive.',cta:'Genera dall’XML (demo)'}
};
const sample = '<?xml version="1.0"?><FatturaElettronica><FatturaElettronicaHeader><CessionarioCommittente><DatiAnagrafici><Anagrafica><Denominazione>Studio di esempio</Denominazione></Anagrafica></DatiAnagrafici></CessionarioCommittente></FatturaElettronicaHeader><FatturaElettronicaBody><DatiGenerali><DatiGeneraliDocumento><Divisa>EUR</Divisa><Data>2026-12-15</Data><Numero>DEMO-01</Numero><ImportoTotaleDocumento>1220.00</ImportoTotaleDocumento></DatiGeneraliDocumento></DatiGenerali><DatiBeniServizi><DettaglioLinee><Descrizione>Produzione e montaggio video</Descrizione><PrezzoTotale>1000.00</PrezzoTotale></DettaglioLinee></DatiBeniServizi></FatturaElettronicaBody></FatturaElettronica>';
function stored(name){if(!records.has(name))records.set(name,[]);return records.get(name)}
function field(form,label,control){let l=el('label',label);l.append(control);form.append(l);return control}
function input(type,place,required=false){let i=el('input','');i.type=type;if(place)i.placeholder=place;i.required=required;i.autocomplete='off';i.maxLength=1024;return i}
function select(items){let s=el('select','');for(let [value,label] of items){let o=el('option',label);o.value=value;s.append(o)}return s}
function button(txt,fn,cls){let b=el('button',txt);b.type='button';b.onclick=fn;if(cls)b.className=cls;return b}
function validLink(value,quote=false){
 try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||!u.hostname.includes('.'))return null;
 if(quote&&!(u.hostname==='script.google.com'&&/^\/(?:a\/macros\/[A-Za-z0-9.-]+\/|macros\/)s\/[A-Za-z0-9._-]+\/exec\/?$/.test(u.pathname)))return null;return u;}catch{return null;}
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
 if(x.kind==='revisioni'){d.append(el('p',x.unlocked?'Download autorizzato (demo)':'Originale non autorizzato','muted'));
 if(owner)d.append(button(x.unlocked?'Blocca download':'Autorizza download',()=>{x.unlocked=!x.unlocked;render()},'ghost'));}
 if(owner){d.append(button(x.visible?'Nascondi al cliente':'Mostra al cliente',()=>{x.visible=!x.visible;render()},'ghost'));
 d.append(button('Rimuovi dalla demo',()=>{const a=stored(name),i=a.indexOf(x);if(i>=0)a.splice(i,1);render()},'ghost'));}
 list.append(d);}
 parent.append(list);
}
function renderOwner(name){
 const panel=q('gestione');panel.hidden=!owner;panel.replaceChildren();if(!owner)return;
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
 if(key==='preventivi'){
  title=field(form,'Titolo del preventivo',input('text','Es. Video evento 2027',true));title.maxLength=100;
  link=field(form,'Link Apps Script',input('url','https://script.google.com/macros/s/…/exec',true));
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
  const usesLink=current==='preventivi'||(current==='revisioni'&&mode.value==='link');
  const u=usesLink?validLink(link.value.trim(),current==='preventivi'):null;
  if(usesLink&&!u){info.textContent=current==='preventivi'?'Incolla un link Apps Script pubblicato che termina in /exec.':'Incolla un link HTTPS valido.';return;}
  const label=current==='consegne'?source.value:(title.value.trim());
  if(!label){info.textContent='Inserisci un titolo.';return;}
  stored(name).push({kind:current,title:label,source:current==='revisioni'&&!usesLink?source.value:null,origin:u?.origin,ref:u?.href,visible:true,unlocked:false});
  render();q('gestione').querySelector('[role=status]').textContent='Aggiunto a '+name+' in questa sessione di prova. Nessun invio reale.';
 };
}
