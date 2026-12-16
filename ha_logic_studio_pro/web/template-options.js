export const optionMessages={
 de:{title:'Template-Optionen',entity:'Einzelne Entität',shared:'Gemeinsamer Template-Block',scope:'Diese gemeinsamen Einstellungen gelten für alle Entitäten dieses Blocks:',warning:'Trigger und Aktionen können nach dem Speichern und Neuladen in HA laufen. Der Editor selbst führt sie nicht aus. Trigger-Variablen erlauben nur eingeschränkte Templates und werden beim Laden ausgewertet.',confirm:'Gemeinsame Änderung für alle angezeigten Entitäten bestätigen',attributes:'Attribute',delay_on:'Verzögerung Ein',delay_off:'Verzögerung Aus',last_reset:'Letzte Rücksetzung · last_reset',stateClass:'Zustandsklasse',resetHelp:'last_reset ist nur für Sensoren mit state_class: total erlaubt. Einheit und numerischen Zustand passend wählen; bestehende Statistiken werden nicht gelöscht.',durationHelp:'Sekunden als Zahl, HH:MM:SS als Text oder eine Dauer als Objekt. Jinja bleibt Text.',triggers:'Auslöser',conditions:'Bedingungen',actions:'Aktionen',variables:'Variablen',trigger_variables:'Trigger-Variablen',enabled:'Verwenden',add:'Eintrag hinzufügen',addField:'Feld hinzufügen',key:'Schlüssel',value:'Wert',type:'Datentyp',text:'Text / Jinja',number:'Zahl',boolean:'Logikwert',object:'Objekt',array:'Liste',null:'Leerwert',remove:'Eintrag entfernen',up:'Nach oben',down:'Nach unten',duplicate:'Schlüssel muss eindeutig und nicht leer sein.',invalid:'Ungültiger Wert',unsupported:'Weitere gemeinsame Optionen bleiben unverändert im YAML erhalten.',close:'Schließen',item:'Eintrag',newKey:'neues_feld',newVariable:'neue_variable',newAttribute:'neues_attribut'},
 en:{title:'Template options',entity:'Individual entity',shared:'Shared template block',scope:'These shared settings apply to every entity in this block:',warning:'Triggers and actions may run in HA after saving and reloading. The editor never executes them. Trigger variables use limited templates and are evaluated when loaded.',confirm:'Confirm shared changes for all listed entities',attributes:'Attributes',delay_on:'On delay',delay_off:'Off delay',last_reset:'Last reset · last_reset',stateClass:'State class',resetHelp:'last_reset requires a sensor with state_class: total. Choose matching units and a numeric state; existing statistics are not deleted.',durationHelp:'Seconds as a number, HH:MM:SS as text or a duration object. Jinja stays text.',triggers:'Triggers',conditions:'Conditions',actions:'Actions',variables:'Variables',trigger_variables:'Trigger variables',enabled:'Use',add:'Add entry',addField:'Add field',key:'Key',value:'Value',type:'Data type',text:'Text / Jinja',number:'Number',boolean:'Boolean',object:'Object',array:'List',null:'Null',remove:'Remove entry',up:'Move up',down:'Move down',duplicate:'Key must be unique and nonempty.',invalid:'Invalid value',unsupported:'Other shared options are preserved unchanged in YAML.',close:'Close',item:'Entry',newKey:'new_field',newVariable:'new_variable',newAttribute:'new_attribute'},
 fr:{title:'Options du template',entity:'Entité individuelle',shared:'Bloc template partagé',scope:'Ces réglages communs concernent toutes les entités de ce bloc :',warning:'Déclencheurs et actions peuvent fonctionner dans HA après enregistrement et rechargement. L’éditeur ne les exécute jamais. Les variables de déclencheur utilisent des templates limités et sont évaluées au chargement.',confirm:'Confirmer les changements communs pour toutes les entités listées',attributes:'Attributs',delay_on:'Délai avant activation',delay_off:'Délai avant désactivation',last_reset:'Dernière remise à zéro · last_reset',stateClass:'Classe d’état',resetHelp:'last_reset exige un capteur avec state_class: total. Choisir une unité adaptée et un état numérique ; aucune statistique existante supprimée.',durationHelp:'Secondes comme nombre, HH:MM:SS comme texte ou durée comme objet. Jinja reste du texte.',triggers:'Déclencheurs',conditions:'Conditions',actions:'Actions',variables:'Variables',trigger_variables:'Variables de déclencheur',enabled:'Utiliser',add:'Ajouter une entrée',addField:'Ajouter un champ',key:'Clé',value:'Valeur',type:'Type de données',text:'Texte / Jinja',number:'Nombre',boolean:'Booléen',object:'Objet',array:'Liste',null:'Valeur nulle',remove:'Supprimer l’entrée',up:'Monter',down:'Descendre',duplicate:'La clé doit être unique et non vide.',invalid:'Valeur invalide',unsupported:'Les autres options communes restent inchangées dans le YAML.',close:'Fermer',item:'Entrée',newKey:'nouveau_champ',newVariable:'nouvelle_variable',newAttribute:'nouvel_attribut'}
};
const make=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
const copy=value=>structuredClone(value);
export const sharedKeys=['triggers','conditions','actions','variables','trigger_variables'];
export function optionDefault(key,kind){
 if(key==='triggers')return kind==='event'?{trigger:kind,event_type:'replace_me'}:kind==='homeassistant'?{trigger:kind,event:'start'}:kind==='time'?{trigger:kind,at:'12:00:00'}:kind==='time_pattern'?{trigger:kind,minutes:'/5'}:kind==='template'?{trigger:kind,value_template:'{{ false }}'}:kind==='numeric_state'?{trigger:kind,entity_id:'sensor.replace_me',above:0}:{trigger:'state',entity_id:'sensor.replace_me'};
 if(key==='conditions')return ['and','or','not'].includes(kind)?{condition:kind,conditions:[]}:kind==='template'?{condition:kind,value_template:'{{ true }}'}:kind==='numeric_state'?{condition:kind,entity_id:'sensor.replace_me',above:0}:{condition:'state',entity_id:'binary_sensor.replace_me',state:'on'};
 return kind==='variables'?{variables:{value:'{{ 0 }}'}}:kind==='delay'?{delay:{seconds:1}}:kind==='event'?{event:'replace_me',event_data:{}}:kind==='choose'?{choose:[],default:[]}:kind==='repeat'?{repeat:{count:1,sequence:[]}}:kind==='if'?{if:[],then:[],else:[]}:kind==='wait_template'?{wait_template:'{{ true }}',timeout:'00:00:10'}:kind==='stop'?{stop:''}:{action:'replace_me.action',target:{entity_id:'sensor.replace_me'},data:{}};
}
const kinds={triggers:['state','numeric_state','event','time','time_pattern','homeassistant','template'],conditions:['state','numeric_state','template','and','or','not'],actions:['action','variables','delay','event','choose','repeat','if','wait_template','stop']};
export function renderTemplateOptions(root,draft,{locale='de',change,report=()=>{}}){
 const t=optionMessages[locale]||optionMessages.en;
 const state={config:copy(draft.config),shared:copy(draft.shared||{}),sharedConfirmed:false};
 root.replaceChildren();root.classList.add('template-option-editor');
 const safe=fn=>()=>{try{fn();}catch(e){report(e.message,true);}};
 let confirmation;
 const emit=shared=>{if(shared){state.sharedConfirmed=false;if(confirmation)confirmation.checked=false;}change(copy(state));};
 const button=(caption,fn)=>{const b=make('button',caption);b.type='button';b.onclick=safe(fn);return b;};
 const select=(options,current,callback,label)=>{const s=make('select');s.setAttribute('aria-label',label);for(const [v,title]of options){const o=make('option',title);o.value=v;s.append(o);}s.value=current;s.onchange=safe(()=>callback(s.value));return s;};
 function valueEditor(value,update,label,hideAdd=false){
  const box=make('div');box.className='option-value';
  let current=copy(value),type=current===null?'null':Array.isArray(current)?'array':typeof current;
  const paint=()=>{
   box.replaceChildren();const body=make('div');body.className='option-value-body';
   const typeSelect=select([['string',t.text],['number',t.number],['boolean',t.boolean],['object',t.object],['array',t.array],['null',t.null]],type,next=>{type=next;current={string:'',number:0,boolean:false,object:{},array:[],null:null}[type];update(copy(current));paint();},label+' · '+t.type);
   box.append(typeSelect,body);
   if(type==='object'||type==='array'){
    const array=type==='array';
    for(const key of Object.keys(current)){
     const row=make('div');row.className='option-row';
     if(!array){const name=make('input');name.value=key;name.setAttribute('aria-label',label+' · '+t.key+' '+key);name.onchange=safe(()=>{const next=name.value.trim();if(!next||next!==key&&Object.hasOwn(current,next)){name.value=key;throw Error(t.duplicate);}current=Object.fromEntries(Object.entries(current).map(([k,v])=>[k===key?next:k,v]));update(copy(current));paint();});row.append(name);}
     else row.append(make('strong',t.item+' '+(Number(key)+1)));
     row.append(valueEditor(current[key],next=>{current[key]=next;update(copy(current));},label+' · '+key));
     const actions=make('div');actions.className='option-row-actions';
     if(array)for(const [caption,offset]of [[t.up,-1],[t.down,1]]){const b=button(caption,()=>{const index=Number(key),other=index+offset;if(other<0||other>=current.length)return;[current[index],current[other]]=[current[other],current[index]];update(copy(current));paint();});b.disabled=Number(key)+offset<0||Number(key)+offset>=current.length;actions.append(b);}
     actions.append(button(t.remove,()=>{if(array)current.splice(Number(key),1);else delete current[key];update(copy(current));paint();}));row.append(actions);body.append(row);
    }
    if(!hideAdd)body.append(button(array?t.add:t.addField,()=>{if(array)current.push('');else{let key=t.newKey,index=1;while(Object.hasOwn(current,key))key=t.newKey+'_'+index++;current[key]='';}update(copy(current));paint();}));
   }else if(type!=='null'){
    const input=type==='boolean'?select([['false','false'],['true','true']],String(current),v=>{current=v==='true';update(current);},label):make(type==='string'?'textarea':'input');
    if(type!=='boolean'){if(type==='number'){input.type='number';input.step='any';}input.value=current;input.setAttribute('aria-label',label);input.onchange=safe(()=>{const next=type==='number'?Number(input.value):input.value;if(type==='number'&&!Number.isFinite(next))throw Error(t.invalid);current=next;update(current);});}body.append(input);
   }
  };paint();return box;
 }
 function section(parent,object,key,caption,initial,shared){
  const panel=make('details');panel.open=key==='attributes';panel.append(make('summary',caption));
  const group=make('fieldset');group.dataset.option=key;group.setAttribute('aria-label',caption);panel.append(group);
  const enabled=make('input');enabled.type='checkbox';enabled.checked=Object.hasOwn(object,key);enabled.setAttribute('aria-label',caption+' · '+t.enabled);const label=make('label',t.enabled);label.prepend(enabled);group.append(label);
  const content=make('div');group.append(content);
  const paint=()=>{content.replaceChildren();content.hidden=!Object.hasOwn(object,key);if(content.hidden)return;content.append(valueEditor(object[key],value=>{object[key]=value;emit(shared);},caption,shared&&Boolean(kinds[captionKey(key)])));
   if(shared&&kinds[captionKey(key)]&&Array.isArray(object[key])){const choices=kinds[captionKey(key)],choice=select(choices.map(k=>[k,k]),choices[0],()=>{},caption+' · '+t.item+' · '+t.type);const row=make('div');row.className='option-add';row.append(choice,button(t.add,()=>{object[key].push(optionDefault(captionKey(key),choice.value));emit(true);paint();}));content.append(row);}
  };
  enabled.onchange=safe(()=>{if(enabled.checked)object[key]=copy(initial);else delete object[key];emit(shared);paint();});paint();parent.append(panel);
 }
 const captionKey=key=>({trigger:'triggers',condition:'conditions',action:'actions'}[key]||key);
 const entity=make('section');entity.append(make('h3',t.entity));section(entity,state.config,'attributes',t.attributes,{},false);
 if(draft.domain==='binary_sensor'){entity.append(make('p',t.durationHelp));for(const key of ['delay_on','delay_off'])section(entity,state.config,key,t[key],0,false);}
 if(draft.domain==='sensor'){
  const label=make('label',t.stateClass);label.append(select([['','—'],['measurement','measurement'],['total','total'],['total_increasing','total_increasing']],state.config.state_class||'',v=>{if(v)state.config.state_class=v;else delete state.config.state_class;emit(false);},t.stateClass));entity.append(label,make('p',t.resetHelp));section(entity,state.config,'last_reset',t.last_reset,'{{ today_at().isoformat() }}',false);
 }
 root.append(entity);
 const shared=make('section');shared.append(make('h3',t.shared),make('p',t.scope));const names=make('ul');for(const name of draft.sharedEntities?.length?draft.sharedEntities:[draft.config.name])names.append(make('li',name));shared.append(names,make('p',t.warning),make('p',t.unsupported));
 for(const plural of sharedKeys){const singular={triggers:'trigger',conditions:'condition',actions:'action'}[plural],key=singular&&Object.hasOwn(state.shared,singular)&&!Object.hasOwn(state.shared,plural)?singular:plural;section(shared,state.shared,key,t[plural],['variables','trigger_variables'].includes(plural)?{}:[],true);}
 confirmation=make('input');confirmation.type='checkbox';confirmation.setAttribute('aria-label',t.confirm);confirmation.onchange=()=>{state.sharedConfirmed=confirmation.checked;change(copy(state));};const label=make('label',t.confirm);label.prepend(confirmation);shared.append(label);root.append(shared);
 if(draft.readOnly){for(const input of root.querySelectorAll('input,select,textarea,button'))input.disabled=true;}
 if(draft.sharedEditable===false){for(const input of shared.querySelectorAll('input,select,textarea,button'))input.disabled=true;}
 return state;
}
