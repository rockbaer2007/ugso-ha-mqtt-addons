export const gestures = ['tap','double','hold'];
export const actionKinds = {scene:'scene',script:'script',script_stop:'script',button:'button',input_button:'input_button'};
export const supportsActions = widget => ['button','universal-button'].includes(widget?.type);
export const actionEntityIds = widget => widget?.haActionEnabled ? [...new Set(Object.values(widget.haActions||{}).map(a=>a?.entityId).filter(id=>/^(scene|script|button|input_button)\.[a-z0-9_]+$/.test(id||'')))] : [];
export function validateActions(actions) {
  if (!actions || typeof actions!=='object' || Array.isArray(actions) || Object.keys(actions).some(k=>!gestures.includes(k))) throw Error('Invalid gestures');
  for (const action of Object.values(actions)) {
    if (!action || typeof action!=='object' || Array.isArray(action) || Object.keys(action).some(k=>!['kind','entityId','confirm','transition','variables'].includes(k))) throw Error('Invalid action');
    const domain=actionKinds[action.kind];
    if (!domain || !new RegExp('^'+domain+'\\.[a-z0-9_]+$').test(action.entityId||'')) throw Error('Invalid target');
    if ('confirm' in action && typeof action.confirm!=='boolean') throw Error('Invalid confirmation');
    if ('transition' in action && (action.kind!=='scene' || typeof action.transition!=='number' || !Number.isFinite(action.transition) || action.transition<0 || action.transition>300)) throw Error('Invalid transition');
    if ('variables' in action && (action.kind!=='script' || !action.variables || typeof action.variables!=='object' || Array.isArray(action.variables) || Object.keys(action.variables).length>32 || Object.keys(action.variables).some(k=>!/^[_a-zA-Z][_a-zA-Z0-9]{0,63}$/.test(k)) || new TextEncoder().encode(JSON.stringify(action.variables)).length>8192)) throw Error('Invalid variables');
  }
  return actions;
}
export function actionReady(action,states) {
  try { validateActions({tap:action}); } catch { return false; }
  const entry=states[action.entityId];
  return Boolean(entry && typeof entry.state==='string' && entry.state!=='unavailable' && (actionKinds[action.kind]!=='script' || ['on','off'].includes(entry.state)));
}
const pending = new Set();
export function bindWidgetActions(node,widget,{runtime=false,states=()=>({}),send,confirm=message=>window.confirm(message),message=key=>key,status=()=>{},settled=()=>{}}) {
  let actions;
  try { actions=validateActions(widget.haActions||{}); } catch { actions={}; }
  const key=widget.id||node;
  const allowed=()=>runtime&&!widget.readOnly&&widget.interaction!=='read-only'&&!widget.clickThrough&&!node.closest?.('[inert]')&&!pending.has(key);
  const ready=gesture=>allowed()&&actionReady(actions[gesture],states());
  node.setAttribute('role','button'); node.setAttribute('aria-disabled',String(!Object.keys(actions).some(ready)));
  node.tabIndex=Object.keys(actions).some(ready)?0:-1;node.classList.add('is-interactive');
  const run=async gesture=>{
    if(!ready(gesture))return;
    const action=actions[gesture];
    if(action.confirm&&!confirm(message('confirm')+'\n'+action.entityId))return;
    // State and busy flags may have changed while the confirmation was open.
    if(!ready(gesture))return;
    pending.add(key);node.setAttribute('aria-busy','true');status(message('sending'));
    try { await send({...structuredClone(action),...(action.confirm?{confirmed:true}:{})});status(message('done')); }
    catch { status(message('failed')); }
    finally { pending.delete(key);node.removeAttribute('aria-busy');settled(); }
  };
  let tapTimer,holdTimer,held=false;
  const view=node.ownerDocument.defaultView;
  const cancelTap=()=>{view.clearTimeout(tapTimer);tapTimer=null;};
  const cancelHold=()=>{view.clearTimeout(holdTimer);holdTimer=null;};
  node.addEventListener('click',event=>{
    event.stopPropagation(); if(held){held=false;return;}
    if(actions.double){cancelTap();tapTimer=view.setTimeout(()=>{if(node.isConnected!==false)void run('tap');},300);}
    else void run('tap');
  });
  node.addEventListener('dblclick',event=>{event.preventDefault();event.stopPropagation();cancelTap();if(!held)void run('double');held=false;});
  node.addEventListener('pointerdown',event=>{
    if(event.button!==0||!actions.hold)return;event.stopPropagation();held=false;cancelHold();
    holdTimer=view.setTimeout(()=>{if(node.isConnected!==false&&ready('hold')){held=true;cancelTap();void run('hold');}},800);
  });
  for(const name of ['pointerup','pointercancel','pointerleave','lostpointercapture'])node.addEventListener(name,cancelHold);
  node.addEventListener('keydown',event=>{if(['Enter',' '].includes(event.key)){event.preventDefault();event.stopPropagation();if(!event.repeat){cancelTap();void run('tap');}}});
  return {run,ready};
}
