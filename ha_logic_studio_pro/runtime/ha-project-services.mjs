import {randomUUID} from 'node:crypto';
import {runtimePermissions} from './permissions.mjs';

export function calendarQuery(entity,start,end,title = '') {
  if (typeof entity !== 'string' || !/^calendar\.[a-z0-9_]+$/.test(entity)) throw Error('Calendar entity required');
  const instant = value => {
    if (typeof value === 'string' && !/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/i.test(value)) throw Error('Calendar times require an explicit time zone');
    const ms = typeof value === 'number' ? value : Date.parse(value);
    if (!Number.isFinite(ms) || Math.abs(ms) > 8.64e15) throw Error('Invalid calendar time');
    return ms;
  };
  const from = instant(start), to = instant(end);
  if (to <= from || to-from > 366*86400000 || typeof title !== 'string' || title.length > 200) throw Error('Calendar range must be positive and at most 366 days');
  return {start:new Date(from).toISOString(),end:new Date(to).toISOString(),title};
}
export async function readCalendar(config,entity,start,end,title = '',request = fetch) {
  const query = calendarQuery(entity,start,end,title);
  if (!runtimePermissions(config).readable.has(entity)) throw Error('Calendar READ permission required: '+entity);
  const url = 'http://supervisor/core/api/calendars/'+entity+'?'+new URLSearchParams({start:query.start,end:query.end});
  const response = await request(url,{headers:{Authorization:'Bearer '+config.token},redirect:'error',signal:AbortSignal.timeout(8000)});
  if (!response.ok) throw Error('Calendar query failed: HTTP '+response.status);
  const body = await response.text();
  if (Buffer.byteLength(body) > 262144) throw Error('Calendar response too large');
  const rows = JSON.parse(body);
  if (!Array.isArray(rows) || rows.length > 1000) throw Error('Calendar response exceeds 1000 events');
  return rows.map(row => {
    const start = row?.start?.dateTime ?? row?.start?.date, end = row?.end?.dateTime ?? row?.end?.date;
    if (typeof start !== 'string' || typeof end !== 'string' || typeof row.summary !== 'string') throw Error('Invalid calendar event');
    return {summary:row.summary,start,end,allDay:typeof row.start.date==='string',description:typeof row.description==='string'?row.description:'',location:typeof row.location==='string'?row.location:''};
  }).filter(row => row.summary.toLocaleLowerCase().includes(title.toLocaleLowerCase()));
}
export function notificationOptions(service,options) {
  if (typeof service !== 'string' || !/^notify\.mobile_app_[a-z0-9_]+$/.test(service) || !options || typeof options !== 'object') throw Error('Companion mobile_app notification service required');
  const {title = '',message,buttons,timeoutMs = 60000} = options;
  if (typeof title !== 'string' || title.length > 200 || typeof message !== 'string' || !message || message.length > 2000 || !Number.isSafeInteger(timeoutMs) || timeoutMs < 50 || timeoutMs > 86400000 || !Array.isArray(buttons) || buttons.length < 1 || buttons.length > 3) throw Error('Invalid actionable notification');
  const keys = new Set();
  for (const button of buttons) {
    if (!button || typeof button.key !== 'string' || !/^[a-z][a-z0-9_]{0,31}$/.test(button.key) || keys.has(button.key) || typeof button.title !== 'string' || !button.title.trim() || button.title.length > 100) throw Error('Invalid or duplicate notification button');
    keys.add(button.key);
  }
  return {title,message,buttons,timeoutMs};
}
export function createNotificationRequests(config,{subscribe,send,uuid = randomUUID}) {
  const waiting = new Map();
  const permissions = runtimePermissions(config);
  return {
    async notify(service,options) {
      const spec = notificationOptions(service,options);
      if (!permissions.writable.has(service) || !permissions.events.has('mobile_app_notification_action')) throw Error('Notification requires WRITE target and EVENT mobile_app_notification_action');
      if (waiting.size >= 4) throw Error('At most four pending notifications');
      const key = uuid(), actions = spec.buttons.map(button=>({action:'LS_'+key+'_'+button.key,title:button.title}));
      return new Promise(resolve => {
        const finish = result => { if (!waiting.has(key)) return; clearTimeout(waiting.get(key).timer);waiting.delete(key);resolve(result); };
        const item = {actions,spec,finish,accepted:false,response:null,timer:setTimeout(()=>finish({reason:'timeout'}),spec.timeoutMs)};
        waiting.set(key,item);
        Promise.resolve().then(()=>subscribe('mobile_app_notification_action')).then(()=> {
          if (!waiting.has(key)) return;
          return send(service,{title:spec.title,message:spec.message,data:{actions}}).then(()=> {
            item.accepted=true;if(item.response)finish(item.response);
          });
        }).catch(error=>finish({reason:'error',error:String(error.message ?? error)}));
      });
    },
    dispatch(event) {
      if (event.type !== 'event' || event.name !== 'mobile_app_notification_action') return;
      for (const item of waiting.values()) {
        const index = item.actions.findIndex(action=>action.action === event.data?.action);
        if (index >= 0 && !item.response) { item.response={reason:'response',action:item.spec.buttons[index].key};if(item.accepted)item.finish(item.response); }
      }
    },
    disconnect() { for (const item of [...waiting.values()]) item.finish({reason:'disconnected'}); },
  };
}
