const words={
 de:{title:'Entitätsverwendung',entity:'Entitäts-ID',search:'Suchen',close:'Schließen',hint:'Gespeicherte aktive Projekte, einschließlich eigener Tab-Seiten. Offene Entwürfe und Versionsarchive werden nicht durchsucht. Treffer in freiem Text sind als Text gekennzeichnet.',empty:'Keine Verwendung gefunden.',open:'Im Editor öffnen',binding:'Bindung',text:'Text',next:'Weitere Treffer',partial:'Unvollständige Suche: Dateien übersprungen oder Prüfgrenze erreicht.',error:'Suche fehlgeschlagen',language:'Sprache'},
 en:{title:'Entity usage',entity:'Entity ID',search:'Search',close:'Close',hint:'Saved active projects, including owned tab pages. Unsaved drafts and version archives are excluded. Matches in free text are marked as text.',empty:'No usage found.',open:'Open in editor',binding:'Binding',text:'Text',next:'More results',partial:'Incomplete search: skipped files or scan limit reached.',error:'Search failed',language:'Language'},
 fr:{title:'Utilisation des entités',entity:'ID de l’entité',search:'Rechercher',close:'Fermer',hint:'Projets actifs enregistrés, y compris les pages d’onglets propres. Brouillons non enregistrés et archives de versions exclus. Les occurrences en texte libre sont indiquées comme texte.',empty:'Aucune utilisation trouvée.',open:'Ouvrir dans l’éditeur',binding:'Liaison',text:'Texte',next:'Autres résultats',partial:'Recherche incomplète : fichiers ignorés ou limite atteinte.',error:'Échec de la recherche',language:'Langue'}
};
export function mountEntityUsage(parent){
 let locale=['de','en','fr'].includes(document.documentElement.lang)?document.documentElement.lang:'en';
 const node=(tag,text)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el;};
 function open(initial=''){
  const t=words[locale],dialog=node('dialog');dialog.className='studio-dialog entity-usage-dialog';dialog.setAttribute('data-widget-locale',locale);
  const header=node('header');header.append(node('strong',t.title));
  const language=node('select');language.setAttribute('aria-label',t.language);for(const code of Object.keys(words)){const option=node('option',code.toUpperCase());option.value=code;language.append(option);}language.value=locale;header.append(language);
  const close=node('button',t.close);close.type='button';close.onclick=()=>dialog.close();header.append(close);dialog.append(header,node('p',t.hint));
  const form=node('form'),label=node('label',t.entity),field=node('input');field.value=initial;field.required=true;field.pattern='[a-z][a-z0-9_]*\\.[a-z0-9_]+';label.append(field);const search=node('button',t.search);search.type='submit';form.append(label,search);dialog.append(form);
  const summary=node('p'),results=node('div'),alert=node('p'),more=node('button',t.next);alert.role='alert';more.type='button';more.hidden=true;dialog.append(summary,results,alert,more);
  let generation=0,query='',offset=0;
  async function run(append=false){
   const current=++generation;if(!append){query=field.value.trim();offset=0;results.replaceChildren();}search.disabled=true;more.disabled=true;alert.textContent='';
   try{const response=await fetch('api/entity-usage?'+new URLSearchParams({entity_id:query,offset,limit:100}));if(!response.ok)throw new Error();const data=await response.json();if(current!==generation||!dialog.open)return;
    summary.textContent=`${query} · ${data.total}`;if(!data.total)results.append(node('p',t.empty));
    for(const hit of data.results){const row=node('article'),link=node('a',`${hit.project_name} / ${hit.page_name||'—'} / ${hit.widget_name||'—'}`);link.href=hit.href;link.target='_blank';link.rel='noopener';link.title=t.open;row.append(link,node('code',hit.path),node('small',t[hit.kind]||t.text));results.append(row);}
    offset+=data.results.length;more.hidden=offset>=data.total||offset>=10000;alert.textContent=data.incomplete||data.skipped.length?t.partial:'';
   }catch{if(current===generation)alert.textContent=t.error;}finally{if(current===generation){search.disabled=false;more.disabled=false;}}
  }
  form.onsubmit=event=>{event.preventDefault();void run();};more.onclick=()=>void run(true);
  language.onchange=()=>{locale=language.value;const value=field.value;dialog.close();open(value);};
  dialog.addEventListener('close',()=>{generation++;dialog.remove();});document.body.append(dialog);dialog.showModal();field.focus();
 }
 const button=node('button',words[locale].title);button.type='button';button.onclick=()=>open();parent.append(button);return {open};
}
