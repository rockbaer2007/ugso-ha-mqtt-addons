// Original implementation; behavior aligned with ioBroker's documented AVG/PLAUS.
export const aggregateTypes = new Set(['AVG','PLAUS']);
export const aggregateDefinitions = ['AVG','PLAUS'].map(type => ({type,category:'arithmetic',
  description:type==='AVG'?'Mittelwert aus 2–16 Eingängen.':'Plausibilitätsprüfung: nur Werte mit Abstand < DELTA zu mindestens einem anderen Eingang. DELTA 0 nutzt alle; ohne Paar werden alle verwendet und ERR ist TRUE.',
  inputs:type==='PLAUS'?[{id:'DELTA',type:'REAL',default:3}]:[],
  extensible:{prefix:'IN',type:'REAL',min:2,max:16,count:2,default:0},
  outputs:type==='AVG'?[{id:'OUT',type:'REAL'}]:['MIN','MAX','AVG','ERR'].map(id=>({id,type:id==='ERR'?'BOOL':'REAL'})),params:[]}));

export function aggregateValues(type,values,delta=0) {
  if(!['AVG','PLAUS'].includes(type)||!Array.isArray(values)||values.length<2||values.length>16||values.some(v=>typeof v!=='number'||!Number.isFinite(v)))throw Error('AVG/PLAUS requires 2–16 finite numeric inputs');
  if(typeof delta!=='number'||!Number.isFinite(delta)||delta<0)throw Error('DELTA must be finite and non-negative');
  let used=values,err=false;
  if(type==='PLAUS'&&delta>0){used=values.filter((v,i)=>values.some((other,j)=>i!==j&&Math.abs(v-other)<delta));if(!used.length){used=values;err=true;}}
  const scale=Math.max(...used.map(Math.abs));
  const fraction=scale?used.reduce((sum,value)=>sum+value/scale/used.length,0):0;
  const average=Math.max(-1,Math.min(1,fraction))*scale;
  return type==='AVG'?{OUT:average}:{MIN:Math.min(...used),MAX:Math.max(...used),AVG:average,ERR:err};
}

export function aggregateTemplate(type,args) {
  const values=Object.entries(args).filter(([id])=>/^IN\d+$/.test(id)).map(([,value])=>value);
  const delta=args.DELTA??'0';
  return `{% set xs=[${values.join(',')}] %}
{% set delta=${delta} %}
{% set ns=namespace(used=[],sum=0) %}
{% for x in xs %}{% set pair=namespace(found=false) %}{% set i=loop.index0 %}
{% for y in xs %}{% if loop.index0 != i and (x-y)|abs < delta %}{% set pair.found=true %}{% endif %}{% endfor %}
{% if ${type==='AVG'?'true':'delta == 0 or pair.found'} %}{% set ns.used=ns.used+[x] %}{% endif %}{% endfor %}
{% set err=ns.used|length == 0 %}{% set used=ns.used if ns.used else xs %}
{% set scale=used|map('abs')|max %}
{% for x in used %}{% set ns.sum=ns.sum+(x/scale)/(used|length) if scale else 0 %}{% endfor %}
{% set average=([-1,([1,ns.sum]|min)]|max)*scale %}
{{ {'value':${type==='AVG'?"{'OUT':average}":"{'MIN':used|min,'MAX':used|max,'AVG':average,'ERR':err}"}} }}`;
}
