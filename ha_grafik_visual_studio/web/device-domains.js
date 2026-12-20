// Native HA feature flags, checked again by the server before dispatch.
import {mediaOptions,repeatModes} from './media-player.js';
export const deviceFeatures={cover:{open_cover:1,close_cover:2,stop_cover:8,position:4},fan:{turn_on:32,turn_off:16,percentage:1},media_player:{media_play:16384,media_pause:1,media_stop:4096,media_next_track:32,media_previous_track:16,volume:4,shuffle:32768,repeat:262144},vacuum:{start:8192,pause:4,stop:8,return_to_base:16},lock:{lock:0,unlock:0}};
export const deviceAttributes=['device_class','current_position','percentage','percentage_step','volume_level','media_title','code_format'];
const kinds={cover:'cover',fan:'fan',media_player:'media',lock:'lock',vacuum:'vacuum'};
export function domainCapability(widget,entry,action){
 const domain=(widget.entityId||'').split('.')[0],a=entry?.attributes||{},flag=deviceFeatures[domain]?.[action];
 if(kinds[domain]!==widget.deviceKind||flag===undefined||!entry||typeof entry.state!=='string'||['unknown','unavailable'].includes(entry.state))return false;
 if(domain==='lock')return !a.code_format&&['locked','unlocked'].includes(entry.state);
 return Number.isInteger(a.supported_features)&&(a.supported_features&flag)===flag;
}
const words={
 en:{Öffnen:'Open',Schließen:'Close',Stopp:'Stop',Position:'Position',Ein:'On',Aus:'Off',Drehzahl:'Speed',Wiedergabe:'Play',Pause:'Pause',Zurück:'Previous',Weiter:'Next',Lautstärke:'Volume',Starten:'Start',Basis:'Return to base',Verriegeln:'Lock',Entriegeln:'Unlock','Schloss wirklich entriegeln?':'Really unlock this lock?',Offen:'Open',Geschlossen:'Closed',Bewegung:'Motion','Keine Bewegung':'No motion',Aktiv:'Active',Inaktiv:'Inactive',Verriegelt:'Locked',Entriegelt:'Unlocked',Verriegelt_wird:'Locking',Entriegelt_wird:'Unlocking',Blockiert:'Jammed',Spielt:'Playing',Pausiert:'Paused',Bereit:'Idle',Reinigt:'Cleaning',Rückkehr:'Returning',Ladestation:'Docked',Fehler:'Error'},
 fr:{Öffnen:'Ouvrir',Schließen:'Fermer',Stopp:'Arrêter',Position:'Position',Ein:'Marche',Aus:'Arrêt',Drehzahl:'Vitesse',Wiedergabe:'Lecture',Pause:'Pause',Zurück:'Précédent',Weiter:'Suivant',Lautstärke:'Volume',Starten:'Démarrer',Basis:'Retour à la base',Verriegeln:'Verrouiller',Entriegeln:'Déverrouiller','Schloss wirklich entriegeln?':'Vraiment déverrouiller cette serrure ?',Offen:'Ouvert',Geschlossen:'Fermé',Bewegung:'Mouvement','Keine Bewegung':'Aucun mouvement',Aktiv:'Actif',Inaktiv:'Inactif',Verriegelt:'Verrouillé',Entriegelt:'Déverrouillé',Verriegelt_wird:'Verrouillage',Entriegelt_wird:'Déverrouillage',Blockiert:'Bloqué',Spielt:'Lecture',Pausiert:'En pause',Bereit:'Au repos',Reinigt:'Nettoyage',Rückkehr:'Retour',Ladestation:'À la base',Fehler:'Erreur'},
};
const mediaWords={en:{Zufallswiedergabe:'Shuffle',Wiederholung:'Repeat','Ein Titel':'One track','Alle Titel':'All tracks',Unbekannt:'Unknown'},fr:{Zufallswiedergabe:'Lecture aléatoire',Wiederholung:'Répétition','Ein Titel':'Un titre','Alle Titel':'Tous les titres',Unbekannt:'Inconnu'}};
export const domainText=(s,locale)=>mediaWords[locale]?.[s]||words[locale]?.[s]||({Verriegelt_wird:'Wird verriegelt',Entriegelt_wird:'Wird entriegelt'}[s]||s);
export function domainState(widget,entry,locale){
 const raw=entry?.state,domain=(widget.entityId||'').split('.')[0];let key;
 if(domain==='binary_sensor'&&['on','off'].includes(raw)){
  const c=entry.attributes?.device_class;
  key=['door','window','opening','garage_door'].includes(c)?(raw==='on'?'Offen':'Geschlossen'):['motion','occupancy','presence'].includes(c)?(raw==='on'?'Bewegung':'Keine Bewegung'):(raw==='on'?'Aktiv':'Inaktiv');
 }else if(['cover','lock','vacuum','media_player'].includes(domain))key={open:'Offen',closed:'Geschlossen',opening:'Öffnen',closing:'Schließen',locked:'Verriegelt',unlocked:'Entriegelt',locking:'Verriegelt_wird',unlocking:'Entriegelt_wird',jammed:'Blockiert',playing:'Spielt',paused:'Pausiert',idle:'Bereit',cleaning:'Reinigt',returning:'Rückkehr',docked:'Ladestation',error:'Fehler'}[raw];
 return key?domainText(key,locale):null;
}
export function appendDomainControls(widget,doc,parent,{entry,allowed,submit,locale='de',confirm=message=>doc.defaultView.confirm(message)}){
 const domain=(widget.entityId||'').split('.')[0],t=s=>domainText(s,locale),bindings=[],media=mediaOptions(widget);
 if(kinds[domain]!==widget.deviceKind)return()=>{};
 const buttons={cover:[['open_cover','Öffnen'],['stop_cover','Stopp'],['close_cover','Schließen']],fan:[['turn_on','Ein'],['turn_off','Aus']],media_player:[['media_play','Wiedergabe'],['media_pause','Pause'],['media_stop','Stopp'],['media_previous_track','Zurück'],['media_next_track','Weiter']],vacuum:[['start','Starten'],['pause','Pause'],['stop','Stopp'],['return_to_base','Basis']],lock:[['lock','Verriegeln'],['unlock','Entriegeln']]};
 const send=(action,value)=>{if(!allowed()||!domainCapability(widget,entry(),action))return;const body={entity_id:widget.entityId,action};if(value!==undefined)body.value=value;if(action==='unlock'){if(!confirm(t('Schloss wirklich entriegeln?')))return;body.confirmed=true;}return submit('device-control',body);};
 const row=doc.createElement('div');row.className='device-command-buttons';parent.append(row);
 for(const [action,label]of buttons[domain]){if(domain==='media_player'&&action==='media_stop'&&!media.stop)continue;const button=doc.createElement('button');button.type='button';button.textContent=t(label);button.onclick=()=>send(action);row.append(button);bindings.push({node:button,action,inRow:true});}
 if(domain==='media_player'&&media.enabled&&media.shuffle){const button=doc.createElement('button');button.type='button';button.textContent=t('Zufallswiedergabe');button.onclick=()=>{const value=entry()?.attributes?.shuffle;if(typeof value==='boolean')return send('shuffle',!value);};row.append(button);bindings.push({node:button,action:'shuffle',mode:'shuffle',inRow:true});}
 if(domain==='media_player'&&media.enabled&&media.repeat){const label=doc.createElement('label'),select=doc.createElement('select');label.textContent=t('Wiederholung');select.setAttribute('aria-label',t('Wiederholung'));const unknown=doc.createElement('option');unknown.value='';unknown.textContent=t('Unbekannt');unknown.disabled=true;select.append(unknown);
  for(const [value,text]of [['off','Aus'],['one','Ein Titel'],['all','Alle Titel']]){const option=doc.createElement('option');option.value=value;option.textContent=t(text);select.append(option);}
  select.onchange=()=>{if(repeatModes.includes(select.value))return send('repeat',select.value);};label.append(select);parent.append(label);bindings.push({node:select,wrapper:label,action:'repeat',mode:'repeat'});
 }
 const sliders={cover:['position','Position','current_position'],fan:['percentage','Drehzahl','percentage'],media_player:['volume','Lautstärke','volume_level']}[domain];
 if(sliders){const [action,text,attr]=sliders,label=doc.createElement('label'),input=doc.createElement('input');label.textContent=t(text);input.type='range';input.min='0';input.max='100';input.step='1';input.setAttribute('aria-label',t(text));input.onchange=()=>{if(input.checkValidity())send(action,Number(input.value));};label.append(input);parent.append(label);bindings.push({node:input,wrapper:label,action,attr});}
 const update=()=>{const current=entry();for(const {node,wrapper=node,action,attr,mode}of bindings){const capable=domainCapability(widget,current,action);wrapper.hidden=!capable;node.disabled=!capable||!allowed();
  if(mode==='shuffle'){const value=current?.attributes?.shuffle;node.setAttribute('aria-pressed',typeof value==='boolean'?String(value):'mixed');if(typeof value!=='boolean')node.disabled=true;}
  else if(mode==='repeat'){if(doc.activeElement!==node){const value=current?.attributes?.repeat;node.value=repeatModes.includes(value)?value:'';}}
  else if(attr&&doc.activeElement!==node){const value=current?.attributes?.[attr];node.value=Number.isFinite(value)?String(Math.max(0,Math.min(100,value*(attr==='volume_level'?100:1)))):'0';}
 }row.hidden=bindings.filter(b=>b.inRow).every(b=>b.node.hidden);};
 update();return update;
}
