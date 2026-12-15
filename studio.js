'use strict';
const q=id=>document.getElementById(id);
let owner=false, key='consegne', unlocked=false;
const contenu={
 consegne:['CONSEGNA / NAS','Cartella consegna finale','Qui trovi i file che il titolare ha condiviso con il tuo profilo.','4 file di esempio','Anteprima cartella'],
 revisioni:['REVISIONE / MONTAGGIO','Montaggio v02','Rivedi l’ultima versione e lascia indicazioni sul punto esatto del video.','Originale non autorizzato','Mostra anteprima'],
 preventivi:['DOCUMENTI / PREVENTIVI','Preventivo video evento','Dal portale puoi aprire il preventivo originale e firmarlo nel flusso di firma.','In attesa di firma','Visualizza e firma'],
 fatture:['DOCUMENTI / FATTURE','Copia di cortesia n. 001','Qui ritrovi la copia di cortesia con la grafica GG Produzioni.','Documento di esempio','Visualizza copia di cortesia']
};
function el(tag,txt){let e=document.createElement(tag);e.textContent=txt;return e}
function render(){
 const name=q('cliente').value,c=contenu[key],card=q('dettaglio');
 q('profile').textContent=(owner?'Titolare · ':'')+name;
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===key)));
 card.replaceChildren(el('small',c[0]),el('h3',c[1]),el('p',c[2]));
 const tag=el('span',key==='revisioni'&&unlocked?'Download autorizzato · simulazione':c[3]);
 tag.className='tag';card.append(tag,el('br'));
 const act=el('button',c[4]);act.onclick=()=>{note.textContent='Questa è una simulazione: non è collegata a contenuti o documenti veri.'};card.append(act);
 if(owner&&key==='revisioni'){let t=el('button',unlocked?'Revoca download':'Autorizza download');t.className='ghost';t.onclick=()=>{unlocked=!unlocked;render()};card.append(t)}
 let note=el('p','');note.className='muted';note.setAttribute('role','status');card.append(note)
}
function show(isOwner){owner=isOwner;unlocked=false;key='consegne';q('cliente').selectedIndex=0;q('selettore').hidden=!owner;q('gestione').hidden=!owner;q('entra').hidden=true;q('area').hidden=false;render();q('chiudi').focus()}
q('apri').onclick=()=>show(false);q('gestisci').onclick=()=>show(true);q('chiudi').onclick=()=>{q('area').hidden=true;q('entra').hidden=false;q('apri').focus()};q('cliente').onchange=()=>{unlocked=false;render()};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{key=b.dataset.tab;render()});
