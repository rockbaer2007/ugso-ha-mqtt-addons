const limit = 1_000_000;
export function ioBrokerSources(text, fallback = 'ioBroker') {
  if(typeof text !== 'string'||new TextEncoder().encode(text).length>limit)throw Error('ioBroker import: maximum 1 MB');
  const raw=text.replace(/^\uFEFF/,'').trim();
  if(!raw.startsWith('{')&&!raw.startsWith('['))return [{name:fallback,source:raw}];
  let doc;try{doc=JSON.parse(raw);}catch{throw Error('Invalid ioBroker JSON');}
  const result=[];
  const add=(entry,id='')=>{
    if(!entry||typeof entry!=='object'||Array.isArray(entry)||typeof entry.common?.source!=='string')return;
    const type=entry.common.engineType;
    if(typeof type==='string'&&!/^Blockly$/i.test(type))return;
    const name=typeof entry.common.name==='string'?entry.common.name:entry.common.name?.en??entry.common.name?.de;
    result.push({name:String(name||entry._id||id||fallback).slice(0,200),source:entry.common.source});
  };
  if(Array.isArray(doc))doc.forEach(entry=>add(entry));
  else if(doc.common)add(doc);
  else for(const [id,entry]of Object.entries(doc))if(id.startsWith('script.js.'))add(entry,id);
  if(!result.length)throw Error('No Blockly script in ioBroker JSON');
  if(result.length>100)throw Error('At most 100 Blockly scripts per import');
  return result;
}
export function ioBrokerXml(text) {
  const candidates=ioBrokerSources(text);
  if(candidates.length!==1)throw Error('Select one Blockly script from this export');
  let xml=candidates[0].source.trim();
  const root=value=>/^(?:<\?xml\s[^?]*\?>\s*)?<(?:xml|block)(?:\s|>)/.test(value);
  if(!root(xml)) {
    xml='';
    for(const line of candidates[0].source.split(/\r?\n/).reverse()) {
      const comment=/^\s*\/\/\s*(.*?)\s*$/.exec(line)?.[1];if(!comment)continue;
      let candidate=comment;
      if(/^[A-Za-z0-9+/]+={0,2}$/.test(candidate)) {
        try{const decoded=atob(candidate);candidate=decoded.startsWith('<')?new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(decoded,c=>c.charCodeAt(0))):decodeURIComponent(decoded);}catch{continue;}
      }
      if(root(candidate)){xml=candidate;break;}
    }
  }
  if(!xml||/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('Invalid or missing Blockly XML');
  if(/^(?:<\?xml\s[^?]*\?>\s*)?<block(?:\s|>)/.test(xml))xml='<xml xmlns="https://developers.google.com/blockly/xml">'+xml.replace(/^<\?xml\s[^?]*\?>\s*/,'')+'</xml>';
  return xml;
}
export function importedBlockState(block, xml) {
  block=importFieldTimer(block,xml);
  const reasons=(xml.getAttribute('disabled-reasons')??'').split(',').map(s=>s.trim()).filter(Boolean);
  if(reasons.length>32||reasons.some(s=>s.length>128))throw Error('Invalid disabled block metadata');
  if(xml.getAttribute('disabled')==='true'&&!reasons.includes('MANUALLY_DISABLED'))reasons.push('MANUALLY_DISABLED');
  if(reasons.length)block.disabledReasons=reasons;
  if(xml.getAttribute('collapsed')==='true')block.collapsed=true;
  const children=Array.from(xml.children??[]),comment=children.find(n=>n.localName==='comment');
  if(comment)block.icons={...(block.icons??{}),comment:{text:comment.textContent.slice(0,10000),pinned:comment.getAttribute('pinned')==='true',height:Math.min(800,Math.max(40,Number(comment.getAttribute('h'))||80)),width:Math.min(1200,Math.max(80,Number(comment.getAttribute('w'))||160))}};
  const data=children.find(n=>n.localName==='data');if(data)block.data=data.textContent.slice(0,10000);
  return block;
}

// Only declared Blockly variable names, never arbitrary JavaScript from a time field.
function importFieldTimer(block,xml) {
  const type=xml.getAttribute('type');
  if(!['timeouts_wait','timeouts_settimeout','timeouts_setinterval'].includes(type))return block;
  const fields=Object.fromEntries(Array.from(xml.children).filter(n=>n.localName==='field').map(n=>[n.getAttribute('name'),n.textContent]));
  const name=String(fields[type==='timeouts_setinterval'?'INTERVAL':'DELAY']??'').trim();
  const declarations=Array.from(xml.ownerDocument.querySelectorAll('variables > variable, block[type="variables_set"] > field[name="VAR"]'));
  const variable=declarations.find(n=>n.textContent===name);
  const unit={ms:'1',sec:'1000',min:'60000'}[fields.UNIT??'ms'];
  if(!name||!unit)return block;
  if(!variable) {
    const milliseconds=Number(name)*Number(unit);
    if(Number.isSafeInteger(milliseconds)&&milliseconds>=0&&milliseconds<=2147483647&&
        (type!=='timeouts_setinterval'||milliseconds>0))return block;
    return {...block,type:'iob_placeholder',fields:{},extraState:{type,output:false,
      slots:Object.keys(block.inputs??{}).map(key=>[key,key==='BODY'?'statement':'value']),
      original:new XMLSerializer().serializeToString(xml)}};
  }
  const input={block:{type:'ha_js_duration_ms',fields:{UNIT:unit},inputs:{VALUE:{block:{type:'variables_get',fields:{VAR:{id:variable.getAttribute('id')||'iob-var:'+name}}}}}}};
  const {extraState,...base}=block;
  return {...base,type:type==='timeouts_wait'?'ha_js_pause_dynamic':type==='timeouts_settimeout'?'ha_js_timeout':'ha_js_interval',
    fields:type==='timeouts_wait'?{}:{NAME:fields.NAME??''},inputs:{...(block.inputs??{}),MS:input}};
}
