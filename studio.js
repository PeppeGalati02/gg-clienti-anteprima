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
 if(key==='preventivi')card.append(button('Prova la firma',()=>freshSignature(name),'ghost')); 
 if(owner&&key==='revisioni'){let t=el('button',unlocked?'Revoca download':'Autorizza download');t.className='ghost';t.onclick=()=>{unlocked=!unlocked;render()};card.append(t)}
 let note=el('p','');note.className='muted';note.setAttribute('role','status');card.append(note);
 renderRecords(card,name);renderOwner(name);
}
function show(isOwner){owner=isOwner;unlocked=false;key='consegne';if(isOwner&&!q('cliente').value)q('cliente').selectedIndex=0;q('selettore').hidden=!owner;q('gestione').hidden=!owner;q('entra').hidden=true;q('area').hidden=false;render();q('chiudi').focus()}
q('apri').onclick=()=>show(false);q('firma-demo').onclick=()=>{show(false);freshSignature(q('cliente').value);};q('gestisci').onclick=()=>show(true);q('chiudi').onclick=()=>{q('area').hidden=true;q('entra').hidden=false;q('apri').focus()};q('cliente').onchange=()=>{unlocked=false;render()};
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
const sample = "<?xml version=\"1.0\"?><p:FatturaElettronica xmlns:p=\"http://ivaservizi.agenziaentrate.gov.it/docs/xsd/fatture/v1.2\" versione=\"FPR12\"><FatturaElettronicaHeader><DatiTrasmissione><ProgressivoInvio>DEMO001</ProgressivoInvio><FormatoTrasmissione>FPR12</FormatoTrasmissione><CodiceDestinatario>0000000</CodiceDestinatario></DatiTrasmissione><CedentePrestatore><DatiAnagrafici><IdFiscaleIVA><IdPaese>IT</IdPaese><IdCodice>00000000000</IdCodice></IdFiscaleIVA><Anagrafica><Denominazione>Studio Fornitore Demo</Denominazione></Anagrafica><RegimeFiscale>RF01</RegimeFiscale></DatiAnagrafici><Sede><Indirizzo>Via Esempio</Indirizzo><NumeroCivico>1</NumeroCivico><CAP>00000</CAP><Comune>Città Demo</Comune><Nazione>IT</Nazione></Sede></CedentePrestatore><CessionarioCommittente><DatiAnagrafici><IdFiscaleIVA><IdPaese>IT</IdPaese><IdCodice>00000000001</IdCodice></IdFiscaleIVA><Anagrafica><Denominazione>Studio Cliente Demo</Denominazione></Anagrafica></DatiAnagrafici><Sede><Indirizzo>Viale Esempio</Indirizzo><NumeroCivico>2</NumeroCivico><CAP>00000</CAP><Comune>Città Demo</Comune><Nazione>IT</Nazione></Sede></CessionarioCommittente></FatturaElettronicaHeader><FatturaElettronicaBody><DatiGenerali><DatiGeneraliDocumento><TipoDocumento>TD01</TipoDocumento><Divisa>EUR</Divisa><Data>2026-12-15</Data><Numero>DEMO-01</Numero><ImportoTotaleDocumento>1220.00</ImportoTotaleDocumento><Causale>Servizio di esempio</Causale></DatiGeneraliDocumento><DatiOrdineAcquisto><IdDocumento>ORD-DEMO</IdDocumento><CodiceCUP>CUP-DIMOSTRATIVO</CodiceCUP><CodiceCIG>CIG-DIMOSTRATIVO</CodiceCIG></DatiOrdineAcquisto></DatiGenerali><DatiBeniServizi><DettaglioLinee><NumeroLinea>1</NumeroLinea><Descrizione>Produzione e montaggio video</Descrizione><Quantita>2.00</Quantita><UnitaMisura>giorno</UnitaMisura><PrezzoUnitario>550.00</PrezzoUnitario><ScontoMaggiorazione><Tipo>SC</Tipo><Importo>50.00</Importo></ScontoMaggiorazione><PrezzoTotale>1000.00</PrezzoTotale><AliquotaIVA>22.00</AliquotaIVA></DettaglioLinee><DatiRiepilogo><AliquotaIVA>22.00</AliquotaIVA><ImponibileImporto>1000.00</ImponibileImporto><Imposta>220.00</Imposta></DatiRiepilogo></DatiBeniServizi><DatiPagamento><CondizioniPagamento>TP02</CondizioniPagamento><DettaglioPagamento><ModalitaPagamento>MP05</ModalitaPagamento><DataScadenzaPagamento>2027-01-15</DataScadenzaPagamento><ImportoPagamento>1220.00</ImportoPagamento></DettaglioPagamento></DatiPagamento></FatturaElettronicaBody></p:FatturaElettronica>";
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
 const xml=new DOMParser().parseFromString(raw,'application/xml'),root=xml.documentElement;
 if(xml.querySelector('parsererror')||root.localName!=='FatturaElettronica')throw Error('Scegli un XML FatturaPA non firmato.');
 const all=(n,k)=>Array.from(n?.children||[]).filter(x=>x.localName===k);
 const one=(n,k)=>all(n,k)[0];
 const t=(n,k)=>one(n,k)?.textContent.trim()||'';
 const fields=(n,pairs)=>pairs.map(([label,tag])=>[label,t(n,tag)]).filter(x=>x[1]);
 const flat=(n,prefix='')=>Array.from(n?.children||[]).flatMap(x=>{
  if(x.localName==='Attachment')return [];
  const label=prefix+x.localName.replace(/([a-z])([A-Z])/g,'$1 $2');
  return x.children.length?flat(x,label+' / '):x.textContent.trim()?[ [label,x.textContent.trim()] ]:[];
 });
 const bodies=all(root,'FatturaElettronicaBody');if(bodies.length!==1)throw Error('Impossibile stampare più fatture insieme: usa un XML con una sola fattura.');
 const head=one(root,'FatturaElettronicaHeader'),body=bodies[0],general=one(body,'DatiGenerali'),gen=one(general,'DatiGeneraliDocumento'),goods=one(body,'DatiBeniServizi');
 const no=t(gen,'Numero'),date=t(gen,'Data'),currency=t(gen,'Divisa');
 if(!no||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^[A-Z]{3}$/.test(currency))throw Error('Mancano numero, data o divisa validi nell’XML.');
 const money=v=>/^-?\d{1,15}(?:[.]\d{1,8})?$/.test(v)?Intl.NumberFormat('it-IT',{style:'currency',currency,minimumFractionDigits:2,maximumFractionDigits:Math.max(2,(v.split('.')[1]||'').replace(/0+$/,'').length)}).format(Number(v)):v;
 const labels=[['N.','NumeroLinea'],['Descrizione','Descrizione'],['Qtà','Quantita'],['U.M.','UnitaMisura'],['Prezzo unitario','PrezzoUnitario'],['Sconto / magg.','ScontoMaggiorazione'],['IVA / natura','AliquotaIVA'],['Totale riga','PrezzoTotale']];
 const rows=all(goods,'DettaglioLinee');
 if(rows.length>500)throw Error('Il file supera il limite di 500 righe della demo.');
 const parties=['CedentePrestatore','CessionarioCommittente'].map(k=>{
  const part=one(head,k),an=one(one(part,'DatiAnagrafici'),'Anagrafica');
  return {name:t(an,'Denominazione')||[t(an,'Nome'),t(an,'Cognome')].filter(Boolean).join(' '),rows:flat(part)};
 });
 const extra=[];
 for(const n of Array.from(head?.children||[]).filter(x=>!['CedentePrestatore','CessionarioCommittente'].includes(x.localName)))extra.push([n.localName,flat(n)]);
 for(const n of Array.from(general?.children||[]).filter(x=>x!==gen))extra.push([n.localName,flat(n)]);
 for(const n of Array.from(gen?.children||[]).filter(x=>!['Numero','Data','Divisa','TipoDocumento','ImportoTotaleDocumento'].includes(x.localName))){
  extra.push([n.localName,n.children.length?flat(n):[[n.localName,n.textContent.trim()]]]);
 }
 for(const n of Array.from(body.children).filter(x=>x!==general&&x!==goods&&x.localName!=='DatiPagamento'))extra.push([n.localName,flat(n)]);
 return {no,date,currency,meta:fields(gen,[['Tipo documento','TipoDocumento'],['Data','Data'],['Numero','Numero'],['Divisa','Divisa']]),parties,
 total:money(t(gen,'ImportoTotaleDocumento')),labels:labels.map(x=>x[0]),
 lines:rows.map(row=>labels.map(([label,k])=>k==='ScontoMaggiorazione'?all(row,k).map(x=>[t(x,'Tipo'),t(x,'Percentuale')?t(x,'Percentuale')+'%':'',money(t(x,'Importo'))].filter(Boolean).join(' ')).join('; '):k==='AliquotaIVA'?[t(row,k)?t(row,k)+'%':'',t(row,'Natura')].filter(Boolean).join(' · '):['PrezzoTotale','PrezzoUnitario'].includes(k)?money(t(row,k)):t(row,k))),
 lineExtras:rows.map(r=>[t(r,'NumeroLinea'),Array.from(r.children).filter(x=>!labels.some(y=>y[1]===x.localName)&&x.localName!=='Natura').flatMap(x=>x.children.length?flat(x,x.localName+' / '):[[x.localName,x.textContent.trim()]])]),
 summaries:all(goods,'DatiRiepilogo').map(x=>flat(x)),
 payments:all(body,'DatiPagamento').map(x=>flat(x)),extra};
}
function makeInvoice(data){
 const paper=el('section','','invoice gg-paper gg-fattura');
 const banner=el('div','','gg-doc-banner'),img=el('img','');
 img.src='./intestazione-gg.jpg';img.alt='GG Produzioni';banner.append(img,el('div','GG PRODUZIONI','gg-doc-brand'),el('h3','Fattura'),el('p','COPIA DI CORTESIA · DA XML'));paper.append(banner);
 function facts(parent,found){const dl=el('dl','','gg-data');for(const [k,v] of found){if(v){dl.append(el('dt',k),el('dd',v))}}if(dl.children.length)parent.append(dl);}
 facts(paper,data.meta);
 const parties=el('div','','gg-parties');for(const [i,p] of data.parties.entries()){const box=el('section','','gg-box');box.append(el('small',i?'CESSIONARIO / COMMITTENTE':'CEDENTE / PRESTATORE'));if(p.name)box.append(el('h4',p.name));facts(box,p.rows);parties.append(box);}paper.append(parties);
 if(data.lines.length){
  paper.append(el('h4','Dettaglio beni e servizi'));
  const wrap=el('div','','gg-table-wrap'),table=el('table',''),head=table.createTHead().insertRow();
  data.labels.forEach((v,i)=>{if(data.lines.some(r=>r[i]))head.append(el('th',v));});
  const body=table.createTBody();for(const row of data.lines){const tr=body.insertRow();row.forEach((v,i)=>{if(data.lines.some(r=>r[i]))tr.append(el('td',v));});}
  wrap.append(table);paper.append(wrap);
 }
 function group(title,lists){if(!lists.some(x=>x.some(y=>y[1])))return;paper.append(el('h4',title));for(const list of lists)facts(paper,list);}
 group('Riepilogo IVA',data.summaries);
 if(data.total)paper.append(el('p','Totale documento da XML · '+data.total,'gg-doc-total'));
 group('Dati pagamento',data.payments);
 for(const [id,rows] of data.lineExtras)group('Ulteriori dati · riga '+id,[rows]);
 for(const [title,rows] of data.extra)group(title.replace(/([a-z])([A-Z])/g,'$1 $2'),[rows]);
 paper.append(el('p','Copia di cortesia generata dall’XML. Questa pagina non emette né invia una fattura allo SdI e non verifica lo stato di trasmissione.','muted'));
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

const STANDARD_CLAUSES=[["Art. 1 - Valore Contrattuale ed Efficacia","La sottoscrizione del presente documento da parte del Cliente costituisce accettazione formale ed irrevocabile della proposta commerciale e trasforma il presente preventivo in un contratto di prestazione d'opera a tutti gli effetti di legge (art. 2222 c.c.)."],["Art. 2 - Modalità di Pagamento e Scadenze","Il pagamento avviene secondo le modalità e le scadenze indicate nel prospetto."],["Art. 3 - Modifiche e Prestazioni Extra","Revisioni incluse e condizioni per prestazioni extra: vedi i dettagli concordati nel prospetto."],["Art. 4 - Proprietà Intellettuale e Diritti d'Uso","I diritti di utilizzazione economica dei contenuti foto/video prodotti s'intendono ceduti al Cliente per uso promozionale e social solo a seguito del saldo integrale della fattura. Il Fornitore si riserva il diritto di utilizzare i file per proprio portfolio e promozione professionale."],["Art. 5 - Recesso e Cancellazione","In caso di recesso unilaterale del Cliente comunicato a meno di 5 giorni dall'inizio delle riprese o dall'inizio della singola mensilità, l'acconto versato verrà trattenuto dal Fornitore a titolo di penale risarcitoria. Nel caso di incarico mensile ricorrente, ciascuna parte potrà interrompere il rinnovo automatico dandone comunicazione scritta con almeno 10 giorni di preavviso rispetto alla scadenza del mese in corso."],["Art. 6 - Regime Fiscale e Note Legali","Operazione effettuata ai sensi dell'art. 1, commi 54-89, L. 190/2014 e succ. mod. (Regime Forfettario). Prestazione non soggetta a IVA né a ritenuta d'acconto. Imposta di bollo da € 2,00 assolta sull'originale."],["Art. 7 - Durata, Rinnovo e Tipologia della Prestazione","La durata e la tipologia del presente incarico sono definite dall'opzione selezionata al momento della sottoscrizione:"]];
const SOURCE_OPTIONS=["Incarico Singolo (Una Tantum): Il contratto si intende per una singola prestazione d'opera. Si conclude con la consegna del materiale definitivo e il saldo della fattura.","Incarico Mensile Ricorrente: Il contratto ha durata mensile. A ciascuna scadenza mensile, il contratto si intenderà tacitamente rinnovato di mese in mese per la medesima durata, salvo disdetta scritta. Per ciascun mese di rinnovo si applicheranno le medesime condizioni economiche (importo mensile concordato) e le stesse modalità di pagamento di cui all'Art. 2.","Ai sensi e per gli effetti degli artt. 1341 e 1342 c.c., il Cliente dichiara di aver letto attentamente ed approvare specificamente le seguenti clausole: Art. 2 (Modalità di Pagamento e Termini), Art. 3 (Limiti alle revisioni ed extra), Art. 4 (Riserva di proprietà intellettuale fino al saldo), Art. 5 (Penale per recesso o cancellazione)."];
const COMPANY_JPEG={"width":177,"height":180,"b64":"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"};
const SERVICE_LABELS=["Produzione e riprese","Post-produzione video (editing)","Logistica e trasferta"];
const PAYMENTS=["Bonifico bancario","PayPal","Postepay"];

let quoteSequence=1;
const eur=c=>Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'}).format(c/100);
const footer1='GIUSEPPE GALATI · Videomaker & Filmmaker · P. IVA: 03903780793';
const footer2='g.galati@ggproduzioni.it · WhatsApp +39 379 162 7645 · @ggproduzionivideo';
function decimal(value){const v=value.trim().replace(',','.');if(!/^\d{1,7}(?:\.\d{1,2})?$/.test(v))return null;const [a,b='']=v.split('.');return Number(a)*100+Number(b.padEnd(2,'0'));}
function buildQuote(panel,name){
 const form=el('form','','quote-form'),grid=el('div','','quote-fields'),lines=el('div',''),tot=el('p','','quote-total'),note=el('p','','muted');
 note.setAttribute('role','status');tot.setAttribute('aria-live','polite');
 panel.append(el('small','GESTIONE TITOLARE · '+name.toUpperCase()),el('h3','Compila il preventivo'),el('p','Inserisci i dati e le voci: intestazione, impaginazione, clausole e footer si aggiungono da soli.','muted'),form);
 form.append(grid);
 function tf(label,value='',max=100,required=false){const i=field(grid,label,input('text','',required));i.value=value;i.maxLength=max;return i;}
 const no=tf('Numero preventivo','DEMO-'+String(quoteSequence).padStart(3,'0'),30,true);
 const date=field(grid,'Data',input('date','',true));date.value=new Date().toISOString().slice(0,10);
 const who=tf('Nome / ragione sociale cliente',name,120,true),address=tf('Indirizzo cliente','',150),fiscal=tf('P. IVA / Codice fiscale cliente','',30),job=tf('Oggetto','Produzione video evento',120,true),when=tf('Date evento / durata','Una giornata',90);
 const type=field(grid,'Art. 7 · Tipologia dell’incarico',select([['singola','Incarico singolo (una tantum)'],['ricorrente','Incarico mensile ricorrente']]));
 const details=el('details','');details.append(el('summary','Specifiche tecniche e condizioni'));
 function area(parent,label,value){const a=el('textarea','');a.value=value;a.maxLength=1400;field(parent,label,a);return a;}
 const photo=area(details,SERVICE_LABELS[0],'Una giornata di riprese video e foto. Copertura dell’evento, dettagli e riprese ambientali.');
 const edit=area(details,SERVICE_LABELS[1],'Montaggio e consegna in formato digitale.');
 const route=area(details,SERVICE_LABELS[2],'Trasferta come indicato nel prospetto economico.');
 const terms=area(details,'Acconto, saldo e scadenze','50% alla firma, 50% prima della consegna del materiale finale.');
 const extras=area(details,'Modifiche e prestazioni extra','Una sessione di revisione inclusa. Eventuali modifiche o riprese extra sono da concordare a parte.');
 const payment=field(details,'Modalità di pagamento',select(PAYMENTS.map(x=>[x,x])));
 const clauseBoxes=STANDARD_CLAUSES.map(([label,txt])=>area(details,label,txt));
 form.append(details,el('h4','Voci del prospetto economico'),lines);
 const disc=field(grid,'Sconto pacchetto (€)',input('text','0',true));disc.value='0';
 const inps=field(grid,'Rivalsa INPS e oneri (€)',input('text','0',true));inps.value='0';
 const stamp=field(grid,'Bollo, se previsto (€)',input('text','0',true));stamp.value='0';
 const list=[];
 function addRow(label='',detail='',amount=''){
  if(list.length>=16){note.textContent='Puoi inserire fino a 16 voci nella demo.';return;}
  const row=el('div','','quote-line'),desc=field(row,'Voce di spesa',input('text','Es. Produzione video',true)),qty=field(row,'Dettaglio / durata',input('text','Es. 1 giornata')),p=field(row,'Importo €',input('text','0,00',true));
  desc.maxLength=145;desc.value=label;qty.value=detail;qty.maxLength=145;p.value=amount;p.inputMode='decimal';p.maxLength=12;
  const entry={row,desc,qty,p};list.push(entry);
  const remove=button('−',()=>{if(list.length>1){list.splice(list.indexOf(entry),1);row.remove();calculate();}},'ghost');remove.setAttribute('aria-label','Rimuovi voce');
  row.append(remove);lines.append(row);
 }
 addRow('Produzione Video','1 giornata','250');
 addRow('Editing & Montaggio','1 video','200');
 function calculate(){
  const rows=list.map(x=>({desc:x.desc.value.trim(),detail:x.qty.value.trim(),amount:decimal(x.p.value)}));
  const dis=decimal(disc.value),fees=decimal(inps.value),bollo=decimal(stamp.value);
  if(rows.some(x=>x.amount===null)||[dis,fees,bollo].includes(null)){tot.textContent='Controlla importi, sconto e oneri.';return null;}
  const gross=rows.reduce((s,x)=>s+x.amount,0);if(dis>gross){tot.textContent='Lo sconto supera il totale delle voci.';return null;}
  const net=gross-dis,total=net+fees+bollo;
  tot.textContent='Totale con fattura: '+eur(total);return {rows,dis,fees,bollo,gross,net,total};
 }
 form.addEventListener('input',calculate);form.append(button('+ Aggiungi voce',()=>{addRow();calculate();},'ghost'),tot,el('p','Usa solo dati inventati. Le coordinate di pagamento reali non compaiono qui.','muted'));
 const submit=el('button','Genera anteprima');submit.type='submit';form.append(submit,note);calculate();
 form.onsubmit=e=>{
  e.preventDefault();const math=calculate();if(!math||math.rows.some(x=>!x.desc)||!who.value.trim()||!job.value.trim()){note.textContent='Completa i dati del cliente e le voci prima di continuare.';return;}
  const values={no,date,who,address,fiscal,job,when,type,photo,edit,route,terms,extras,payment};
  const quote={...math,...Object.fromEntries(Object.entries(values).map(([k,v])=>[k,v.value.trim()])),clauses:clauseBoxes.map((v,i)=>[STANDARD_CLAUSES[i][0],v.value.trim()])};
  stored(name).push({kind:'preventivi',title:quote.job,quote,visible:false,signed:null,expanded:true});quoteSequence++;render();
  const inserted=q('dettaglio').querySelector('.quote-doc');if(inserted){inserted.tabIndex=-1;inserted.focus();}
 };
}
function freshSignature(name){
 if(owner)show(false);
 key='preventivi';
 const bucket=stored(name);for(let i=bucket.length-1;i>=0;i--)if(bucket[i].training)bucket.splice(i,1);
 const quote={no:'FIRMA-DEMO',date:'2026-12-15',who:'Cliente dimostrativo',address:'',fiscal:'',job:'Prova firma di un preventivo',when:'Data di esempio',type:'singola',photo:'Riprese di esempio',edit:'Un montaggio di esempio',route:'Consegna digitale di prova',terms:'Condizioni non vincolanti; solo dimostrazione.',extras:'Nessun extra in questa prova.',payment:'Bonifico (esempio)',rows:[{desc:'Riprese e montaggio',detail:'Incarico di prova',amount:450}],gross:450,dis:0,net:450,fees:0,bollo:0,total:450,clauses:STANDARD_CLAUSES};
 bucket.push({kind:'preventivi',title:quote.job,quote,visible:true,signed:null,expanded:true,training:true});render();
 q('dettaglio').querySelector('.quote-sign')?.scrollIntoView({block:'start'});
}
function docModel(x){
 const r=x.quote;
 return {
  title:"PREVENTIVO E CONTRATTO DI PRESTAZIONE D’OPERA",
  meta:['Preventivo n. '+r.no+' · Data '+r.date,'Date evento / Durata: '+r.when,'Oggetto: '+r.job],
  services:[[SERVICE_LABELS[0],r.photo],[SERVICE_LABELS[1],r.edit],[SERVICE_LABELS[2],r.route]],
  clauses:r.clauses.map(([title,text],i)=>[title,[i===6?'':text,i===1?r.terms:'',i===2?r.extras:'',i===6?SOURCE_OPTIONS[r.type==='ricorrente'?1:0].replace('importo mensile concordato',eur(r.total)+'/mese'):''].filter(Boolean).join('\n')]),
  payment:['Modalità selezionata: '+r.payment,'Causale: Preventivo n. '+r.no+' - '+r.who+' (Acconto/Saldo)','Bonifico bancario · PayPal · Postepay. Coordinate omesse nella demo.'],
  economics:[...r.rows.map(v=>[v.desc,v.detail||'—',eur(v.amount)]),['TOTALE PARZIALE','—',eur(r.gross)],['SCONTO PACCHETTO PROMOZIONALE','—',r.dis?'-'+eur(r.dis):eur(0)],['IMPONIBILE NETTO','—',eur(r.net)],['Rivalsa INPS e oneri','Importo inserito',eur(r.fees)],['Imposta di bollo, se prevista','Importo inserito',eur(r.bollo)],['TOTALE LORDO CON FATTURA','—',eur(r.total)]],
  approval:SOURCE_OPTIONS[2],footer:[footer1,footer2],
 };
}
function pngPreview(draw,label){
 const c=el('canvas','');c.width=650;c.height=195;c.className='sig-display';c.style?.removeProperty('width');c.setAttribute('role','img');c.setAttribute('aria-label',label);
 paint(c,draw);return c;
}
function paint(c,strokes){
 const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);ctx.lineWidth=3.4;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#25201b';
 for(const line of strokes){if(line.length<2)continue;ctx.beginPath();line.forEach(([u,v],i)=>{if(i===0)ctx.moveTo(u*c.width,v*c.height);else ctx.lineTo(u*c.width,v*c.height);});ctx.stroke();}
}
function signaturePad(label){
 const box=el('div','','pad-wrap'),title=el('strong',label),canvas=el('canvas','');const strokes=[];let active=null,ptr=null;
 canvas.width=660;canvas.height=200;canvas.className='signature-pad';canvas.setAttribute('aria-label',label+' con mouse o dito');canvas.setAttribute('role','img');canvas.tabIndex=0;
 const pos=e=>{const b=canvas.getBoundingClientRect();return [Math.max(0,Math.min(1,(e.clientX-b.left)/b.width)),Math.max(0,Math.min(1,(e.clientY-b.top)/b.height))];};
 canvas.addEventListener('pointerdown',e=>{if(active||e.button!==0||strokes.length>=80)return;e.preventDefault();ptr=e.pointerId;canvas.setPointerCapture(ptr);active=[pos(e)];strokes.push(active);});
 canvas.addEventListener('pointermove',e=>{if(ptr!==e.pointerId||!active||active.length>=700)return;e.preventDefault();active.push(pos(e));paint(canvas,strokes);});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(ptr===e.pointerId){active=null;ptr=null;}});
 box.append(title,canvas,button('Cancella firma',()=>{active=null;ptr=null;strokes.splice(0);paint(canvas,strokes);},'ghost'));
 return {box,value:()=>strokes.filter(l=>l.length>=3&&l.some(([x,y])=>Math.hypot(x-l[0][0],y-l[0][1])>.015)).map(l=>l.map(p=>p.slice()))};
}
function signedQuotePaper(x){
 const r=x.quote,m=docModel(x),box=el('section','','invoice quote-doc facdoc gg-paper'),img=el('img','');
 img.src='./intestazione-gg.jpg';img.className='brand-img';img.alt='Logo GG Produzioni';
 const banner=el('div','','gg-doc-banner');banner.append(img,el('div','GG PRODUZIONI','gg-doc-brand'),el('h3','Preventivo'),el('p',m.title));box.append(banner);
 for(const t of m.meta)box.append(el('p',t));
 box.append(el('h4','1. Dettaglio dei servizi e specifiche tecniche'));
 for(const [a,b] of m.services){const p=el('p','');p.append(el('b',a+': '),document.createTextNode(b));box.append(p);}
 box.append(el('h4','2. Prospetto economico'));
 const table=el('table',''),head=el('tr','');
 for(const v of ['Voce di spesa','Dettaglio / Durata','Importo'])head.append(el('th',v));table.append(head);
 for(const [i,row] of m.economics.entries()){const tr=el('tr','','');if(i===m.economics.length-1)tr.className='fac-total';for(const v of row)tr.append(el('td',v));table.append(tr);}box.append(table);
 box.append(el('h4','3. Condizioni generali di contratto e valore legale'));
 for(const [title,txt] of m.clauses){box.append(el('b',title),el('p',txt,'clause clauses'));}
 box.append(el('h4','4. Modalità di pagamento accettate'));for(const line of m.payment)box.append(el('p',line));
 box.append(el('h4','5. Firme e accettazione formale'));
 const columns=el('div','','sign-line'),supplier=el('section',''),client=el('section','');
 supplier.append(el('b','IL FORNITORE'),el('p','Giuseppe Galati · GG Produzioni'),el('p','Firma fornitore'));
 client.append(el('b','IL CLIENTE'),el('p','Nome / Ragione sociale: '+r.who),el('p','Indirizzo: '+(r.address||'—')),el('p','P. IVA / C. F.: '+(r.fiscal||'—')));
 if(x.signed)client.append(pngPreview(x.signed.first,'Firma di accettazione del cliente'));else client.append(el('p','Firma del cliente'));
 columns.append(supplier,client);box.append(columns,el('h4','Approvazione specifica delle clausole'),el('p',m.approval));
 if(x.signed)box.append(pngPreview(x.signed.second,'Firma per approvazione specifica delle clausole'),el('p','Firmato per prova da '+x.signed.name+' · '+new Date(x.signed.at).toLocaleString('it-IT')));
 else box.append(el('p','Firma del cliente per approvazione specifica'));
 const foot=el('div','','foot');for(const line of m.footer)foot.append(el('p',line));box.append(foot);
 box.append(el('p','DEMO. Non sottoscritto realmente e non salvato su Drive.','muted'));
 box.append(button(x.signed?'Scarica PDF firmato (demo)':'Scarica il PDF di anteprima',()=>downloadQuote(x),'ghost'));return box;
}
function renderQuoteRecord(d,x){
 d.append(el('p',x.signed?'Firmato (demo) · pronto da scaricare':(x.visible?'In attesa di firma (demo)':'Bozza · non visibile al cliente'),'muted'));
 if(owner&&!x.signed)d.append(button(x.visible?'Ritira dal cliente':'Rendi disponibile per la firma',()=>{x.visible=!x.visible;x.expanded=true;render()},'ghost'));
 d.append(button(x.expanded?'Chiudi documento':'Apri documento',()=>{x.expanded=!x.expanded;render()},'ghost'));
 if(x.expanded){
  d.append(signedQuotePaper(x));
  if(!owner&&!x.signed&&x.visible){
   const f=el('form','','quote-sign'),name=field(f,'Nome e cognome (di prova)',input('text','Es. Mario Rossi',true));name.maxLength=120;
   const first=signaturePad('Firma del cliente per accettazione'),second=signaturePad('Firma per approvazione specifica delle clausole');
   f.append(first.box,second.box);
   const check=input('checkbox','',true);field(f,'Ho letto il preventivo e accetto le condizioni mostrate.',check);
   const b=el('button','Conferma firme di prova'),n=el('p','','muted');b.type='submit';n.setAttribute('role','status');f.append(b,n);d.append(f);
   f.onsubmit=e=>{e.preventDefault();const f1=first.value(),f2=second.value(),value=name.value.trim();if(!value||!check.checked||!f1.length||!f2.length){n.textContent='Compila il nome e disegna entrambe le firme per continuare.';return;}x.signed={first:f1,second:f2,name:value,at:new Date().toISOString()};x.expanded=true;render();};
  }
 }
 if(x.signed&&owner)d.append(el('p','Copia firmata visibile al cliente. Archivio Drive previsto nella versione connessa.','muted'));
}

function pdfLiteral(text){
 let out='';for(const ch of text.replace(/\s+/g,' ')){let cp=ch.charCodeAt(0);if(ch==='€')cp=128;if(ch==='’')cp=146;if(ch==='–'||ch==='—')cp=150;
 if(cp<32||cp>255)cp=63;if(cp>126)out+='\\'+cp.toString(8).padStart(3,'0');else if(cp===40||cp===41||cp===92)out+='\\'+ch;else out+=ch;}return '('+out+')';
}
function softWrap(v,max){
 const a=[];for(const par of String(v??'').split('\n')){let s='';for(let w of par.split(/\s+/)){while(w.length>max){if(s){a.push(s);s='';}a.push(w.slice(0,max));w=w.slice(max);}
  if(s&&s.length+w.length+1>max){a.push(s);s=w;}else if(w)s+=(s?' ':'')+w;}if(s)a.push(s);}return a.length?a:[''];
}
function makeQuotePDF(x){
 const r=x.quote,m=docModel(x),pages=[],left=72,right=540,bodyTop=698,bodyMin=83;let data='',y=bodyTop;
 const ink='0.16 0.13 0.12',accent='0.62 0.26 0.12';
 function Txt(value,X,Y,{size=10,bold=false,color=ink}={}){
  return color+' rg BT /F'+(bold?'2':'1')+' '+size+' Tf '+X+' '+Y+' Td '+pdfLiteral(value)+' Tj ET\n';
 }
 function page(){if(data)pages.push(data);data='';y=bodyTop;}
 function need(h){if(y-h<bodyMin)page();}
 function line(txt,opts={}){need(opts.size===15?21:15);data+=Txt(txt,left,y,opts);y-=opts.size===15?21:14;}
 function para(v){for(const z of softWrap(v,93))line(z);y-=5;}
 function title(s){need(41);y-=3;line(s,{bold:true,size:11,color:accent});}
 function grid(row,head=false,total=false){
  const cells=[softWrap(row[0],39),softWrap(row[1],31),softWrap(row[2],18)],count=Math.max(...cells.map(a=>a.length));const h=count*12+10;need(h);
  if(head||total)data+=(head?'0.94 0.88 0.83':'0.99 0.94 0.90')+' rg '+left+' '+(y-h+7)+' '+(right-left)+' '+h+' re f\n';
  cells.forEach((ls,i)=>ls.forEach((z,k)=>{data+=Txt(z,[left+4,left+210,left+369][i],y-k*12,{bold:head||total,size:9});}));
  data+='0.82 0.76 0.72 RG 0.55 w '+left+' '+(y-h+7)+' m '+right+' '+(y-h+7)+' l S\n';y-=h;
 }
 function strokes(lines,x0,top,w,h){
  data+='0.16 0.13 0.12 RG 1.15 w 1 J 1 j\n';
  for(const l of lines){if(l.length<2)continue;l.forEach(([a,b],i)=>{data+=(x0+a*w).toFixed(2)+' '+(top-b*h).toFixed(2)+(i?' l\n':' m\n');});data+='S\n';}
 }
 function sign(label,draw){need(65);line(label,{bold:true}); if(draw)strokes(draw,left+5,y,300,42);
  data+='0.70 0.62 0.56 RG 0.6 w '+left+' '+(y-43)+' m '+(left+310)+' '+(y-43)+' l S\n';y-=51;
 }
 for(const v of softWrap(m.title,64))line(v,{bold:true,size:15,color:accent});
 for(const v of m.meta)para(v);
 title('1. Dettaglio dei servizi e specifiche tecniche');
 for(const [a,b] of m.services){line(a,{bold:true});para(b);}
 title('2. Prospetto economico');grid(['VOCE DI SPESA','DETTAGLIO / DURATA','IMPORTO'],true);
 m.economics.forEach((r,i)=>grid(r,false,i===m.economics.length-1));
 title('3. Condizioni generali di contratto e valore legale');
 for(const [a,b] of m.clauses){need(32);line(a,{bold:true});para(b);}
 title('4. Modalità di pagamento accettate');for(const v of m.payment)para(v);
 title('5. Sezione firme e accettazione formale');need(120);
 line('IL FORNITORE: Giuseppe Galati - GG Produzioni',{bold:true}); sign('Firma fornitore',null);
 line('IL CLIENTE: '+r.who,{bold:true});para('Indirizzo: '+(r.address||'—')+' · P. IVA / C. F.: '+(r.fiscal||'—'));
 sign('Firma del cliente per accettazione',x.signed?.first);
 title('Approvazione specifica delle clausole');para(m.approval);sign('Firma del cliente per approvazione specifica',x.signed?.second);
 if(x.signed)para('Tracciata in questa prova da '+x.signed.name+' - '+new Date(x.signed.at).toLocaleString('it-IT'));
 page();
 const jpg=Array.from(atob(COMPANY_JPEG.b64),c=>c.charCodeAt(0).toString(16).padStart(2,'0')).join('')+'>';
 const image='<< /Type /XObject /Subtype /Image /Width '+COMPANY_JPEG.width+' /Height '+COMPANY_JPEG.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter [/ASCIIHexDecode /DCTDecode] /Length '+jpg.length+' >>\nstream\n'+jpg+'\nendstream';
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',image];
 const kids=[];
 for(const [i,body] of pages.entries()){
  const p=objects.length+1,k=p+1;kids.push(p+' 0 R');
  let stream='0.15 0.10 0.08 rg 0 715 612 77 re f\n0.86 0.41 0.20 rg 0 715 612 3 re f\nq 43 0 0 43 72 732 cm /Logo Do Q\n'+Txt('GG PRODUZIONI',130,752,{bold:true,size:12,color:'1 0.92 0.84'})+Txt('PREVENTIVO  /  AREA CLIENTI',130,735,{size:8,color:'1 0.66 0.44'})+body+'0.85 0.79 0.74 RG 0.5 w 72 69 m 540 69 l S\n';
  stream+=Txt(footer1,72,56,{bold:true,size:8,color:accent})+Txt(footer2,72,44,{size:7.8})+Txt('DEMO · Pag. '+(i+1)+' / '+pages.length,72,31,{size:7,color:accent});
  objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> /XObject << /Logo 5 0 R >> >> /Contents '+k+' 0 R >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream');
 }
 objects[1]='<< /Type /Pages /Kids [ '+kids.join(' ')+' ] /Count '+kids.length+' >>';
 let pdf='%PDF-1.4\n', offsets=[0];for(let i=0;i<objects.length;i++){offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+objects[i]+'\nendobj\n';}
 const xref=pdf.length;return pdf+'xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(z=>String(z).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
}
function downloadQuote(x){
 const url=URL.createObjectURL(new Blob([makeQuotePDF(x)],{type:'application/pdf'}));const a=el('a','');a.href=url;
 a.download='Preventivo-'+x.quote.no.replace(/[^A-Za-z0-9_-]/g,'-')+(x.signed?'-firmato-demo':'-anteprima')+'.pdf';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
