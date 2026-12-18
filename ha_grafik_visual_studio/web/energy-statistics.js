// Native HA changes are already reset-aware deltas. Never differentiate them again.
export const energyText = (locale, de, en, fr) => /^fr/.test(locale) ? fr : /^en/.test(locale) ? en : de;
export function statisticBuckets(points, range, coverageEnd) {
  const rows = Array.isArray(points) ? [...points].sort((a,b)=>a.x-b.x) : [];
  return range.edges.slice(0,-1).map((edge,index)=>{
    const stop=Math.min(+range.edges[index+1],coverageEnd);
    let cursor=+edge,total=0,valid=cursor<stop;
    for(const row of rows.filter(row=>row.x>=+edge && row.x<stop)){
      if(row.x!==cursor || row.end>stop || row.end-row.x!==3600000 || !Number.isFinite(row.y)){valid=false;break;}
      total+=row.y;cursor=row.end;
    }
    return {x:+edge,y:valid&&cursor===stop&&Number.isFinite(total)?total:null};
  });
}
export function statisticTotal(data,id,range){
  const end=Date.parse(data?.end),points=statisticBuckets(data?.series?.[id],range,end).filter(p=>p.x<end);
  return points.length&&points.every(p=>p.y!==null)?points.reduce((sum,p)=>sum+p.y,0):null;
}
export function tariffRows(widget){
  return Array.from({length:Math.min(4,Math.max(1,Math.trunc(Number(widget.tariffCount)||2)))},(_,i)=>{
    const prefix=`tariff${i+1}`;
    return {name:widget[prefix+'Name']||String(i+1),importId:widget[prefix+'ImportStatisticId']||'',exportId:widget[prefix+'ExportStatisticId']||'',
      price:widget[prefix+'Price']??.30,feedPrice:widget[prefix+'FeedPrice']??0,baseFee:widget[prefix+'BaseFee']??0,currency:widget[prefix+'Currency']??'EUR'};
  });
}
export function tariffIds(rows){
  const ids=rows.flatMap(row=>[row.importId,...(row.exportId?[row.exportId]:[])]);
  if(rows.some(row=>!row.importId)||new Set(ids).size!==ids.length)throw new Error('tariff-sources');
  return ids;
}
export function elapsedBillingDays(start,end){
  // Calendar days, with the current day charged in proportion to its real DST-aware length.
  const a=new Date(start),b=new Date(end),civil=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());
  const midnight=new Date(b);midnight.setHours(0,0,0,0);const next=new Date(midnight);next.setDate(next.getDate()+1);
  return Math.max(0,(civil(b)-civil(a))/86400000+(b-midnight)/(next-midnight));
}
export function tariffCosts(row,imported,exported,days){
  const number=v=>(typeof v==='number'||typeof v==='string'&&v.trim())&&Number.isFinite(Number(v))?Number(v):null;
  const price=number(row.price),feed=number(row.feedPrice),base=number(row.baseFee);
  if(imported===null||row.exportId&&exported===null||price===null||row.exportId&&feed===null||base===null||base<0||!Number.isFinite(days)||days<0||!/^[A-Z]{3}$/.test(row.currency))return null;
  const cost=imported*price-(exported??0)*(feed??0)+days*base;
  return Number.isFinite(cost)?cost:null;
}
export function energyStatisticsGroups(widget,locale='de',catalog=[]){
  if(!['consumption','costs'].includes(widget.energyKind))return [];
  const t=(de,en,fr)=>energyText(locale,de,en,fr),suggestions=catalog.map(row=>row.statistic_id);
  const statistic=(key,label)=>({key,label,type:'text',suggestions});
  const prefixes=widget.energyKind==='costs'?['consumption','export']:Array.from({length:Math.min(6,Math.max(1,Number(widget.seriesCount)||3))},(_,i)=>`series${i+1}`);
  const groups=[{id:'energy-native-statistics',label:t('Native HA-Langzeitstatistik','Native HA long-term statistics','Statistiques HA à long terme'),masterKey:'nativeStatisticsEnabled',defaultEnabled:false,
    hint:t('Energie-Summen in Wh/kWh/MWh. Vollständige Stunden, HA-Zählerresets berücksichtigt; Ausgabe kWh. Recorder-Quellen und Faktoren bleiben gespeichert.','Energy sums in Wh/kWh/MWh. Complete hours, HA counter resets respected; output kWh. Recorder sources and factors stay saved.','Sommes d’énergie en Wh/kWh/MWh. Heures complètes et remises à zéro HA prises en compte ; sortie kWh. Sources Recorder et facteurs conservés.'),
    fields:prefixes.map(prefix=>statistic(prefix+'StatisticId',`${widget[prefix+'Name']||({consumption:t('Bezug','Import','Importation'),export:t('Einspeisung (optional)','Export (optional)','Injection (facultative)')}[prefix])||prefix}: ${t('Statistik-ID','Statistic ID','ID de statistique')}`))}];
  if(widget.energyKind==='costs')groups.push({id:'energy-separate-tariffs',label:t('Getrennte Energietarife','Separate energy tariffs','Tarifs d’énergie distincts'),masterKey:'separateTariffsEnabled',defaultEnabled:false,
    hint:t('Eigene native Quellen und feste Preise je Tarif; keine Doppelzählung. Preise gelten für den ganzen Zeitraum, keine historische Preisrekonstruktion. Grundgebühr pro abgelaufenem Kalendertag.','Separate native sources and fixed prices per tariff; no double counting. Prices apply to the entire period, without historical price reconstruction. Base fee per elapsed calendar day.','Sources natives et prix fixes par tarif ; pas de double comptage. Prix pour toute la période, sans reconstitution des prix historiques. Frais fixes par jour civil écoulé.'),
    fields:[{key:'tariffCount',label:t('Tarifanzahl','Number of tariffs','Nombre de tarifs'),type:'number',min:1,max:4,default:2,refreshProperties:true},...tariffRows(widget).flatMap((row,i)=>{
      const p=`tariff${i+1}`,label=`${t('Tarif','Tariff','Tarif')} ${i+1}: `;
      return [{key:p+'Name',label:label+t('Name','Name','Nom'),type:'text',default:String(i+1)},
        statistic(p+'ImportStatisticId',label+t('Bezug · Statistik-ID','Import · statistic ID','Importation · ID de statistique')),
        statistic(p+'ExportStatisticId',label+t('Einspeisung · Statistik-ID (optional)','Export · statistic ID (optional)','Injection · ID de statistique (facultative)')),
        {key:p+'Price',label:label+t('Bezugspreis je kWh','Import price per kWh','Prix d’achat par kWh'),type:'number',default:.30,step:.001},
        {key:p+'FeedPrice',label:label+t('Vergütung je kWh','Export credit per kWh','Rémunération par kWh'),type:'number',default:0,step:.001},
        {key:p+'BaseFee',label:label+t('Grundgebühr je Tag','Base fee per day','Frais fixes par jour'),type:'number',default:0,min:0,step:.01},
        {key:p+'Currency',label:label+t('Währung (ISO-Code)','Currency (ISO code)','Devise (code ISO)'),type:'text',default:'EUR'}];
    })]});
  return groups;
}
