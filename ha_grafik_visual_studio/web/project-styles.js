// Typed presentation only. Stored widget values, geometry and HA actions stay untouched.
import {targetValue} from './property-bindings.js';
const enums={fontWeight:['400','500','600','700'],fontStyle:['normal','italic','oblique'],textAlign:['left','center','right'],borderStyle:['solid','dashed','dotted','none'],boxShadow:['none','0 2px 8px #0006','0 4px 16px #0004','inset 0 1px 5px #0005']};
export const STYLE_FIELDS=[
 ['textColor','color','color','Textfarbe','Text color','Couleur du texte','#e7edf2'],
 ['backgroundColor','backgroundColor','color','Hintergrundfarbe','Background color','Couleur de fond','#17242d'],
 ['borderColor','borderColor','color','Rahmenfarbe','Border color','Couleur de bordure','#52616b'],
 ['fontSize','fontSize','number','Schriftgröße','Font size','Taille de police',16,6,160],
 ['fontWeight','fontWeight','enum','Schriftstärke','Font weight','Graisse de police','400'],
 ['fontFamily','fontFamily','font','Schriftfamilie','Font family','Famille de police','Arial, sans-serif'],
 ['fontStyle','fontStyle','enum','Schriftstil','Font style','Style de police','normal'],
 ['textAlign','textAlign','enum','Textausrichtung','Text alignment','Alignement du texte','left'],
 ['borderWidth','borderWidth','number','Rahmenbreite','Border width','Épaisseur de bordure',1,0,32],
 ['borderStyle','borderStyle','enum','Rahmenstil','Border style','Style de bordure','solid'],
 ['radius','borderRadius','number','Eckenradius','Corner radius','Rayon des angles',10,0,200],
 ['padding','padding','number','Innenabstand','Padding','Marge intérieure',12,0,200],
 ['boxShadow','boxShadow','enum','Schatten','Shadow','Ombre','none'],
].map(([key,css,kind,de,en,fr,initial,min,max])=>({key,css,kind,label:{de,en,fr},initial,min,max,options:enums[key]}));
const fields=new Map(STYLE_FIELDS.map(field=>[field.key,field]));
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
export function styleEligible(widget,definition={}){
 return Boolean(widget)&&!/(?:^|[/. -])industrial(?:[/. -]|$)/i.test(widget.type||'')&&!definition.render?.kind?.startsWith('industrial-')&&!['svg-connection','linebox','value-connection','value-converter'].includes(widget.dataFlowVariant||widget.type);
}
export function styleValue(key,value){
 const field=fields.get(key);if(!field)throw new Error('value');
 if(field.kind==='number'){
  if(!(typeof value==='number'||typeof value==='string'&&value.trim())||!Number.isFinite(Number(value))||Number(value)<field.min||Number(value)>field.max)throw new Error('value');
  return Number(value);
 }
 if(field.kind==='enum'&&field.options.includes(String(value)))return String(value);
 if(field.kind==='color'&&typeof value==='string'&&targetValue(key,value).valid)return value;
 if(field.kind==='font'&&typeof value==='string'&&value.length<=100&&/^[\p{L}\d _,'"-]*$/u.test(value))return value;
 throw new Error('value');
}
export function validateStyleValues(values,overrides=false){
 if(!object(values)||Object.keys(values).length>STYLE_FIELDS.length)throw new Error('value');
 return Object.fromEntries(Object.entries(values).map(([key,value])=>{if(!fields.has(key))throw new Error('value');return [key,overrides&&value===null?null:styleValue(key,value)];}));
}
export function validateStyleCatalog(raw){
 if(!object(raw)||raw.version!==1||!Array.isArray(raw.templates)||raw.templates.length>32||typeof raw.defaultId!=='string')throw new Error('catalog');
 const ids=new Set(),names=new Set();
 const templates=raw.templates.map(row=>{
  if(!object(row)||typeof row.id!=='string'||!/^[a-z][a-z0-9_-]{0,63}$/.test(row.id)||typeof row.name!=='string'||!row.name.trim()||row.name.length>80||/[\x00-\x1f]/.test(row.name)||ids.has(row.id)||names.has(row.name.trim().toLowerCase()))throw new Error('catalog');
  ids.add(row.id);names.add(row.name.trim().toLowerCase());return {id:row.id,name:row.name.trim(),values:validateStyleValues(row.values)};
 });
 if(raw.defaultId&&!ids.has(raw.defaultId))throw new Error('catalog');
 return {version:1,defaultId:raw.defaultId,templates};
}
export function projectStyleCatalog(project){return validateStyleCatalog(project.styleTemplates??{version:1,defaultId:'',templates:[]});}
export function resolveProjectStyle(project,widget,definition={},preparedCatalog=undefined){
 const base={active:false,values:{},model:widget,error:'',id:'',name:''},assignment=widget.styleTemplate;
 if(!assignment?.enabled)return base;
 if(assignment.enabled!==true||!styleEligible(widget,definition))return {...base,error:'excluded'};
 try{
  const catalog=preparedCatalog===undefined?projectStyleCatalog(project):preparedCatalog;
  if(!catalog)throw new Error('catalog');
  if(!['project','selected'].includes(assignment.source))throw new Error('assignment');
  const id=assignment.source==='project'?catalog.defaultId:assignment.id,template=catalog.templates.find(row=>row.id===id);
  if(!template)return {...base,error:'missing'};
  const values={...template.values},overrides=validateStyleValues(assignment.overrides??{},true);
  for(const [key,value]of Object.entries(overrides))if(value===null)delete values[key];else values[key]=value;
  return {active:true,values,model:{...widget,...values},error:'',id:template.id,name:template.name};
 }catch{return {...base,error:'invalid'};}
}
export function projectStyleResolver(project){let catalog=null;try{catalog=projectStyleCatalog(project);}catch{}return (widget,definition)=>resolveProjectStyle(project,widget,definition,catalog);}
export function captureStyle(widget){
 return Object.fromEntries(STYLE_FIELDS.flatMap(field=>{try{return widget[field.key]===undefined?[]:[[field.key,styleValue(field.key,widget[field.key])]];}catch{return [];}}));
}
export function applyProjectStyle(element,result){
 if(!result?.active)return;
 const content=element.querySelector('.widget-content');if(!content)return;
 const card=content.querySelector(':scope > .energy-widget, :scope > .calendar-plus, :scope > .printer-widget, :scope > .solar-widget');
 const target=card||content;
 for(const [key,value]of Object.entries(result.values)){const field=fields.get(key);target.style[field.css]=String(value)+(field.kind==='number'?'px':'');}
 if(card&&Object.hasOwn(result.values,'fontSize')){card.classList.add('card-css-font');card.style.setProperty('--card-font-size',`${result.values.fontSize}px`);}
 if(card&&Object.hasOwn(result.values,'textAlign'))card.style.setProperty('--card-text-align',result.values.textAlign);
 if(Object.hasOwn(result.values,'textAlign')&&['sensor','red-number'].includes(element.dataset.styleWidgetType))content.style.justifyContent=({left:'flex-start',center:'center',right:'flex-end'})[result.values.textAlign];
 element.dataset.projectStyle=result.id;
}
