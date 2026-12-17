// Declarative presentation only: no code execution, service calls or saved-value writes.
export const ENTITY_ID=/^[a-z][a-z0-9_]*\.[a-z0-9_]+$/;
export const TARGETS={
 x:{kind:'number',min:-10000,max:10000},y:{kind:'number',min:-10000,max:10000},
 width:{kind:'number',min:32,max:7680},height:{kind:'number',min:32,max:4320},
 opacity:{kind:'number',min:0,max:1},fontSize:{kind:'number',min:5,max:200},
 borderWidth:{kind:'number',min:0,max:30},radius:{kind:'number',min:0,max:200},
 textColor:{kind:'color'},backgroundColor:{kind:'color'},borderColor:{kind:'color'},
 tooltip:{kind:'text',max:512},textContent:{kind:'text',max:2048},
};
export const OPERATORS=['==','!=','>','>=','<','<=','contains','available','unavailable'];
const finite=value=>(typeof value==='number'||typeof value==='string'&&value.trim()!=='')&&Number.isFinite(Number(value))?Number(value):null;
export function bindingTargets(widget){
 const industrial=/industrial/.test(widget.type||'');
 return Object.keys(TARGETS).filter(key=>!industrial||['x','y','opacity','tooltip'].includes(key)).filter(key=>key!=='textContent'||widget.type==='text').filter(key=>widget.type!=='svg-connection'||['opacity','tooltip'].includes(key)).filter(key=>widget.type!=='linebox'||['x','y','opacity','tooltip'].includes(key));
}
export function readPresentationSource(source,states){
 const entry=states[source?.entityId],attribute=source?.attribute||'';
 if(!ENTITY_ID.test(source?.entityId||''))return {valid:false,error:'id'};
 if(!entry||['unknown','unavailable'].includes(String(entry.state).toLowerCase()))return {valid:false,error:'source'};
 if(typeof attribute!=='string'||attribute.length>128||/[\x00-\x1f|]/.test(attribute))return {valid:false,error:'attribute'};
 const value=attribute?(Object.hasOwn(entry.attributes||{},attribute)?entry.attributes[attribute]:undefined):entry.state;
 return value!==null&&value!==undefined&&['string','number','boolean'].includes(typeof value)?{valid:true,value}:{valid:false,error:'attribute'};
}
export function comparePresentation(source,operator,expected){
 if(source.error==='id')return {valid:false,match:false};
 if(operator==='available')return {valid:true,match:source.valid};
 if(operator==='unavailable')return {valid:true,match:!source.valid};
 if(!source.valid||!OPERATORS.includes(operator))return {valid:false,match:false};
 const actual=source.value,a=finite(actual),b=finite(expected);
 if(['>','>=','<','<='].includes(operator))return a===null||b===null?{valid:false,match:false}:{valid:true,match:operator==='>'?a>b:operator==='>='?a>=b:operator==='<'?a<b:a<=b};
 const left=a!==null&&b!==null?a:String(actual).toLowerCase(),right=a!==null&&b!==null?b:String(expected??'').toLowerCase();
 return {valid:true,match:operator==='contains'?String(actual).toLowerCase().includes(String(expected??'').toLowerCase()):operator==='!='?left!==right:left===right};
}
export function conditionResult(group,states,depth=0,budget={left:64}){
 if(--budget.left<0||depth>4||!group||typeof group!=='object')return {valid:false,match:false};
 if(!Array.isArray(group.items))return comparePresentation(readPresentationSource(group,states),group.operator||'==',group.value);
 if(!['all','any','none'].includes(group.mode)||!group.items.length||group.items.length>16)return {valid:false,match:false};
 const rows=group.items.map(item=>conditionResult(item,states,depth+1,budget));
 if(group.mode==='all'&&rows.some(r=>r.valid&&!r.match))return {valid:true,match:false};
 if(group.mode!=='all'&&rows.some(r=>r.valid&&r.match))return {valid:true,match:group.mode==='any'};
 if(rows.some(r=>!r.valid))return {valid:false,match:false};
 return {valid:true,match:group.mode!=='any'};
}
function conditionSources(group,output=[],depth=0,budget={left:64}){
 if(--budget.left<0||depth>4||!group||typeof group!=='object')return output;
 if(Array.isArray(group.items)){for(const item of group.items.slice(0,16))conditionSources(item,output,depth+1,budget);}
 else output.push(group);
 return output;
}
export function presentationSources(widget){
 const rules=widget.presentationRules||{},sources=[];
 if(rules.conditionsEnabled===true)conditionSources(rules.conditions,sources);
 if(rules.bindingsEnabled===true)for(const row of (Array.isArray(rules.bindings)?rules.bindings:[]).slice(0,16))if(row&&typeof row==='object')row.mode==='condition'?conditionSources(row.when,sources):sources.push(row);
 return sources.filter(row=>ENTITY_ID.test(row?.entityId||''));
}
export const presentationEntityIds=widget=>[...new Set(presentationSources(widget).map(row=>row.entityId))];
export const presentationAttributes=widget=>[...new Set(presentationSources(widget).filter(row=>typeof row.attribute==='string'&&row.attribute.length>0&&row.attribute.length<=128&&!/[\x00-\x1f|]/.test(row.attribute)).map(row=>`${row.entityId}|${row.attribute}`))];
export function targetValue(target,value){
 const spec=TARGETS[target];if(!spec)return {valid:false,error:'target'};
 if(spec.kind==='number'){const n=finite(value);return n!==null&&n>=spec.min&&n<=spec.max?{valid:true,value:n}:{valid:false,error:'range'};}
 if(typeof value!=='string'&&typeof value!=='number'&&typeof value!=='boolean')return {valid:false,error:'value'};
 const text=String(value);
 if(spec.kind==='text')return text.length<=spec.max?{valid:true,value:text}:{valid:false,error:'range'};
 // Only inert CSS color syntax; URLs, variables and declaration fragments are excluded.
 return text.length<=100&&(/^(?:#[\da-f]{3,4}|#[\da-f]{6}|#[\da-f]{8}|[a-z]{1,30})$/i.test(text)||/^(?:rgb|hsl)a?\([\d.,%+\- /]+\)$/i.test(text))&&(typeof CSS==='undefined'||CSS.supports('color',text))?{valid:true,value:text}:{valid:false,error:'color'};
}
export function resolvePresentation(widget,states){
 const rules=widget.presentationRules||{},values={},rows=[],seen=new Set(),allowed=bindingTargets(widget);
 if(rules.bindingsEnabled===true)for(const row of (Array.isArray(rules.bindings)?rules.bindings:[]).slice(0,16)){
  let result={valid:false,error:'source'},value;
  if(!row||!allowed.includes(row.target)||seen.has(row.target)){rows.push({target:row?.target,valid:false,error:'target'});continue;}
  seen.add(row.target);
  if(row.mode==='condition'){result=conditionResult(row.when,states);if(result.valid)value=result.match?row.trueValue:row.falseValue;}
  else if(['direct','number'].includes(row.mode||'direct')){result=readPresentationSource(row,states);if(result.valid)value=result.value;if(result.valid&&row.mode==='number'){
   const number=finite(value),factor=finite(row.factor??1),offset=finite(row.offset??0);
   if(number===null||factor===null||offset===null)result={valid:false,error:'number'};else value=number*factor+offset;
  }}
  if(result.valid)result=targetValue(row.target,value);
  rows.push({target:row.target,...result});if(result.valid)values[row.target]=result.value;
 }
 const model=Object.keys(values).length?{...widget,...values}:widget;
 for(const [key,css]of [['x','cssLeft'],['y','cssTop'],['width','cssWidth'],['height','cssHeight']])if(Object.hasOwn(values,key))model[css]=`${values[key]}px`;
 const condition=rules.conditionsEnabled===true?conditionResult(rules.conditions,states):{valid:true,match:true};
 return {model,values,rows,condition,failure:rules.failure==='disable'?'disable':'hide'};
}
const appliedStyles=new WeakMap();
export function applyPresentation(element,result,widget){
 const values=result?.values||{},content=element.querySelector('.widget-content');
 const records=[];
 const set=(node,key,value,style=true)=>{if(!node)return;records.push({node,key,value:style?node.style[key]:node[key],style});if(style)node.style[key]=value;else node[key]=value;};
 for(const [key,css,unit]of [['opacity','opacity',''],['fontSize','fontSize','px'],['borderWidth','borderWidth','px'],['radius','borderRadius','px'],['textColor','color',''],['backgroundColor','backgroundColor',''],['borderColor','borderColor','']])if(Object.hasOwn(values,key)){
  const value=`${values[key]}${unit}`;
  if(TARGETS[key].kind!=='color'||CSS.supports('color',value))set(key==='opacity'?content||element:content,css,value);
 }
 if(Object.hasOwn(values,'tooltip'))set(element,'title',values.tooltip,false);
 if(content&&Object.hasOwn(values,'textContent')&&widget.type==='text')content.textContent=values.textContent;
 appliedStyles.set(element,records);
}
export function resetPresentation(element){
 for(const {node,key,value,style}of appliedStyles.get(element)||[])if(style)node.style[key]=value;else node[key]=value;
 appliedStyles.delete(element);
}
export function validatePresentation(widget,rules){
 if(!rules||typeof rules!=='object'||!Array.isArray(rules.bindings)||rules.bindings.length>16)throw new Error('limit');
 const targets=new Set();
 function check(group,depth=0,budget={left:64}){
  if(--budget.left<0||depth>4||!group||typeof group!=='object')throw new Error('limit');
  if(Array.isArray(group.items)){
   if(!['all','any','none'].includes(group.mode)||group.items.length<1||group.items.length>16)throw new Error('condition');
   for(const item of group.items)check(item,depth+1,budget);
  }else if(!ENTITY_ID.test(group.entityId||'')||!OPERATORS.includes(group.operator||'==')||typeof(group.attribute||'')!=='string'||(group.attribute||'').length>128||/[\x00-\x1f|]/.test(group.attribute||''))throw new Error('source');
 }
 if(rules.bindingsEnabled===true)for(const row of rules.bindings){
  if(!row||!bindingTargets(widget).includes(row.target)||targets.has(row.target))throw new Error('target');targets.add(row.target);
  if(row.mode==='condition'){check(row.when);for(const value of [row.trueValue,row.falseValue])if(!targetValue(row.target,value).valid)throw new Error('value');}
  else{if(!['direct','number'].includes(row.mode||'direct'))throw new Error('mode');check({...row,operator:'available'});if(row.mode==='number'&&(finite(row.factor??1)===null||finite(row.offset??0)===null))throw new Error('number');}
 }
 if(rules.conditionsEnabled===true)check(rules.conditions);
 return rules;
}
