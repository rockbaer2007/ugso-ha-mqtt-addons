// Long polling is notified by the single server WebSocket, not by HA polling.
export function haStatusText(status,locale='en'){
 const words={de:{ready:'HA bereit',connecting:'HA verbindet …',starting:'HA startet …',unconfigured:'HA-Zugriff fehlt',authentication_failed:'HA-Anmeldung fehlgeschlagen',dependency_missing:'HA-Verbindung nicht verfügbar',disconnected:'HA nicht verbunden'},en:{ready:'HA ready',connecting:'Connecting to HA …',starting:'HA starting …',unconfigured:'HA access not configured',authentication_failed:'HA authentication failed',dependency_missing:'HA connection unavailable',disconnected:'HA disconnected'},fr:{ready:'HA prêt',connecting:'Connexion à HA …',starting:'HA démarre …',unconfigured:'Accès HA non configuré',authentication_failed:'Échec de connexion à HA',dependency_missing:'Connexion HA indisponible',disconnected:'HA déconnecté'}};
 return (words[locale]||words.en)[status]||(words[locale]||words.en).disconnected;
}
export function createHALive({fetch:request=fetch,entities,refresh,status,hidden=()=>document.hidden,delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))}) {
  let stopped=false, controller=null, cursor=0, key='', lastReady=null, restarting=false;
  async function run(){
    while(!stopped){
      if(hidden()){await delay(1000);continue;}
      const all=[...new Set(entities())].sort(),ids=all.slice(0,1000);
      const nextKey=all.join('|');if(nextKey!==key){key=nextKey;cursor=0;}
      const current=new AbortController();controller=current;restarting=false;const timeout=setTimeout(()=>current.abort(),25000);
      try{
        const response=await request('api/ha-updates',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({cursor,entities:ids}),signal:controller.signal});
        if(!response.ok)throw new Error('HA updates unavailable');
        const result=await response.json();
        if(!Number.isSafeInteger(result.cursor)||typeof result.ready!=='boolean'||!Array.isArray(result.changed))throw new Error('Invalid HA update');
        if(stopped)break;
        const changedReady=lastReady!==result.ready;lastReady=result.ready;
        cursor=result.cursor;status({...result,limited:all.length>ids.length});
        if(changedReady||result.reset||result.changed?.length)await refresh();
        await delay(500); // coalesce rapidly changing sensors without a render storm
      }catch{
        if(stopped)break;
        if(current.signal.aborted&&restarting)continue;
        cursor=0;lastReady=false;status({ready:false,status:'disconnected'});
        await refresh();await delay(3000);
      }finally{clearTimeout(timeout);controller=null;}
    }
  }
  return {start:run,rebind(force=false){if(!force&&[...new Set(entities())].sort().join('|')===key)return;cursor=0;restarting=true;controller?.abort();},stop(){stopped=true;controller?.abort();}};
}
