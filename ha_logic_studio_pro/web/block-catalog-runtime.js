import {catalogDescription} from './block-catalog-descriptions.js';
// Isolated catalog workspaces only. No project, generator or HA connection access.
export function createBlockCatalogTools(B,{setLanguage,toolboxFor,jsTypes,themeFor}) {
  const tr=(locale,de,en,fr)=>({de,en,fr})[locale]??en;
  function catalogEntries(locale,mode) {
    setLanguage(locale);
    const toolbox=toolboxFor(locale,mode),entries=[],seen=new Set();
    function add(spec,category,colour) {
      if(!B.Blocks[spec.type]||seen.has(spec.type))return;
      seen.add(spec.type);entries.push({spec:structuredClone(spec),type:spec.type,category,colour});
    }
    function walk(node,category='',colour='#557fa3') {
      if(node.kind==='category') {
        category=node.name;colour=node.colour??colour;
        if(node.custom==='VARIABLE') for(const type of ['variables_get','variables_set','math_change'])add({type},category,colour);
        if(node.custom==='PROCEDURE') for(const type of ['procedures_defnoreturn','procedures_defreturn','procedures_callnoreturn','procedures_callreturn'])add({type},category,colour);
        if(node.custom==='UGSO_FUNCTIONS') for(const type of ['procedures_defnoreturn','procedures_defreturn','procedures_callnoreturn','procedures_callreturn','ugso_function_result'])add({type},category,colour);
      }
      if(node.kind==='block')add(node,category,colour);
      for(const child of node.contents??[])walk(child,category,colour);
    }
    walk(toolbox);
    const compatibility=tr(locale,'Import / Kompatibilität','Import / compatibility','Import / compatibilité');
    if(mode==='js'){for(const type of jsTypes)if(!seen.has(type))add({type},compatibility,'#8058a5');}
    else {for(const type of ['ha_state_trigger','ha_action'])if(!seen.has(type))add({type},compatibility,'#8058a5');}
    return entries;
  }
  function prepare(workspace,spec,mode) {
    workspace.ugsoJs=mode==='js';workspace.callmebotCatalogs={};
    return B.serialization.blocks.append(structuredClone(spec),workspace);
  }
  function fallback(locale,type,label) {
    const rules=[
      [/data_define/,['Definiert einen eigenen virtuellen Datenpunkt und stellt seinen gespeicherten Wert wieder her.','Defines a project-owned virtual data point and restores its saved value.','Définit un point virtuel du projet et restaure sa valeur.']],
      [/data_set/,['Schreibt einen Wert in einen zuvor definierten Datenpunkt.','Writes a value to a previously defined data point.','Écrit une valeur dans un point déjà défini.']],
      [/notify|callmebot|sendto|awtrix/,['Sendet die angegebenen Daten an den konfigurierten Empfänger beziehungsweise verarbeitet dessen Antwort. Empfänger und Freigaben vorher einrichten.','Sends the supplied data to the configured recipient or processes its response. Configure the recipient and permissions first.','Envoie les données au destinataire configuré ou traite sa réponse. Configurer le destinataire et les autorisations.']],
      [/calendar/,['Fragt Termine aus einem freigegebenen HA-Kalender für den gewählten Zeitraum ab beziehungsweise liefert das Ergebnis.','Queries permitted HA calendar events for the selected period or provides the result.','Consulte les événements autorisés du calendrier HA pour la période choisie ou fournit le résultat.']],
      [/trigger|(?:^|_)on_|cron|schedule|sun|startup|project_start/,['Startet die verbundenen Aktionen beim eingestellten Ereignis oder stellt Auslöserdaten bereit. Bedingungen und Zeitangaben am Block einstellen.','Starts the connected actions for the configured event or provides trigger data. Set the block conditions and timing.','Lance les actions lors de l’événement configuré ou fournit ses données. Régler conditions et horaires sur le bloc.']],
      [/state|attribute|entity|object_get|exists|get_value/,['Liest oder prüft den ausgewählten Zustand, ein Attribut oder einen Objektwert. Auswahl und Werttyp am Block beachten.','Reads or checks the selected state, attribute or object value. Observe the selection and value type.','Lit ou vérifie l’état, l’attribut ou la valeur d’objet sélectionné. Respecter la sélection et le type de valeur.']],
      [/action|control|toggle|press|number|set_value|text/,['Verarbeitet den angegebenen Wert beziehungsweise führt die gewählte Aktion aus. Ziele und Eingänge am Block festlegen.','Processes the supplied value or performs the selected action. Configure its target and inputs.','Traite la valeur fournie ou exécute l’action choisie. Définir cible et entrées sur le bloc.']],
      [/timeout|interval|pause|timer|debounce|throttle/,['Steuert eine Wartezeit oder zeitabhängige Ausführung. Namen und Zeitangaben bestimmen den betroffenen Ablauf.','Controls a delay or timed execution. Names and timing determine the affected sequence.','Commande une attente ou une exécution temporisée. Les noms et durées déterminent la séquence concernée.']],
      [/variables_|math_change/,['Liest oder verändert eine Projektvariable. Die Variable im Block auswählen.','Reads or changes a project variable. Select the variable in the block.','Lit ou modifie une variable du projet. Choisir la variable sur le bloc.']],
      [/procedures_/,['Definiert eine wiederverwendbare Funktion oder ruft sie mit ihren Argumenten auf. Namen, Eingänge und Rückgabe müssen zusammenpassen.','Defines a reusable function or calls it with arguments. Names, inputs and return values must match.','Définit une fonction réutilisable ou l’appelle avec ses arguments. Noms, entrées et valeurs de retour doivent correspondre.']],
    ];
    const row=rules.find(([pattern])=>pattern.test(type));
    return row?row[1][['de','en','fr'].indexOf(locale)]:tr(locale,
      `Verwendet „${label}“ als Ausdruck oder Anweisung. Die beschrifteten Eingänge liefern Werte, verbundene Anweisungen bilden den Ablauf.`,
      `Uses “${label}” as an expression or statement. Labelled inputs provide values; connected statements form the sequence.`,
      `Utilise « ${label} » comme expression ou instruction. Les entrées fournissent les valeurs ; les instructions connectées forment la séquence.`);
  }
  function getBlockCatalog(locale='de',mode='js') {
    if(!['de','en','fr'].includes(locale)||!['js','yaml'].includes(mode))throw Error('Invalid catalog locale/mode');
    const workspace=new B.Workspace();workspace.ugsoJs=mode==='js';
    try {return catalogEntries(locale,mode).map(entry=>{
      let block;
      try {
        block=prepare(workspace,entry.spec,mode);
        const label=entry.type==='iob_selector'?tr(locale,'ioBroker-Selektor','ioBroker selector','Sélecteur ioBroker'):block.toString(180).replace(/\s+/g,' ').trim()||entry.type;
        const tooltip=String(block.getTooltip()??'').trim();
        return {...entry,label,description:catalogDescription(entry.type,locale)||tooltip||fallback(locale,entry.type,label),hasMutator:typeof block.decompose==='function',
          shape:block.outputConnection?'value':block.previousConnection?'statement':'root'};
      } catch(error) {throw Error('Catalog definition '+entry.type+': '+error.message);}
      finally {block?.dispose(false);}
    });} finally {workspace.dispose();}
  }
  let renderer;
  function renderCatalogImage(host,entry,locale='de',mode='js') {
    setLanguage(locale);
    if(!renderer||renderer.host!==host) {
      renderer?.workspace.dispose();
      renderer={host,workspace:B.inject(host,{readOnly:true,scrollbars:false,trashcan:false,sounds:false,theme:themeFor?.(mode),
        media:new URL('./vendor/blockly-media/',import.meta.url).href})};
    }
    const workspace=renderer.workspace;workspace.clear();
    if(themeFor)workspace.setTheme(themeFor(mode));
    const block=prepare(workspace,entry.spec,mode);block.initSvg();block.render();
    const size=block.getHeightWidth(),width=Math.ceil(size.width)+24,height=Math.ceil(size.height)+24;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.setAttribute('width',String(width));svg.setAttribute('height',String(height));svg.setAttribute('viewBox',`0 0 ${width} ${height}`);
    const defs=workspace.getParentSvg().querySelector('defs');if(defs)svg.append(defs.cloneNode(true));
    const style=document.createElementNS(svg.namespaceURI,'style');
    style.textContent='.blocklyText{font:500 11pt sans-serif;fill:#fff}.blocklyEditableText>rect{fill:#fff;fill-opacity:.6}.blocklyNonEditableText>rect{fill:#fff;fill-opacity:.3}.blocklyEditableText>.blocklyText,.blocklyNonEditableText>.blocklyText{fill:#111}.blocklyIconSymbol{fill:#fff}.blocklyIconShape{fill:#00a}.blocklyDropdownArrow{fill:#111}';svg.append(style);
    const root=block.getSvgRoot(),group=root.cloneNode(true);
    // Export computed Blockly theme styles, including current field classes, into the standalone SVG.
    const originals=[root,...root.querySelectorAll('*')],copies=[group,...group.querySelectorAll('*')];
    const properties=['fill','fill-opacity','stroke','stroke-width','stroke-opacity','font-family','font-size','font-weight','text-anchor'];
    originals.forEach((node,index)=>{const style=getComputedStyle(node);for(const property of properties)copies[index].style.setProperty(property,style.getPropertyValue(property));});
    group.setAttribute('transform','translate(12 12)');svg.append(group);
    return {svg:new XMLSerializer().serializeToString(svg),width,height};
  }
  return {getBlockCatalog,renderCatalogImage,disposeCatalogRenderer(){renderer?.workspace.dispose();renderer=undefined;}};
}
