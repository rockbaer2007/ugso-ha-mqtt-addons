export const INPUT_TYPES=['text','number','time','date','datetime'];
const finite=v=>typeof v==='number'&&Number.isFinite(v);
const configured=v=>v!==undefined&&v!==null&&String(v).trim()!==''&&Number.isFinite(Number(v));
export function inputSpec(w,entry){
 const kind=INPUT_TYPES.includes(w.inputType)?w.inputType:'text',domain=(w.entityId||'').split('.')[0],a=entry?.attributes||{},bound=Boolean(w.entityId);
 let available=!bound||typeof entry?.state==='string'&&!['unknown','unavailable'].includes(entry.state);
 const expected=kind==='number'?'input_number':kind==='text'?'input_text':'input_datetime';
 if(bound&&(domain!==expected||kind==='date'&&(a.has_date!==true||a.has_time!==false)||kind==='time'&&(a.has_time!==true||a.has_date!==false)||kind==='datetime'&&(a.has_date!==true||a.has_time!==true)))available=false;
 const min=Math.max(bound&&kind==='number'?Number(a.min):-1e12,configured(w.inputMin)?Number(w.inputMin):-1e12),max=Math.min(bound&&kind==='number'?Number(a.max):1e12,configured(w.inputMax)?Number(w.inputMax):1e12);
 const helperStep=bound&&kind==='number'?Number(a.step):0,step=configured(w.inputStep)?Number(w.inputStep):helperStep||1;
 if(kind==='number'&&(!finite(min)||!finite(max)||min>max||!finite(step)||step<=0||bound&&(!finite(helperStep)||helperStep<=0)))available=false;
 return {kind,bound,available,min,max,step,helperStep,base:bound?Number(a.min):0,maxLength:Math.min(255,finite(a.max)&&kind==='text'?a.max:255,configured(w.inputMaxLength)&&Number(w.inputMaxLength)>0?Number(w.inputMaxLength):255),minLength:kind==='text'&&finite(a.min)?a.min:0,password:kind==='text'&&a.mode==='password'};
}
export function inputSubmission(w,entry,raw){
 const spec=inputSpec(w,entry);if(!spec.available||typeof raw!=='string')return {valid:false};
 if(spec.kind==='number'){
  if(!/^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(raw.trim()))return {valid:false};let value=Number(raw.replace(',','.'));
  if(configured(w.inputDecimals))value=Number(value.toFixed(Math.max(0,Math.min(8,Math.trunc(Number(w.inputDecimals))))));
  const q=(value-spec.base)/(spec.helperStep||spec.step);
  return {valid:finite(value)&&value>=spec.min&&value<=spec.max&&Math.abs(q-Math.round(q))<1e-8,value};
 }
 if(spec.kind==='text')return {valid:raw.length>=spec.minLength&&raw.length<=spec.maxLength,value:raw};
 const patterns={date:/^\d{4}-\d{2}-\d{2}$/,time:/^\d{2}:\d{2}(?::\d{2})?$/,datetime:/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/};
 let valid=patterns[spec.kind].test(raw);
 if(valid&&spec.kind!=='time'){const d=raw.slice(0,10),date=new Date(d+'T00:00:00Z');valid=Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===d;}
 if(valid&&spec.kind!=='date'){const t=raw.slice(-8).includes(':')&&raw.length>5?raw.split('T').at(-1):raw;const parts=t.split(':').map(Number);valid=parts[0]<24&&parts[1]<60&&(parts[2]===undefined||parts[2]<60);}
 return {valid,value:raw};
}
const words={de:{apply:'Übernehmen',cancel:'Verwerfen',minus:'Verringern',plus:'Erhöhen',invalid:'Ungültiger Wert oder Helfer nicht verfügbar',sent:'Wert gesendet',error:'Wert konnte nicht gesetzt werden'},en:{apply:'Apply',cancel:'Discard',minus:'Decrease',plus:'Increase',invalid:'Invalid value or helper unavailable',sent:'Value sent',error:'Could not set value'},fr:{apply:'Appliquer',cancel:'Annuler la saisie',minus:'Diminuer',plus:'Augmenter',invalid:'Valeur invalide ou assistant indisponible',sent:'Valeur envoyée',error:'Impossible de définir la valeur'}};
export const inputText=(key,locale='de')=>(words[locale]||words.en)[key];
export function renderHAInput(w,doc,{runtime=false,entry=()=>null,write=async()=>false,locale='de',drafts=new Map(),key=w.id}={}){
 const t=k=>inputText(k,locale),root=doc.createElement('section');root.className='ha-input';const spec=inputSpec(w,entry());let busy=false,last;
 const node=(tag,text='')=>{const el=doc.createElement(tag);el.textContent=text;return el;};
 const label=node('label',w.inputLabel||''),row=node('div');row.className='ha-input-row';const input=node('input');
 input.type=spec.kind==='number'?'text':spec.password?'password':spec.kind==='datetime'?'datetime-local':spec.kind;input.setAttribute('aria-label',w.inputLabel||w.title||'HA Input');input.placeholder=w.inputPlaceholder||'';
 if(spec.kind==='text')input.maxLength=spec.maxLength;if(spec.kind==='number')input.inputMode='decimal';if(['time','datetime'].includes(spec.kind))input.step='1';
 const current=()=>{const value=spec.bound?entry()?.state:drafts.get(key+':local')??w.inputPreview??'';return value===undefined||['unknown','unavailable'].includes(value)?'':spec.kind==='datetime'?String(value).replace(' ','T'):String(value);};
 input.value=drafts.has(key)?drafts.get(key):current();const status=node('p');status.className='ha-input-status';status.setAttribute('role','status');
 const readonly=()=>!runtime||w.readOnly===true||busy||!inputSpec(w,entry()).available;
 const buttons=[];const button=(text,action)=>{const b=node('button',text);b.type='button';b.setAttribute('aria-label',text);b.onmousedown=e=>e.preventDefault();b.onclick=()=>void action();buttons.push(b);return b;};
 const sync=()=>{root.dataset.writing=String(busy);input.readOnly=readonly();for(const b of buttons)b.disabled=readonly();};
 const discard=()=>{if(busy)return;drafts.delete(key);input.value=current();status.textContent='';};
 async function commit(){
  if(readonly())return;const result=inputSubmission(w,entry(),input.value);
  if(!result.valid||!input.checkValidity()){status.textContent=t('invalid');return;}const signature=JSON.stringify(result.value);if(last===signature&&(!spec.bound||String(entry()?.state).replace(' ','T')===String(result.value)))return;
  busy=true;sync();status.textContent='';
  try{if(spec.bound){if(!await write({entity_id:w.entityId,input_type:spec.kind,value:result.value}))throw new Error();}else drafts.set(key+':local',String(result.value));
   last=signature;drafts.delete(key);input.value=String(result.value);status.textContent=t('sent');
  }catch{status.textContent=t('error');drafts.set(key,input.value);}finally{busy=false;sync();}
 }
 const adjust=direction=>{if(readonly())return;const s=inputSpec(w,entry()),value=Number(input.value.replace(',','.'));if(!Number.isFinite(value)||!input.value.trim()){status.textContent=t('invalid');return;}input.value=String(Number(Math.max(s.min,Math.min(s.max,value+direction*s.step)).toFixed(8)));drafts.set(key,input.value);return commit();};
 const minus=button(t('minus'),()=>adjust(-1)),plus=button(t('plus'),()=>adjust(1));minus.textContent='−';plus.textContent='+';
 const placement=spec.kind==='number'?w.inputStepButtons:'none';if(['split','left'].includes(placement))row.append(minus);if(placement==='left')row.append(plus);
 row.append(node('span',w.inputPrefix||''),input,node('span',w.inputSuffix||''));if(placement==='right')row.append(minus);if(['split','right'].includes(placement))row.append(plus);
 const footer=node('div');footer.className='ha-input-actions';footer.append(button(t('apply'),commit),button(t('cancel'),discard));
 input.onfocus=()=>root.dataset.editing='true';input.oninput=()=>{if(!readonly()){drafts.set(key,input.value);last=undefined;}};
 input.onblur=()=>{delete root.dataset.editing;if(w.inputCommitOnBlur===true)void commit();};
 input.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();void commit();}if(e.key==='Escape'){e.preventDefault();discard();}};
 label.append(row);root.append(label,footer,status);sync();return root;
}
