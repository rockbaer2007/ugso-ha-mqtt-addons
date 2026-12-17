import {layoutOptions,validateLayout,connectedWidgetIds} from './page-layout.js';

const messages={
 de:{title:'Seitenlayout',language:'Sprache',general:'Seiteneinstellungen',sections:'Responsive Sektionen',profiles:'Auflösungsprofile',mode:'Layout',absolute:'Freie Positionierung',flow:'Sektionen mit Umbruch',fit:'Anpassung an Fenster',none:'Originalgröße',shrink:'Auf Fensterbreite verkleinern',contain:'In Fenster einpassen',align:'Ausrichtung',start:'Links oben',center:'Zentriert',padding:'Innenabstand (px)',columnWidth:'Spaltenbreite (px)',columnGap:'Spaltenlücke (px)',rowGap:'Reihenlücke (px)',enabled:'Profile automatisch nach Fensterbreite wählen',phone:'Telefon',tablet:'Tablet',desktop:'Desktop',maxWidth:'Bis Fensterbreite (px)',width:'Breite (px)',height:'Höhe (px)',columns:'Spalten',add:'Sektion hinzufügen',name:'Name',remove:'Sektion entfernen',up:'Nach oben',down:'Nach unten',assign:'Ausgewählte Widgets zuordnen',widgets:'Widgets',unassigned:'Nicht zugeordnete Widgets bleiben in einer zusätzlichen Sektion sichtbar.',hint:'Nur die Runtime ordnet neu an. Editorpositionen bleiben erhalten. Verbundene Widgets, Leitungen und Gruppen bleiben zusammen; bei Überschneidungen hat die erste Sektion Vorrang.',cancel:'Abbrechen',apply:'Übernehmen',preview:'Vorschau nach Speichern',saveHint:'Übernehmen ändert den Entwurf. Mit Speichern oder Auto-Save sichern; die Runtime verwendet den gespeicherten Stand.',error:'Telefon-Grenze muss kleiner als Tablet-Grenze sein; Sektionen brauchen eindeutige IDs.',navigation:'Seitennavigation anzeigen',appBar:'Anwendungsleiste anzeigen',home:'Als Runtime-Startseite verwenden',empty:'Keine Widgets ausgewählt.',limit:'Höchstens 32 Sektionen.',noTabs:'Layout gilt für die Hauptseite; eigene Tabs behalten ihre freie Fläche.'},
 en:{title:'Page layout',language:'Language',general:'Page settings',sections:'Responsive sections',profiles:'Resolution profiles',mode:'Layout',absolute:'Free positioning',flow:'Wrapping sections',fit:'Fit to window',none:'Original size',shrink:'Shrink to window width',contain:'Fit inside window',align:'Alignment',start:'Top left',center:'Centered',padding:'Padding (px)',columnWidth:'Column width (px)',columnGap:'Column gap (px)',rowGap:'Row gap (px)',enabled:'Select profiles automatically by window width',phone:'Phone',tablet:'Tablet',desktop:'Desktop',maxWidth:'Up to window width (px)',width:'Width (px)',height:'Height (px)',columns:'Columns',add:'Add section',name:'Name',remove:'Remove section',up:'Move up',down:'Move down',assign:'Assign selected widgets',widgets:'Widgets',unassigned:'Unassigned widgets remain visible in an additional section.',hint:'Only runtime reflows. Editor positions are retained. Connected widgets, lines and groups stay together; the first section wins overlaps.',cancel:'Cancel',apply:'Apply',preview:'Preview after saving',saveHint:'Apply changes the draft. Save or use auto-save; runtime uses the saved project.',error:'Phone breakpoint must be below tablet breakpoint; section IDs must be unique.',navigation:'Show page navigation',appBar:'Show app bar',home:'Use as runtime home page',empty:'No widgets selected.',limit:'Maximum 32 sections.',noTabs:'Layout applies to the main page; owned tabs retain their free surface.'},
 fr:{title:'Disposition de la page',language:'Langue',general:'Réglages de page',sections:'Sections adaptatives',profiles:'Profils de résolution',mode:'Disposition',absolute:'Positionnement libre',flow:'Sections avec retour à la ligne',fit:'Adaptation à la fenêtre',none:'Taille originale',shrink:'Réduire à la largeur',contain:'Adapter à la fenêtre',align:'Alignement',start:'En haut à gauche',center:'Centré',padding:'Marge intérieure (px)',columnWidth:'Largeur de colonne (px)',columnGap:'Écart entre colonnes (px)',rowGap:'Écart entre lignes (px)',enabled:'Choisir les profils selon la largeur de fenêtre',phone:'Téléphone',tablet:'Tablette',desktop:'Ordinateur',maxWidth:'Largeur de fenêtre maximale (px)',width:'Largeur (px)',height:'Hauteur (px)',columns:'Colonnes',add:'Ajouter une section',name:'Nom',remove:'Retirer la section',up:'Monter',down:'Descendre',assign:'Affecter les widgets sélectionnés',widgets:'Widgets',unassigned:'Les widgets sans affectation restent visibles dans une section supplémentaire.',hint:'Seul le runtime réorganise la page. Les positions dans l’éditeur sont conservées. Widgets connectés, lignes et groupes restent ensemble ; la première section est prioritaire.',cancel:'Annuler',apply:'Appliquer',preview:'Aperçu après enregistrement',saveHint:'Appliquer modifie le brouillon. Enregistrer ou utiliser l’enregistrement automatique ; le runtime lit le projet enregistré.',error:'La limite téléphone doit être inférieure à la limite tablette ; les ID de section doivent être uniques.',navigation:'Afficher la navigation',appBar:'Afficher la barre d’application',home:'Utiliser comme page d’accueil runtime',empty:'Aucun widget sélectionné.',limit:'32 sections au maximum.',noTabs:'La disposition concerne la page principale ; les onglets propres gardent leur surface libre.'},
};
messages.de.selectHint='Widgets zuerst im Editor auswählen, dann hier einer Sektion zuordnen. Mehrere Widgets mit Strg+Shift+Klick auswählen. Abschnittsnamen dienen der Organisation und werden nicht als Überschrift eingeblendet.';
messages.en.selectHint='Select widgets in the editor first, then assign them here. Use Ctrl+Shift+click to select multiple widgets. Section names organize the layout; they are not rendered as headings.';
messages.fr.selectHint='Sélectionner d’abord les widgets dans l’éditeur, puis les affecter ici. Utiliser Ctrl+Maj+clic pour une sélection multiple. Les noms organisent la disposition sans être affichés comme titres.';
messages.de.error='Abmessungen und Abstände müssen im angegebenen Bereich liegen. Telefon-Grenze muss kleiner als Tablet-Grenze sein; Sektionen brauchen eindeutige IDs.';
messages.en.error='Dimensions and gaps must be within their stated ranges. Phone breakpoint must be below tablet breakpoint; section IDs must be unique.';
messages.fr.error='Dimensions et écarts doivent respecter les limites indiquées. La limite téléphone doit être inférieure à la limite tablette ; les ID de section doivent être uniques.';
export const layoutText=(key,lang='de')=>(messages[lang]||messages.en)[key]||key;
export function openPageLayout(api) {
 const surface=api.surface(),page=surface.page,draft=layoutOptions(structuredClone(page));
 const pageDraft={columnWidth:draft.columnWidth,columnGap:draft.columnGap,rowGap:draft.rowGap,navigationVisible:page.navigationVisible!==false,appBarVisible:page.appBarVisible===true,standard:page.standard===true};
 let locale=messages[document.documentElement.lang]?document.documentElement.lang:'en',tab='general';
 const dialog=document.createElement('dialog');dialog.className='page-layout-dialog';dialog.dataset.widgetLocale=locale;
 const el=(tag,text='')=>{const node=document.createElement(tag);node.textContent=text;return node;};
 const t=key=>layoutText(key,locale);
 function button(parent,key,action){const node=el('button',t(key));node.type='button';node.onclick=action;parent.append(node);return node;}
 function field(parent,key,model,prop,type='number',min=0,max=7680,choices=null){const label=el('label',t(key)),input=el(choices?'select':'input');
   if(choices)for(const [value,key]of choices){const option=el('option',t(key));option.value=value;input.append(option);}
   else input.type=type;
   input.setAttribute('aria-label',t(key));if(type==='checkbox')input.checked=model[prop];else input.value=model[prop]??'';
   if(type==='number'){input.min=min;input.max=max;input.step=1;}
   if(type==='text')input.maxLength=100;
   input.onchange=()=>{model[prop]=type==='checkbox'?input.checked:type==='number'?Number(input.value):input.value;};
   label.append(input);parent.append(label);return input;
 }
 function render(){dialog.replaceChildren();dialog.dataset.widgetLocale=locale;const head=el('header');head.append(el('strong',t('title')));const lang=el('select');lang.setAttribute('aria-label',t('language'));for(const l of Object.keys(messages)){const option=el('option',l.toUpperCase());option.value=l;lang.append(option);}lang.value=locale;lang.onchange=()=>{locale=lang.value;render();};head.append(lang);dialog.append(head);
   const nav=el('nav');nav.setAttribute('aria-label',t('title'));for(const id of ['general','sections','profiles']){const b=button(nav,id,()=>{tab=id;render();});b.setAttribute('aria-pressed',String(tab===id));}dialog.append(nav);
   const body=el('section');body.className='page-layout-body';dialog.append(body);
   if(tab==='general'){
     field(body,'mode',draft,'mode','select',0,0,[['absolute','absolute'],['sections','flow']]);
     field(body,'fit',draft,'fit','select',0,0,[['none','none'],['shrink','shrink'],['contain','contain']]);
     field(body,'align',draft,'align','select',0,0,[['center','center'],['start','start']]);
     field(body,'padding',draft,'padding','number',0,200);
     field(body,'columnWidth',pageDraft,'columnWidth','number',160,1200);field(body,'columnGap',pageDraft,'columnGap','number',0,200);field(body,'rowGap',pageDraft,'rowGap','number',0,200);
     for(const [key,prop]of [['navigation','navigationVisible'],['appBar','appBarVisible'],['home','standard']])field(body,key,pageDraft,prop,'checkbox');
   }else if(tab==='profiles'){
     field(body,'enabled',draft,'profilesEnabled','checkbox');
     for(const profile of draft.profiles){const row=el('fieldset');row.append(el('legend',t(profile.id)));if(profile.id!=='desktop')field(row,'maxWidth',profile,'maxWidth','number',240,7679);field(row,'width',profile,'width','number',240,7680);field(row,'height',profile,'height','number',240,4320);field(row,'columns',profile,'columns','number',1,12);body.append(row);}
   }else{
     body.append(el('p',t('hint')),el('p',t('selectHint')),el('p',t('unassigned')),el('p',t('noTabs')));
     draft.sections.forEach((section,index)=>{const box=el('fieldset');box.append(el('legend',section.name));field(box,'name',section,'name','text');const count=connectedWidgetIds(surface.widgets,section.widgetIds).size;box.append(el('small',`${t('widgets')}: ${count}`));const actions=el('div');actions.className='page-layout-actions';
       button(actions,'assign',()=>{const ids=api.selected();if(!ids.length){error.textContent=t('empty');return;}const selected=connectedWidgetIds(surface.widgets,ids);for(const other of draft.sections)other.widgetIds=other.widgetIds.filter(id=>!selected.has(id));section.widgetIds=[...selected];render();});
       const up=button(actions,'up',()=>{[draft.sections[index-1],draft.sections[index]]=[section,draft.sections[index-1]];render();});up.disabled=index===0;
       const down=button(actions,'down',()=>{[draft.sections[index+1],draft.sections[index]]=[section,draft.sections[index+1]];render();});down.disabled=index===draft.sections.length-1;
       button(actions,'remove',()=>{draft.sections.splice(index,1);render();});box.append(actions);body.append(box);
     });
     button(body,'add',()=>{if(draft.sections.length>=32){error.textContent=t('limit');return;}draft.sections.push({id:`section-${Date.now()}-${draft.sections.length}`,name:`${t('sections')} ${draft.sections.length+1}`,widgetIds:[]});render();});
   }
   body.append(el('p',t('saveHint')));const error=el('p');error.className='page-layout-error';error.setAttribute('role','alert');body.append(error);
   const footer=el('footer');button(footer,'cancel',()=>dialog.close());button(footer,'apply',()=>{
     if([...dialog.querySelectorAll('input')].some(input=>!input.reportValidity()))return;
     try{validateLayout(draft);for(const [key,min,max]of [['columnWidth',160,1200],['columnGap',0,200],['rowGap',0,200]])if(!Number.isInteger(pageDraft[key])||pageDraft[key]<min||pageDraft[key]>max)throw new Error('dimensions');}catch{error.textContent=t('error');return;}
     const {columnWidth,columnGap,rowGap,...layout}=draft;
     api.apply({...pageDraft,layout:{...layout,profiles:draft.profiles.map(p=>{const row={...p};if(!Number.isFinite(row.maxWidth))delete row.maxWidth;return row;})}});dialog.close();
   });dialog.append(footer);
 }
 render();document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();return dialog;
}
