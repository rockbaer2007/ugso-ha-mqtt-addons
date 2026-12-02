import {runtimePermissions} from './permissions.mjs';
import {selectionExpression,selectedEntities} from '../web/selection-colour.js';

export async function readEntitySelection(config,kind,target,domain = '',request = fetch) {
  const template = '{{ '+selectionExpression(kind,target,domain)+' | to_json }}';
  const response = await request('http://supervisor/core/api/template',{
    method:'POST',headers:{Authorization:'Bearer '+config.token,'Content-Type':'application/json'},
    body:JSON.stringify({template}),redirect:'error',signal:AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Error('HA entity selection failed: '+response.status);
  // Bound streamed responses before JSON parsing, including servers without Content-Length.
  const reader=response.body.getReader(),chunks=[];let size=0;
  try { for (;;) {const {done,value}=await reader.read();if(done)break;size+=value.length;
    if(size>1000000)throw Error('HA entity selection response too large');chunks.push(Buffer.from(value));}
  } finally {await reader.cancel();}
  return selectedEntities(JSON.parse(Buffer.concat(chunks).toString('utf8')),domain,runtimePermissions(config).readable);
}
