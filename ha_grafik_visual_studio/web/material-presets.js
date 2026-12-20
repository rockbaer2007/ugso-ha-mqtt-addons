// Original UGSo presets. Only bounded presentation values, never runtime data.
export const MATERIAL_PRESETS = Object.freeze(['compact','comfortable','large']);
const sizes = Object.freeze({compact:0,comfortable:1,large:2});
const common = {fontSize:[12,16,20],cornerRadius:[4,12,16]};
const families = {
  value:{valueFontSize:[16,24,32]},icon:{iconSize:[20,32,48]},
  button:{},checkbox:{},switch:{},select:{inputTextFontSize:[12,16,20]},
  autocomplete:{inputTextFontSize:[12,16,20]},input:{inputTextFontSize:[12,16,20]},
  slider:{thumbSize:[16,20,24],trackWidth:[3,5,8]},
  'slider-round':{thumbSize:[16,20,24],trackWidth:[3,5,8]},
  progress:{trackWidth:[3,5,8]},'progress-circular':{trackWidth:[3,5,8]},
  card:{titleFontSize:[16,20,24]},list:{rowHeight:[32,48,64],rowGap:[2,6,10]},
  'icon-list':{rowHeight:[32,48,64],rowGap:[2,6,10]},table:{rowHeight:[28,40,56]},
  alerts:{rowHeight:[32,48,64]},chart:{lineWidth:[1,2,3]},
  calendar:{fcEventFontSize:[11,14,18]},layout:{viewGap:[4,8,16]},
};
export function materialPresetEligible(widget, definition) {
  return Boolean(widget && definition?.render?.kind==='material-widget'
    && String(widget.type).startsWith('ugso.materialdesign/')
    && definition.defaults?.materialKind===widget.materialKind
    && Object.hasOwn(families,widget.materialKind));
}
function valuesFor(widget,definition,preset,fieldEnabled) {
  if(!MATERIAL_PRESETS.includes(preset))throw new Error('Invalid Material preset');
  if(!materialPresetEligible(widget,definition))return {};
  const descriptors=new Map((definition.propertyGroups||[]).flatMap(group=>group.fields||[]).map(field=>[field.key,field]));
  const values={};
  for(const [key,variants] of Object.entries({...common,...families[widget.materialKind]})) {
    const field=descriptors.get(key),value=variants[sizes[preset]];
    // Installed package schemas are authoritative; unsupported options stay untouched.
    if(!field || !['number','range'].includes(field.type) || !fieldEnabled(widget,key))continue;
    if(field.min!==undefined && value<Number(field.min) || field.max!==undefined && value>Number(field.max))continue;
    values[key]=value;
  }
  return values;
}
export function planMaterialPreset(widgets,definitionFor,preset,fieldEnabled=()=>true) {
  if(!Array.isArray(widgets)||widgets.length>500)throw new Error('Invalid Material selection');
  if(!MATERIAL_PRESETS.includes(preset))throw new Error('Invalid Material preset');
  const ids=new Set(),rows=[],skipped=[];
  for(const widget of widgets) {
    if(!widget?.id || ids.has(widget.id))throw new Error('Invalid Material widget ID');
    ids.add(widget.id);
    let definition;try{definition=definitionFor(widget.type);}catch{definition=null;}
    const values=valuesFor(widget,definition,preset,fieldEnabled);
    if(!Object.keys(values).length){skipped.push(widget.id);continue;}
    const changes=Object.entries(values).filter(([key,value])=>!Object.is(widget[key],value))
      .map(([key,value])=>({key,value,before:widget[key],conflict:widget[key]!==undefined && widget[key]!==null && widget[key]!==''}));
    rows.push({id:widget.id,label:String(widget.label||widget.labelText||widget.id),changes});
  }
  return {preset,rows,skipped,snapshot:JSON.stringify(widgets),
    changes:rows.reduce((n,row)=>n+row.changes.length,0),
    conflicts:rows.reduce((n,row)=>n+row.changes.filter(change=>change.conflict).length,0)};
}
export function applyMaterialPreset(plan,widgets,definitionFor,{replace=false,fieldEnabled=()=>true}={}) {
  const current=planMaterialPreset(widgets,definitionFor,plan.preset,fieldEnabled);
  if(current.snapshot!==plan.snapshot || JSON.stringify(current)!==JSON.stringify(plan))throw new Error('Material selection changed');
  if(current.conflicts && !replace)throw new Error('Material replacement requires confirmation');
  const updates=new Map(current.rows.map(row=>[row.id,Object.fromEntries(row.changes.map(change=>[change.key,change.value]))]));
  // Return new objects only. The caller records one undo entry before replacing them.
  return widgets.map(widget=>updates.has(widget.id)?{...widget,...updates.get(widget.id)}:widget);
}
