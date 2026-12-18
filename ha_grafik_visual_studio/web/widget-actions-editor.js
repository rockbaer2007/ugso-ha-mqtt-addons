import {gestures,validateActions} from './widget-actions.js';
const words={
 de:{title:'HA-Aktionen bearbeiten',enabled:'Gemeinsamen Aktionseditor aktivieren',tap:'Einzelklick / Enter',double:'Doppelklick',hold:'Langes Drücken (800 ms)',none:'Keine Aktion',scene:'Szene aktivieren',script:'Skript starten',script_stop:'Skript stoppen',button:'HA-Taster drücken',input_button:'Helfer-Taster drücken',target:'Zielentität',transition:'Übergang (Sekunden, optional)',variables:'Skriptvariablen (JSON-Objekt, optional)',confirm:'Vor Ausführung bestätigen',apply:'Übernehmen',cancel:'Abbrechen',preview:'Native HA-Aktion · nur Vorschau',hint:'Gilt für dieses Widget. Ohne Aktivierung bleibt die bisherige Bedienung erhalten. Bei Aktivierung ersetzen die Belegungen die bisherige Klick-/Haltefunktion; Nur lesen und gesperrte Bedingungen gelten weiterhin. Übernehmen ändert den Entwurf; danach speichern. Keine Ausführung im Editor.',loading:'Ziele werden gelesen …',error:'Ziel, Aktion und optionale Werte prüfen. Maximal 32 Variablen / 8 KB; Szenenübergang 0–300 s.',offline:'Ziele konnten nicht gelesen werden; vorhandene IDs bleiben erhalten.',sending:'Aktion wird gesendet …',done:'Aktion angenommen',failed:'Aktion fehlgeschlagen; Zustand prüfen, keine automatische Wiederholung.',confirmation:'Diese HA-Aktion ausführen?'},
 en:{title:'Edit HA actions',enabled:'Enable shared action editor',tap:'Single click / Enter',double:'Double click',hold:'Long press (800 ms)',none:'No action',scene:'Activate scene',script:'Start script',script_stop:'Stop script',button:'Press HA button',input_button:'Press helper button',target:'Target entity',transition:'Transition (seconds, optional)',variables:'Script variables (JSON object, optional)',confirm:'Confirm before execution',apply:'Apply',cancel:'Cancel',preview:'Native HA action · preview only',hint:'Applies to this widget. Without activation existing behavior is retained. When enabled these actions replace existing click/hold behavior; read-only and disabled conditions still apply. Apply changes the draft; save afterwards. No execution in the editor.',loading:'Reading targets …',error:'Check target, action and optional values. Maximum 32 variables / 8 KB; scene transition 0–300 s.',offline:'Could not read targets; existing IDs are retained.',sending:'Sending action …',done:'Action accepted',failed:'Action failed; check state, no automatic retry.',confirmation:'Run this HA action?'},
 fr:{title:'Modifier les actions HA',enabled:'Activer l’éditeur d’actions commun',tap:'Clic simple / Entrée',double:'Double clic',hold:'Appui long (800 ms)',none:'Aucune action',scene:'Activer une scène',script:'Démarrer un script',script_stop:'Arrêter un script',button:'Appuyer sur un bouton HA',input_button:'Appuyer sur un bouton auxiliaire',target:'Entité cible',transition:'Transition (secondes, facultatif)',variables:'Variables du script (objet JSON, facultatif)',confirm:'Confirmer avant exécution',apply:'Appliquer',cancel:'Annuler',preview:'Action HA native · aperçu uniquement',hint:'S’applique à ce widget. Sans activation, le fonctionnement existant est conservé. Après activation, ces actions remplacent les clics/appuis existants ; lecture seule et conditions bloquantes restent applicables. Appliquer modifie le brouillon ; enregistrer ensuite. Aucune exécution dans l’éditeur.',loading:'Lecture des cibles …',error:'Vérifiez la cible, l’action et les valeurs facultatives. Maximum 32 variables / 8 Ko ; transition de scène 0–300 s.',offline:'Lecture des cibles impossible ; identifiants existants conservés.',sending:'Envoi de l’action …',done:'Action acceptée',failed:'Échec de l’action ; vérifier l’état, sans nouvelle tentative automatique.',confirmation:'Exécuter cette action HA ?'}
};
export const actionText=(key,locale='de')=>(words[locale]||words.de)[key]||key;
export async function openActionEditor({widget,apply,locale=document.documentElement.lang,fetcher=fetch}) {
  const doc=document,t=key=>actionText(key,locale),dialog=doc.createElement('dialog');dialog.className='studio-dialog action-editor';
  const node=(tag,text='')=>{const el=doc.createElement(tag);el.textContent=text;return el;};
  dialog.append(node('h2',t('title')),node('p',t('hint')));
  const enabled=doc.createElement('input');enabled.type='checkbox';enabled.checked=widget.haActionEnabled===true;
  const enabledLabel=node('label',t('enabled'));enabledLabel.prepend(enabled);dialog.append(enabledLabel);
  const info=node('p',t('loading'));info.setAttribute('role','status');dialog.append(info);
  const draft=structuredClone(widget.haActions||{}),fields=[];
  for(const gesture of gestures){
    const group=node('fieldset'),legend=node('legend',t(gesture));group.append(legend);
    const kind=node('select');for(const key of ['none','scene','script','script_stop','button','input_button']){const opt=node('option',t(key));opt.value=key;kind.append(opt);}kind.value=draft[gesture]?.kind||'none';kind.setAttribute('aria-label',t(gesture));group.append(kind);
    const target=node('select');target.setAttribute('aria-label',t('target')+' · '+t(gesture));group.append(target);
    const transition=node('input');Object.assign(transition,{type:'number',min:'0',max:'300',step:'any',value:draft[gesture]?.transition??''});
    const variables=node('textarea');variables.rows=4;variables.value=draft[gesture]?.variables?JSON.stringify(draft[gesture].variables,null,2):'';
    const confirmed=node('input');confirmed.type='checkbox';confirmed.checked=draft[gesture]?.confirm===true;
    for(const [label,control]of [['transition',transition],['variables',variables],['confirm',confirmed]]){const el=node('label',t(label));el.append(control);group.append(el);}
    const preview=node('pre');preview.setAttribute('aria-label',t('preview'));group.append(preview);dialog.append(group);
    const row={gesture,kind,target,transition,variables,confirmed,preview,initial:draft[gesture]?.entityId||''};fields.push(row);
    const update=()=>{target.disabled=kind.value==='none';transition.parentElement.hidden=kind.value!=='scene';variables.parentElement.hidden=kind.value!=='script';let data={};try{if(kind.value==='script'&&variables.value.trim())data.variables=JSON.parse(variables.value);if(kind.value==='scene'&&transition.value!=='')data.transition=Number(transition.value);preview.textContent=JSON.stringify({action:{scene:'scene.turn_on',script:'script.turn_on',script_stop:'script.turn_off',button:'button.press',input_button:'input_button.press'}[kind.value]||null,target:{entity_id:target.value},data},null,2);}catch{preview.textContent=t('error');}};row.update=update;
    for(const input of [kind,target,variables,transition])input.addEventListener('input',()=>{if(input===kind)populate(row);update();});
  }
  let catalog=[];
  function populate(row){
    const selected=row.target.value||row.initial;row.target.replaceChildren();const blank=node('option','—');blank.value='';row.target.append(blank);
    for(const item of catalog.filter(item=>item.kinds?.includes(row.kind.value))){const opt=node('option',`${item.name} · ${item.entityId}${item.state==='unavailable'?' · unavailable':''}`);opt.value=item.entityId;row.target.append(opt);}
    if(selected&&![...row.target.options].some(o=>o.value===selected)){const opt=node('option',selected);opt.value=selected;row.target.append(opt);}
    row.target.value=selected;row.update();
  }
  const error=node('p');error.setAttribute('role','alert');dialog.append(error);
  const footer=node('footer');for(const key of ['cancel','apply']){const button=node('button',t(key));button.type='button';button.onclick=()=>{
    if(key==='cancel'){dialog.close();return;}
    const actions={};try{
      for(const row of fields){if(row.kind.value==='none')continue;const a={kind:row.kind.value,entityId:row.target.value,confirm:row.confirmed.checked};
        if(row.kind.value==='scene'&&row.transition.value!=='')a.transition=Number(row.transition.value);
        if(row.kind.value==='script'&&row.variables.value.trim())a.variables=JSON.parse(row.variables.value);
        actions[row.gesture]=a;
      }
      if(enabled.checked)validateActions(actions);
    }catch{error.textContent=t('error');return;}
    apply({enabled:enabled.checked,actions});dialog.close();
  };footer.append(button);}dialog.append(footer);
  doc.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();fields.forEach(populate);
  try{const response=await fetcher('api/action-targets');if(!response.ok)throw Error();catalog=(await response.json()).targets||[];fields.forEach(populate);info.textContent='';}catch{info.textContent=t('offline');}
  return dialog;
}
