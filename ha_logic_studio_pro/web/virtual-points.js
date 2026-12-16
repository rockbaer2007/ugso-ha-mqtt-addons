import {helperSpec,helperIssue,helperDomains,provisionHelper} from './iobroker-create-state.js';

const entityId=id=>typeof id==='string'&&/^[a-z][a-z0-9_]*\.[a-z0-9_]+$/.test(id);
const virtualId=id=>typeof id==='string'&&/^(?:0_userdata\.0|javascript\.\d+)\.[^.\s]+(?:\.[^.\s]+)*$/.test(id)&&id.length<=512;
const restrictions={iob_create_state:helperDomains,iob_update:helperDomains,iob_control:['light','switch','input_boolean','fan','input_number','input_text'],iob_toggle:['light','switch','input_boolean','fan']};
export function visitBlocks(snapshot,callback) {
  let count=0;
  function walk(block,disabled=false,depth=0){
    if(!block)return;if(++count>2000||depth>100)throw Error('Virtual point workspace too large');
    const inactive=disabled||Boolean(block.disabledReasons?.length)||block.enabled===false;
    callback(block,inactive);
    for(const input of Object.values(block.inputs??{}))walk(input.block??input.shadow,inactive,depth+1);
    // A disabled statement does not disable its next sibling.
    walk(block.next?.block,disabled,depth+1);
  }
  for(const block of snapshot?.blocks?.blocks??[])walk(block);
}
export function virtualPoints(snapshot,states={}) {
  const points=new Map();
  visitBlocks(snapshot,(block,inactive)=>{
    const meta=block.extraState??{};
    const sources=typeof meta.source==='string'?[[meta.source,'ENTITY']]:Array.isArray(meta.sources)?meta.sources.map((s,i)=>[s,'TARGET'+i]):[];
    for(const[source,field]of sources){
      if(!virtualId(source))continue;
      if(!points.has(source))points.set(source,{id:source,name:source.split('.').at(-1),refs:[],spec:undefined});
      const point=points.get(source),domains=block.type==='iob_direct'&&field==='TARGET1'?helperDomains:restrictions[block.type];
      point.refs.push({block,field,inactive,domains});
      if(block.type==='iob_create_state'){
        const issue=helperIssue(block);
        if(!point.issue||issue&&issue!=='json-text')point.issue=issue;
        if(point.issue&&point.issue!=='json-text')point.invalidDefinition=true;
        const spec=helperSpec(block,source.replace(/^0_userdata\.0\./,'').replaceAll('.',' ').slice(0,100));
        try{const common=block.inputs?.COMMON?.block??block.inputs?.COMMON?.shadow;if(common?.type==='text'){const name=JSON.parse(common.fields.TEXT).name;if(typeof name==='string'&&name.trim()){point.name=name.slice(0,100);if(spec)spec.name=point.name;}}}catch{/* optional metadata is not executable */}
        if(spec&&point.spec&&JSON.stringify(spec)!==JSON.stringify(point.spec))point.definitionConflict=true;
        if(spec)point.spec??=spec;
      }
    }
  });
  for(const point of points.values()){
    const targets=[...new Set(point.refs.map(r=>r.block.fields?.[r.field]).filter(entityId))];
    point.entity=targets.length===1?targets[0]:'';point.conflict=targets.length>1;
    point.inactive=point.refs.every(r=>r.inactive);
    const domains=point.refs.map(r=>r.domains).filter(Boolean);
    if(point.issue)domains.push(['input_text']);
    if(point.spec)domains.push([point.spec.domain]);
    point.domains=domains.length?domains[0].filter(d=>domains.every(row=>row.includes(d))):undefined;
    const state=point.entity?states[point.entity]:undefined;
    point.value=state&&Object.hasOwn(state,'state')?state.state:undefined;
    point.type=point.issue?'JSON → input_text':point.spec?({input_boolean:'boolean',input_number:'number',input_text:'string'})[point.spec.domain]:point.entity?({input_boolean:'boolean',input_number:'number',input_text:'string'})[point.entity.split('.')[0]]:undefined;
    point.incompatible=Boolean(point.entity&&point.domains&&!point.domains.includes(point.entity.split('.')[0]));
    point.writable=Boolean(point.domains?.length!==0);
  }
  return [...points.values()].sort((a,b)=>a.id.localeCompare(b.id));
}
export function setVirtualMapping(snapshot,source,entity) {
  const point=virtualPoints(snapshot).find(p=>p.id===source);
  if(!point||!entityId(entity)||point.domains&&!point.domains.includes(entity.split('.')[0]))throw Error('Incompatible virtual point mapping');
  for(const ref of point.refs)(ref.block.fields??={})[ref.field]=entity;
  return point.refs.length;
}
export function applyWorkspaceMapping(workspace,B,source,entity,domains) {
  if(!virtualId(source)||!entityId(entity)||domains&&!domains.includes(entity.split('.')[0]))throw Error('Incompatible virtual point mapping');
  const changes=[];
  for(const block of workspace.getAllBlocks(false)){
    if(block.ioBrokerSource===source&&block.getField('ENTITY'))changes.push([block,'ENTITY']);
    (block.ioBrokerSources??[]).forEach((id,index)=>{if(id===source&&block.getField('TARGET'+index))changes.push([block,'TARGET'+index]);});
  }
  if(!changes.length)throw Error('No matching virtual point block');
  const old=changes.map(([b,field])=>b.getFieldValue(field)),group=B.Events.getGroup();
  B.Events.setGroup(true);
  try{
    for(const[b,field]of changes){b.setFieldValue(entity,field);if(b.getFieldValue(field)!==entity)throw Error('Mapping rejected by block');}
  }catch(error){changes.forEach(([b,field],i)=>b.setFieldValue(old[i],field));throw error;}
  finally{B.Events.setGroup(group);}
  return changes.length;
}

const messages={
 de:['Virtuelle Datenpunkte','Suchen: Name, ID oder HA-Entität','Aktualisieren','Alle aufklappen','Alle zuklappen','Nur offene Zuordnungen','Keine virtuellen Datenpunkte in diesem Projekt.','Name / ioBroker-ID','Typ','Aktueller HA-Wert','HA-Zuordnung','Nicht zugeordnet','Widersprüchliche Zuordnung','Inaktiv','Zuordnen','Helfer anlegen','Helfername','Anlegen bestätigen','Startwert','Unbekannt','HA nicht verbunden. Werte und Helferanlage sind nicht verfügbar.','Änderungen werden erst mit dem Projekt gespeichert. Angelegte HA-Helfer bleiben auch nach Schließen des Dialogs erhalten. Runtime-Freigaben werden nicht erweitert.','Nicht kompatible Zieltypen','Helfer angelegt; Startwert muss in HA gesetzt werden.','Helfer angelegt','Fehler','Schließen','Doppelte, unterschiedliche Definitionen – zuerst Blöcke prüfen.'],
 en:['Virtual data points','Search: name, ID or HA entity','Refresh','Expand all','Collapse all','Unmapped points only','No virtual data points in this project.','Name / ioBroker ID','Type','Current HA value','HA mapping','Unmapped','Conflicting mapping','Inactive','Map','Create helper','Helper name','Confirm creation','Initial value','Unknown','HA is not connected. Values and helper creation are unavailable.','Save the project to retain mapping changes. Created HA helpers remain after closing this dialog. Runtime permissions are not expanded.','Incompatible target types','Helper created; set its initial value in HA.','Helper created','Error','Close','Conflicting definitions: review the blocks first.'],
 fr:['Points de données virtuels','Rechercher : nom, ID ou entité HA','Actualiser','Tout développer','Tout réduire','Associations manquantes uniquement','Aucun point de données virtuel dans ce projet.','Nom / ID ioBroker','Type','Valeur HA actuelle','Association HA','Non associé','Association contradictoire','Inactif','Associer','Créer un assistant','Nom de l’assistant','Confirmer la création','Valeur initiale','Inconnu','HA déconnecté. Valeurs et création d’assistants indisponibles.','Enregistrer le projet pour conserver les associations. Les assistants créés restent après fermeture. Les autorisations d’exécution ne sont pas étendues.','Types de cible incompatibles','Assistant créé ; définir sa valeur initiale dans HA.','Assistant créé','Erreur','Fermer','Définitions contradictoires : vérifier les blocs.'],
};
export const jsonMessages={
 de:{'json-text':'JSON als Texthelfer (max. 255 Zeichen). Objekte vor dem Schreiben in JSON-Text umwandeln; gelesenen Text bei Bedarf als JSON parsen. Keine automatische Typumwandlung oder neue Freigabe.', 'invalid-json':'Ungültiger oder fehlender JSON-Startwert: keine automatische Helferanlage. JSON korrigieren oder manuell zuordnen.', 'json-too-long':'JSON überschreitet kompakt 255 Zeichen: keine Texthelfer-Anlage. Für größere Daten MQTT/Attribute oder eine externe Speicherung verwenden; keine automatische Übernahme.'},
 en:{'json-text':'JSON as a text helper (max. 255 characters). Serialize objects before writing; parse read text as JSON when needed. No automatic conversion or permission change.', 'invalid-json':'Invalid or missing initial JSON: automatic helper creation unavailable. Correct the JSON or map manually.', 'json-too-long':'Compact JSON exceeds 255 characters: no text helper creation. Use MQTT/attributes or external storage for larger data; no automatic transfer.'},
 fr:{'json-text':'JSON dans un assistant texte (255 caractères max.). Sérialiser les objets avant écriture ; analyser le texte lu comme JSON si nécessaire. Aucune conversion automatique ni autorisation supplémentaire.', 'invalid-json':'JSON initial invalide ou absent : création automatique indisponible. Corriger le JSON ou associer manuellement.', 'json-too-long':'Le JSON compact dépasse 255 caractères : pas de création d’assistant texte. Utiliser MQTT/attributs ou un stockage externe pour les données volumineuses ; aucun transfert automatique.'},
};
export function openVirtualPoints({locale='en',snapshot,states=()=>({}),hass,assign,pick,dialog}) {
  const m=messages[locale]??messages.en;
  const node=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=String(text);return e;};
  const root=node('div');root.className='virtual-points';root.dataset.userText='';
  const bar=node('div');bar.className='virtual-point-tools';
  const search=node('input');search.type='search';search.placeholder=m[1];search.setAttribute('aria-label',m[1]);
  const only=node('input');only.type='checkbox';const label=node('label');label.append(only,node('span',m[5]));
  const status=node('p');status.setAttribute('role','status');
  const tree=node('div');tree.className='virtual-point-tree';
  let open=new Set(),busy=false;
  const button=(caption,fn)=>{const b=node('button',caption);b.type='button';b.onclick=fn;return b;};
  const refresh=button(m[2],()=>render());
  bar.append(search,refresh,button(m[3],()=>{tree.querySelectorAll('details').forEach(e=>{e.open=true;open.add(e.dataset.path);});}),button(m[4],()=>{open.clear();tree.querySelectorAll('details').forEach(e=>{e.open=false;});}),label);
  root.append(bar,node('p',m[21]),status,tree);
  function render(){
    if(busy)return;
    const current=states()??{};const points=virtualPoints(snapshot(),current),query=search.value.trim().toLowerCase();
    const filtered=points.filter(p=>(!only.checked||!p.entity||p.conflict||p.incompatible)&&(!query||[p.id,p.name,p.entity].join(' ').toLowerCase().includes(query)));
    tree.replaceChildren();if(!hass?.states)status.textContent=m[20];
    const header=node('div');header.className='virtual-point-row virtual-point-head';[m[7],m[8],m[9],m[10],m[14]].forEach(text=>header.append(node('strong',text)));tree.append(header);
    if(!filtered.length){tree.append(node('p',points.length?({de:'Keine passenden Datenpunkte für diesen Filter.',en:'No data points match this filter.',fr:'Aucun point ne correspond à ce filtre.'}[locale]??'No data points match this filter.'):m[6]));return;}
    const groups=new Map();
    for(const point of filtered){let group=groups;const parts=point.id.split('.');for(const part of parts.slice(0,-1)){if(!group.has(part))group.set(part,new Map());group=group.get(part);}group.set(parts.at(-1),point);}
    function branch(map,parent,path=''){
      for(const[name,value]of map){const id=path?path+'.'+name:name;
        if(value instanceof Map){const details=node('details');details.dataset.path=id;details.open=Boolean(query)||open.has(id)||(!path);details.append(node('summary',name));details.ontoggle=()=>{details.open?open.add(id):open.delete(id);};branch(value,details,id);parent.append(details);continue;}
        const p=value,row=node('div');row.className='virtual-point-row';row.dataset.source=p.id;
        const title=node('div');title.append(node('strong',p.name),node('code',p.id));
        if(p.inactive)title.append(node('small',m[13]));
        const type=node('div',p.type??m[19]);type.setAttribute('aria-label',m[8]);
        const actual=node('div',p.value===undefined?'—':p.value);actual.setAttribute('aria-label',m[9]);
        if(p.spec&&p.spec.initial!==undefined)actual.append(node('small',m[18]+': '+String(p.spec.initial)));
        const mapping=node('div',p.conflict?m[12]:p.entity||m[11]);mapping.className='virtual-point-mapping';if(!p.entity||p.conflict||p.incompatible)row.dataset.unmapped='';
        if(p.issue)mapping.append(node('small',(jsonMessages[locale]??jsonMessages.en)[p.issue]));
        if(p.incompatible)mapping.append(node('small',m[22]));
        const actions=node('div');actions.className='virtual-point-actions';
        const mapButton=button(m[14],()=>pick({kind:'entity_id',domains:p.domains},p.entity,entity=>{
          if(!entity)return;
          try{assign(p,entity);render();}catch(error){status.textContent=m[25]+': '+error.message;}
        },entity=>entityId(entity)&&(!p.domains||p.domains.includes(entity.split('.')[0]))));
        mapButton.disabled=!p.writable;
        if(!p.writable)mapping.append(node('small',m[22]));
        actions.append(mapButton);
        if(p.definitionConflict)mapping.append(node('small',m[27]));
        if(p.spec&&!p.definitionConflict&&!p.invalidDefinition){
          const create=button(m[15],()=>{
            if(busy)return;
            const form=node('div');form.className='virtual-point-create';
            const input=node('input');input.value=p.spec.name;input.maxLength=100;input.setAttribute('aria-label',m[16]);
            const confirm=button(m[17],async()=>{
              if(busy||!input.value.trim())return;
              if(p.domains&&!p.domains.includes(p.spec.domain))return;
              busy=true;root.querySelectorAll('button,input').forEach(e=>e.disabled=true);
              try{
                const result=await provisionHelper(message=>hass.callWS(message),{...p.spec,name:input.value.trim()});
                assign(p,result.entity);status.textContent=(result.initialized?m[24]:m[23])+' · '+result.entity;
              }catch(error){status.textContent=m[25]+': '+error.message;}
              finally{busy=false;root.querySelectorAll('button,input').forEach(e=>e.disabled=false);render();}
            });
            form.append(node('code',p.spec.domain),input,confirm);actions.replaceChildren(form);input.focus();
          });
          create.disabled=!hass?.user?.is_admin||!hass?.callWS||!p.writable||Boolean(p.entity)||p.conflict;
          actions.append(create);
        }
        row.append(title,type,actual,mapping,actions);parent.append(row);
      }
    }
    branch(groups,tree);
  }
  search.oninput=render;only.onchange=render;
  render();const view=dialog(m[0],root);view.classList.add('virtual-points-dialog');
  const close=view.querySelector(':scope > button:last-child');if(close)close.textContent=m[26];
  view.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
  if(close)close.addEventListener('click',e=>{if(busy){e.stopImmediatePropagation();e.preventDefault();}},{capture:true});
  return view;
}
