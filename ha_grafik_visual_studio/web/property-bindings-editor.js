import {bindingTargets,OPERATORS,resolvePresentation,validatePresentation,presentationEntityIds,presentationAttributes} from './property-bindings.js';
const labels={
 de:{title:'Eigenschaften verbinden',language:'Sprache',bindings:'Eigenschaftsbindungen',conditions:'Mehrfachbedingungen',preview:'Live-Vorschau',enableBindings:'Bindungen aktivieren',enableConditions:'Mehrfachbedingungen aktivieren',target:'Zieleigenschaft',mode:'Übernahme',direct:'Direkter Wert',number:'Zahl × Faktor + Offset',condition:'Bedingtes Ergebnis',entityId:'Entität',attribute:'Attribut (optional)',pick:'Entität auswählen',factor:'Faktor',offset:'Offset',trueValue:'Ergebnis bei wahr',falseValue:'Ergebnis bei falsch',operator:'Vergleich',value:'Vergleichswert',all:'Alle (UND)',any:'Mindestens eine (ODER)',none:'Keine',group:'Gruppe',addCondition:'Bedingung hinzufügen',addGroup:'Untergruppe hinzufügen',addBinding:'Bindung hinzufügen',remove:'Entfernen',up:'Nach oben',down:'Nach unten',failure:'Bei nicht erfüllter Bedingung',hide:'Ausblenden',disable:'Deaktivieren',refresh:'Werte neu lesen',apply:'Übernehmen',cancel:'Abbrechen',valid:'Wahr',false:'Falsch',unknown:'Nicht verfügbar',keep:'Grundwert bleibt erhalten',error:'Bitte Quellen, Werte, Grenzen und eindeutige Ziele prüfen. Maximal 16 Bindungen, 16 Einträge je Gruppe, vier Gruppenebenen einschließlich der Hauptgruppe und 64 Knoten je Bedingungsbaum.',hint:'Nur Darstellung: keine HA-Aktionen und kein JavaScript. Gespeicherte Grundwerte bleiben erhalten. Bindungen wirken in der Runtime; die Vorschau liest Werte ohne zu speichern.',save:'Übernehmen ändert den Entwurf. Danach speichern oder Auto-Save verwenden. Bestehende Sichtbarkeits- und Gruppenregeln gelten zusätzlich.',limit:'Grenze erreicht',empty:'Noch keine Bindungen.',x:'Position X (px)',y:'Position Y (px)',width:'Breite (px)',height:'Höhe (px)',opacity:'Deckkraft (0–1)',fontSize:'Schriftgröße (px)',borderWidth:'Rahmenbreite (px)',radius:'Eckenradius (px)',textColor:'Textfarbe',backgroundColor:'Hintergrundfarbe',borderColor:'Rahmenfarbe',tooltip:'Tooltip',textContent:'Textinhalt (reiner Text)',contains:'Enthält',available:'Verfügbar',unavailable:'Nicht verfügbar'},
 en:{title:'Bind properties',language:'Language',bindings:'Property bindings',conditions:'Multiple conditions',preview:'Live preview',enableBindings:'Enable bindings',enableConditions:'Enable multiple conditions',target:'Target property',mode:'Value mode',direct:'Direct value',number:'Number × factor + offset',condition:'Conditional result',entityId:'Entity',attribute:'Attribute (optional)',pick:'Select entity',factor:'Factor',offset:'Offset',trueValue:'Result when true',falseValue:'Result when false',operator:'Comparison',value:'Comparison value',all:'All (AND)',any:'At least one (OR)',none:'None',group:'Group',addCondition:'Add condition',addGroup:'Add subgroup',addBinding:'Add binding',remove:'Remove',up:'Move up',down:'Move down',failure:'When condition is not met',hide:'Hide',disable:'Disable',refresh:'Read current values',apply:'Apply',cancel:'Cancel',valid:'True',false:'False',unknown:'Unavailable',keep:'Base value retained',error:'Check sources, values, limits and unique targets. Maximum 16 bindings, 16 entries per group, four group levels including the root group and 64 nodes per condition tree.',hint:'Presentation only: no HA actions or JavaScript. Saved base values are retained. Bindings affect runtime; preview reads values without saving.',save:'Apply changes the draft. Save or use auto-save afterwards. Existing visibility and group rules still apply.',limit:'Limit reached',empty:'No bindings yet.',x:'X position (px)',y:'Y position (px)',width:'Width (px)',height:'Height (px)',opacity:'Opacity (0–1)',fontSize:'Font size (px)',borderWidth:'Border width (px)',radius:'Corner radius (px)',textColor:'Text color',backgroundColor:'Background color',borderColor:'Border color',tooltip:'Tooltip',textContent:'Text content (plain text)',contains:'Contains',available:'Available',unavailable:'Unavailable'},
 fr:{title:'Lier les propriétés',language:'Langue',bindings:'Liaisons de propriétés',conditions:'Conditions multiples',preview:'Aperçu en direct',enableBindings:'Activer les liaisons',enableConditions:'Activer les conditions multiples',target:'Propriété cible',mode:'Mode de valeur',direct:'Valeur directe',number:'Nombre × facteur + décalage',condition:'Résultat conditionnel',entityId:'Entité',attribute:'Attribut (facultatif)',pick:'Choisir une entité',factor:'Facteur',offset:'Décalage',trueValue:'Résultat si vrai',falseValue:'Résultat si faux',operator:'Comparaison',value:'Valeur comparée',all:'Toutes (ET)',any:'Au moins une (OU)',none:'Aucune',group:'Groupe',addCondition:'Ajouter une condition',addGroup:'Ajouter un sous-groupe',addBinding:'Ajouter une liaison',remove:'Retirer',up:'Monter',down:'Descendre',failure:'Si la condition n’est pas remplie',hide:'Masquer',disable:'Désactiver',refresh:'Relire les valeurs actuelles',apply:'Appliquer',cancel:'Annuler',valid:'Vrai',false:'Faux',unknown:'Indisponible',keep:'Valeur de base conservée',error:'Vérifier sources, valeurs, limites et cibles uniques. Maximum 16 liaisons, 16 éléments par groupe, quatre niveaux de groupes, racine comprise et 64 nœuds par arbre.',hint:'Affichage uniquement : aucune commande HA ni JavaScript. Les valeurs de base sont conservées. Les liaisons agissent dans le runtime ; l’aperçu lit sans enregistrer.',save:'Appliquer modifie le brouillon. Enregistrer ensuite ou utiliser l’enregistrement automatique. Les règles existantes de visibilité et de groupes restent actives.',limit:'Limite atteinte',empty:'Aucune liaison.',x:'Position X (px)',y:'Position Y (px)',width:'Largeur (px)',height:'Hauteur (px)',opacity:'Opacité (0–1)',fontSize:'Taille du texte (px)',borderWidth:'Épaisseur de bordure (px)',radius:'Rayon des coins (px)',textColor:'Couleur du texte',backgroundColor:'Couleur de fond',borderColor:'Couleur de bordure',tooltip:'Infobulle',textContent:'Contenu texte (texte brut)',contains:'Contient',available:'Disponible',unavailable:'Indisponible'},
};
labels.de.disabled='Deaktiviert';labels.en.disabled='Disabled';labels.fr.disabled='Désactivé';
export const propertyText=(key,language='de')=>(labels[language]||labels.en)[key]||key;
const leaf=()=>({entityId:'',attribute:'',operator:'==',value:'on'});
const group=()=>({mode:'all',items:[leaf()]});
export function openPropertyBindings(api){
 const widget=api.widget,draft=structuredClone(widget.presentationRules&&typeof widget.presentationRules==='object'&&!Array.isArray(widget.presentationRules)?widget.presentationRules:{});
 draft.bindings=Array.isArray(draft.bindings)?draft.bindings:[];draft.conditions??=group();draft.failure??='hide';
 let locale=Object.hasOwn(labels,document.documentElement.lang)?document.documentElement.lang:'en',tab='bindings',states=api.states(),errorText='',serial=0,busy=false;
 const dialog=document.createElement('dialog');dialog.className='property-binding-dialog';
 const node=(tag,text='')=>{const el=document.createElement(tag);el.textContent=text;return el;};
 const t=key=>propertyText(key,locale);
 const button=(parent,key,action)=>{const el=node('button',t(key));el.type='button';el.onclick=action;parent.append(el);return el;};
 function input(parent,key,model,prop,type='text',options=null){
  const label=node('label',t(key)),el=node(options?'select':'input');el.setAttribute('aria-label',t(key));
  if(options)for(const value of options){const option=node('option',t(value));option.value=value;el.append(option);}
  else{el.type=type;if(type==='number')el.step='any';else if(type==='text')el.maxLength=prop==='entityId'?255:prop==='attribute'?128:2048;}
  if(type==='checkbox')el.checked=model[prop]===true;else el.value=model[prop]??'';
  el.addEventListener(type==='checkbox'||options?'change':'input',()=>{model[prop]=type==='checkbox'?el.checked:el.value;if(options)render();});
  label.append(el);parent.append(label);return el;
 }
 function source(parent,model){
  const row=node('div');row.className='binding-source';const entity=input(row,'entityId',model,'entityId');button(row,'pick',()=>api.pick(entity));parent.append(row);
  const attr=input(parent,'attribute',model,'attribute'),list=node('datalist');list.id=`presentation-attributes-${Date.now()}-${++serial}`;
  for(const name of Object.keys(states[model.entityId]?.attributes||{})){const option=node('option');option.value=name;list.append(option);}attr.setAttribute('list',list.id);parent.append(list);
 }
 function conditionEditor(parent,model,depth=0,budget={left:64}){
  if(--budget.left<0||depth>4||!model||typeof model!=='object'||!Array.isArray(model.items)){parent.append(node('p',t('error')));return;}
  const box=node('fieldset');box.className='binding-condition';box.append(node('legend',`${t('group')} ${depth+1}`));input(box,'mode',model,'mode','text',['all','any','none']);
  model.items.slice(0,16).forEach((item,index)=>{
   if(budget.left<=0||!item||typeof item!=='object'){box.append(node('p',t('error')));return;}
   const row=node('div');row.className='binding-condition-row';
   if(Array.isArray(item.items))conditionEditor(row,item,depth+1,budget);
   else{budget.left--;source(row,item);input(row,'operator',item,'operator','text',OPERATORS);if(!['available','unavailable'].includes(item.operator))input(row,'value',item,'value');}
   const actions=node('div');actions.className='binding-actions';
   const up=button(actions,'up',()=>{[model.items[index-1],model.items[index]]=[item,model.items[index-1]];render();});up.disabled=index===0;
   const down=button(actions,'down',()=>{[model.items[index+1],model.items[index]]=[item,model.items[index+1]];render();});down.disabled=index===model.items.length-1;
   button(actions,'remove',()=>{model.items.splice(index,1);render();});row.append(actions);box.append(row);
  });
  const actions=node('div');actions.className='binding-actions';
  for(const [key,factory]of [['addCondition',leaf],['addGroup',group]]){const add=button(actions,key,()=>{model.items.push(factory());render();});add.disabled=model.items.length>=16||key==='addGroup'&&depth>=3;}
  box.append(actions);parent.append(box);
 }
 function render(){
  dialog.replaceChildren();dialog.dataset.widgetLocale=locale;
  const head=node('header');head.append(node('strong',`${t('title')} · ${widget.name||widget.id}`));const lang=node('select');lang.setAttribute('aria-label',t('language'));
  for(const id of Object.keys(labels)){const option=node('option',id.toUpperCase());option.value=id;lang.append(option);}lang.value=locale;lang.onchange=()=>{locale=lang.value;render();};head.append(lang);dialog.append(head);
  const nav=node('nav');for(const id of ['bindings','conditions','preview']){const el=button(nav,id,()=>{tab=id;errorText='';render();});el.setAttribute('aria-pressed',String(tab===id));}dialog.append(nav);
  const body=node('section');body.className='binding-body';body.append(node('p',t('hint')));
  if(tab==='bindings'){
   input(body,'enableBindings',draft,'bindingsEnabled','checkbox');
   draft.bindings.slice(0,16).forEach((row,index)=>{
    if(!row||typeof row!=='object'){const invalid=node('div',t('error'));button(invalid,'remove',()=>{draft.bindings.splice(index,1);render();});body.append(invalid);return;}
    const box=node('fieldset');box.append(node('legend',`${index+1} · ${t(row.target)}`));input(box,'target',row,'target','text',bindingTargets(widget));input(box,'mode',row,'mode','text',['direct','number','condition']);
    if(row.mode==='condition'){row.when??=group();conditionEditor(box,row.when);input(box,'trueValue',row,'trueValue');input(box,'falseValue',row,'falseValue');}
    else{source(box,row);if(row.mode==='number'){input(box,'factor',row,'factor','number');input(box,'offset',row,'offset','number');}}
    button(box,'remove',()=>{draft.bindings.splice(index,1);render();});body.append(box);
   });
   const add=button(body,'addBinding',()=>{draft.bindings.push({target:bindingTargets(widget).includes('opacity')?'opacity':bindingTargets(widget)[0],mode:'direct',entityId:'',attribute:'',factor:1,offset:0,trueValue:'1',falseValue:'0'});render();});add.disabled=draft.bindings.length>=16;
  }else if(tab==='conditions'){
   input(body,'enableConditions',draft,'conditionsEnabled','checkbox');input(body,'failure',draft,'failure','text',['hide','disable']);conditionEditor(body,draft.conditions);
  }else{
   const refresh=button(body,'refresh',async()=>{if(busy)return;busy=true;refresh.disabled=true;try{states=await api.fetch(presentationEntityIds({...widget,presentationRules:draft}),presentationAttributes({...widget,presentationRules:draft}));errorText='';}catch{errorText=t('unknown');}finally{busy=false;if(dialog.open)render();}});refresh.disabled=busy;
   const result=resolvePresentation({...widget,presentationRules:draft},states);body.append(node('p',`${t('conditions')}: ${t(draft.conditionsEnabled===true?result.condition.valid?result.condition.match?'valid':'false':'unknown':'disabled')}`));
   if(!result.rows.length)body.append(node('p',draft.bindingsEnabled===true?t('empty'):t('disabled')));
   for(const row of result.rows)body.append(node('p',`${t(row.target)} → ${row.valid?String(row.value):`${t('unknown')} · ${t('keep')}`}`));
  }
  body.append(node('p',t('save')));const error=node('p',errorText);error.className='binding-error';error.setAttribute('role','alert');body.append(error);dialog.append(body);
  const footer=node('footer');button(footer,'cancel',()=>dialog.close());button(footer,'apply',()=>{
   if([...dialog.querySelectorAll('input')].some(el=>!el.reportValidity()))return;
   try{validatePresentation(widget,draft);}catch{errorText=t('error');render();return;}
   api.apply(draft);dialog.close();
  });dialog.append(footer);
 }
 render();document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();return dialog;
}
