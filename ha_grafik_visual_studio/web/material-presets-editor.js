import {MATERIAL_PRESETS,planMaterialPreset,applyMaterialPreset} from './material-presets.js';
import {materialAppearance} from './material-color-schemes.js';
const words={
 de:{title:'Material-Darstellungsvorlagen',compact:'Kompakt',comfortable:'Ausgewogen',large:'Groß',apply:'Übernehmen',cancel:'Abbrechen',preview:'Schematische Vorschau',hint:'Nur Darstellung im Projektentwurf. Entitäten, Aktionen, Inhalte, Farben, Geometrie und Stilzuweisungen bleiben erhalten. Danach das Projekt speichern. Stilvorlagen, CSS und dynamische Bindungen können die Darstellung überlagern.',sample:'Lokale Beispieldaten, keine HA-Verbindung und keine Aktionen.',replace:'Aufgelistete vorhandene Darstellungswerte ersetzen',changes:'Änderungen',skipped:'Nicht unterstützte Widgets bleiben unverändert',empty:'Keine Änderungen',error:'Auswahl oder Einstellungen wurden geändert. Dialog neu öffnen.',widget:'Widget',field:'Eigenschaft',before:'Vorher',after:'Nachher',missing:'Nicht gesetzt'},
 en:{title:'Material appearance presets',compact:'Compact',comfortable:'Balanced',large:'Large',apply:'Apply',cancel:'Cancel',preview:'Schematic preview',hint:'Presentation in the project draft only. Entities, actions, content, colours, geometry and style assignments are retained. Save the project afterwards. Style templates, CSS and dynamic bindings may override the appearance.',sample:'Local sample data; no HA connection or actions.',replace:'Replace the listed existing presentation values',changes:'Changes',skipped:'Unsupported widgets remain unchanged',empty:'No changes',error:'Selection or settings changed. Open the dialog again.',widget:'Widget',field:'Property',before:'Before',after:'After',missing:'Not set'},
 fr:{title:'Préréglages de présentation Material',compact:'Compact',comfortable:'Équilibré',large:'Grand',apply:'Appliquer',cancel:'Annuler',preview:'Aperçu schématique',hint:'Présentation dans le brouillon uniquement. Entités, actions, contenu, couleurs, géométrie et affectations de style sont conservés. Enregistrez ensuite le projet. Les modèles de style, le CSS et les liaisons dynamiques peuvent modifier le résultat.',sample:'Exemples locaux ; aucune connexion HA ni action.',replace:'Remplacer les valeurs de présentation existantes indiquées',changes:'Modifications',skipped:'Les widgets non compatibles restent inchangés',empty:'Aucune modification',error:'La sélection ou les réglages ont changé. Rouvrez la fenêtre.',widget:'Widget',field:'Propriété',before:'Avant',after:'Après',missing:'Non défini'},
};
export const materialPresetText=(key,locale='de')=>(words[locale]||words.en)[key]||key;
export function materialPresetPreview(widget,doc,context={}) {
  const appearance=materialAppearance(widget,context),root=doc.createElement('div');root.className='material-preset-preview';root.inert=true;
  Object.assign(root.style,{backgroundColor:widget.backgroundColor||appearance.background,color:widget.textColor||appearance.text,
    fontSize:`${Math.max(8,Math.min(80,Number(widget.fontSize)||16))}px`,borderRadius:`${Math.max(0,Math.min(80,Number(widget.cornerRadius)||0))}px`});
  // Schematic renderer intentionally accepts no runtime callbacks, HTML, URLs,
  // images, timers, observers, history queries or imported widget content.
  const shape=doc.createElement('div'),label=doc.createElement('span');root.append(shape,label);
  label.textContent=String(widget.labelText||widget.label||'Material').slice(0,100);
  const kind=widget.materialKind;shape.className='material-preset-shape';shape.style.color=widget.primaryColor||appearance.primary;
  if(['list','icon-list','table','alerts','layout','calendar'].includes(kind)) {
    for(let i=0;i<3;i++){const row=doc.createElement('div');row.textContent=kind==='calendar'?`${i+1} · 12:00`:`${i+1} · Material`;
      row.style.minHeight=`${Math.min(70,Number(widget.rowHeight)||32)}px`;row.style.marginBottom=`${Math.min(16,Number(widget.rowGap??widget.viewGap)||2)}px`;
      if(kind==='calendar')row.style.fontSize=`${Number(widget.fcEventFontSize)||14}px`;shape.append(row);}
  } else if(['progress','progress-circular','slider','slider-round','chart'].includes(kind)) {
    shape.classList.add('material-preset-track');shape.style.borderBottomWidth=`${Number(widget.trackWidth??widget.lineWidth)||3}px`;shape.textContent='25 · 50 · 75';
  } else if(kind==='value') {shape.textContent='42.5';shape.style.fontSize=`${Number(widget.valueFontSize??widget.fontSize)||24}px`;
  } else if(kind==='icon') {shape.textContent='◉';shape.style.fontSize=`${Number(widget.iconSize)||32}px`;
  } else {shape.textContent=kind==='switch'||kind==='checkbox'?'●  ○':kind==='card'?'Material':'Aa 123';shape.style.fontSize=`${Number(widget.inputTextFontSize??widget.titleFontSize??widget.fontSize)||16}px`;}
  return root;
}
export function openMaterialPresets({widgets,definitionFor,fieldEnabled=()=>true,locale='de',context={},apply,doc=document}) {
  const t=key=>materialPresetText(key,locale),el=(tag,text,className)=>{const node=doc.createElement(tag);if(text!==undefined)node.textContent=text;if(className)node.className=className;return node;};
  const original=JSON.parse(JSON.stringify(widgets)),dialog=el('dialog',undefined,'material-presets-dialog');
  const cards=el('div',undefined,'material-preset-cards'),details=el('div',undefined,'material-preset-changes');
  const confirmation=el('label',undefined,'material-preset-confirm'),checkbox=el('input');checkbox.type='checkbox';confirmation.append(checkbox,doc.createTextNode(t('replace')));
  const status=el('p');status.setAttribute('role','status');
  const actions=el('div',undefined,'material-preset-actions'),cancel=el('button',t('cancel')),submit=el('button',t('apply'));cancel.type=submit.type='button';submit.disabled=true;actions.append(cancel,submit);
  const heading=el('h2',t('title'));heading.id='material-presets-title';dialog.setAttribute('aria-labelledby',heading.id);
  dialog.append(heading,el('p',t('hint')),el('p',t('sample')),cards,details,confirmation,status,actions);doc.body.append(dialog);
  let plan=null;const buttons=[];const refresh=()=>{submit.disabled=!plan?.changes || Boolean(plan.conflicts&&!checkbox.checked);};
  for(const preset of MATERIAL_PRESETS) {
    const candidate=planMaterialPreset(original,definitionFor,preset,fieldEnabled),card=el('section'),button=el('button',t(preset));button.type='button';button.dataset.preset=preset;button.setAttribute('aria-pressed','false');
    const first=candidate.rows[0],source=original.find(widget=>widget.id===first?.id);
    card.append(el('h3',t('preview')),button);
    if(source)card.append(materialPresetPreview({...source,...Object.fromEntries(first.changes.map(change=>[change.key,change.value]))},doc,context));
    card.append(el('small',`${candidate.rows.length} ${t('widget')} · ${candidate.changes} ${t('changes')}`));cards.append(card);buttons.push(button);
    button.onclick=()=>{plan=candidate;checkbox.checked=false;buttons.forEach(other=>other.setAttribute('aria-pressed',String(other===button)));details.replaceChildren();
      const table=el('table'),head=el('tr');for(const key of ['widget','field','before','after'])head.append(el('th',t(key)));table.append(head);
      for(const row of plan.rows)for(const change of row.changes){const line=el('tr');for(const text of [row.label,change.key,change.before??t('missing'),change.value])line.append(el('td',String(text)));table.append(line);}
      details.append(table);status.textContent=`${plan.changes||t('empty')} · ${t('skipped')}: ${plan.skipped.length}`;confirmation.hidden=!plan.conflicts;refresh();};
  }
  confirmation.hidden=true;checkbox.onchange=refresh;
  const activeHints={de:'Nur Felder aus bereits aktiven Eigenschafts- und CSS-Gruppen werden angeboten. Die Vorschau zeigt das erste kompatible Widget mit Beispieldaten.',en:'Only fields in already active property and CSS groups are offered. The preview shows the first compatible widget with sample data.',fr:'Seuls les champs des groupes de propriétés et CSS déjà actifs sont proposés. L’aperçu montre le premier widget compatible avec des exemples.'};
  dialog.insertBefore(el('p',activeHints[locale]||activeHints.en),cards);
  const close=()=>{dialog.close();dialog.remove();};cancel.onclick=close;
  dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
  submit.onclick=()=>{try{const updated=applyMaterialPreset(plan,widgets,definitionFor,{replace:checkbox.checked,fieldEnabled});apply(updated,plan);close();}catch{status.textContent=t('error');submit.disabled=true;}};
  dialog.showModal();cancel.focus();return dialog;
}
