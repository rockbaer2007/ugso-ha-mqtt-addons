// Original HA-native player options; existing projects keep their previous UI.
export const mediaAttributes=['media_artist','media_album_artist','media_album_name','shuffle','repeat'];
export const repeatModes=Object.freeze(['off','one','all']);
export const mediaOptions=w=>({enabled:w.deviceKind==='media'&&w.mediaExtrasEnabled===true,
  stop:w.mediaExtrasEnabled!==true||w.mediaShowStop!==false,
  shuffle:w.mediaExtrasEnabled===true&&w.mediaShowShuffle!==false,
  repeat:w.mediaExtrasEnabled===true&&w.mediaShowRepeat!==false});
export const mediaGroups=[
 {id:'media-extras',label:'Mediaplayer-Erweiterungen',masterKey:'mediaExtrasEnabled',defaultEnabled:false,fields:[
  {key:'mediaShowStop',label:'Stopp anzeigen',type:'checkbox',default:true},
  {key:'mediaShowShuffle',label:'Zufallswiedergabe anzeigen',type:'checkbox',default:true},
  {key:'mediaShowRepeat',label:'Wiederholung anzeigen',type:'checkbox',default:true},
  {key:'mediaShowTitle',label:'Medientitel anzeigen',type:'checkbox',default:true},
  {key:'mediaShowArtist',label:'Interpret anzeigen',type:'checkbox',default:true},
  {key:'mediaShowAlbum',label:'Album anzeigen',type:'checkbox',default:true},
 ]},
 {id:'media-sizes',label:'Mediaplayer-Größen',masterKey:'mediaSizesEnabled',defaultEnabled:false,fields:[
  {key:'mediaTitleSize',label:'Medientitelgröße (px)',type:'number',min:8,max:64},
  {key:'mediaArtistSize',label:'Interpretgröße (px)',type:'number',min:8,max:64},
  {key:'mediaAlbumSize',label:'Albumgröße (px)',type:'number',min:8,max:64},
  {key:'mediaButtonSize',label:'Bedienhöhe (px)',type:'number',min:24,max:80},
  {key:'mediaButtonFontSize',label:'Bedienschriftgröße (px)',type:'number',min:10,max:32},
 ]},
];
export function mediaSize(widget,key,min,max){
 if(widget.deviceKind!=='media'||widget.mediaSizesEnabled!==true||!['number','string'].includes(typeof widget[key])||String(widget[key]).trim()==='')return null;
 const value=Number(widget[key]);return Number.isFinite(value)?Math.max(min,Math.min(max,value)):null;
}
const labels={de:{title:'Medientitel',artist:'Interpret',album:'Album'},en:{title:'Media title',artist:'Artist',album:'Album'},fr:{title:'Titre du média',artist:'Interprète',album:'Album'}};
export function createMediaInfo(widget,doc,entry,locale){
 if(!mediaOptions(widget).enabled)return null;
 const node=doc.createElement('div');node.className='device-media-info';const rows=[];
 for(const [kind,attribute,visible,key] of [['title','media_title','mediaShowTitle','mediaTitleSize'],['artist','media_artist','mediaShowArtist','mediaArtistSize'],['album','media_album_name','mediaShowAlbum','mediaAlbumSize']]){
  if(widget[visible]===false)continue;
  const row=doc.createElement('div');row.className=`device-media-${kind}`;row.setAttribute('aria-label',(labels[locale]||labels.en)[kind]);
  const size=mediaSize(widget,key,8,64);if(size!==null)row.style.fontSize=`${size}px`;node.append(row);rows.push({row,kind,attribute});
 }
 const update=()=>{const current=entry(),available=typeof current?.state==='string'&&!['unknown','unavailable'].includes(current.state),attrs=current?.attributes||{};
  for(const {row,kind,attribute} of rows){let value=attrs[attribute];if(kind==='artist'&&(typeof value!=='string'||!value.trim()))value=attrs.media_album_artist;
   row.textContent=available&&typeof value==='string'?value:'';row.hidden=!row.textContent.trim();}
  node.hidden=rows.every(({row})=>row.hidden);
 };update();return {node,update};
}
export function styleMediaControls(widget,controls){
 if(widget.deviceKind!=='media')return;
 controls.className+=' device-media-controls';
 if(widget.mediaExtrasEnabled===true||widget.mediaSizesEnabled===true)controls.className+=' device-media-enhanced';
 if(widget.mediaSizesEnabled!==true)return;
 controls.className+=' device-media-sized';
 for(const [key,property,min,max] of [['mediaButtonSize','--media-button-height',24,80],['mediaButtonFontSize','--media-button-font-size',10,32]]){
  const value=mediaSize(widget,key,min,max);if(value!==null)controls.style.setProperty(property,`${value}px`);
 }
}
