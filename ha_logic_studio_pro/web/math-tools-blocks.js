export const mathToolTypes=['ha_js_moving_average','ha_js_counter_delta','ha_js_energy_power','ha_js_math_reset'];
export function registerMathTools(B,generator,language,_entityField,jsTypes){
 const tr=(de,en,fr)=>({de,en,fr})[language()]??en;
 const title=(block,label,name)=>{block.appendDummyInput().appendField(label).appendField(new B.FieldTextInput(name),'NAME');block.setColour('#8070ac');block.setInputsInline(false);};
 const name=block=>{const value=block.getFieldValue('NAME');if(typeof value!=='string'||!value.trim()||value.length>128)throw Error(tr('Berechnung: Namen eingeben.','Calculation: enter a name.','Calcul : saisir un nom.'));return JSON.stringify(value.trim());};
 const input=(block,code)=>{const value=code.valueToCode(block,'VALUE',0);if(!value)throw Error(tr('Berechnung: Messwert anschließen.','Calculation: connect a sample.','Calcul : connecter une mesure.'));return value;};
 B.Blocks.ha_js_moving_average={init(){
  title(this,tr('Gleitender Mittelwert','Moving average','Moyenne glissante'),'mittelwert');
  this.appendValueInput('VALUE').appendField(tr('Messwert','Sample','Mesure'));
  this.appendDummyInput().appendField(tr('letzte Werte','last samples','dernières mesures')).appendField(new B.FieldNumber(10,1,1000,1),'SAMPLES');
  this.setOutput(true,'Number');
  this.setTooltip(tr('Mittel der letzten 1–1000 gültigen Zahlen je Name. Jeder Aufruf fügt einen Messwert hinzu; zu Beginn Mittel aller bisherigen Werte. Nicht zeitgewichtet. Ungültig/unknown/unavailable ergibt null ohne neuen Messwert. Nur im Projektlauf gespeichert. Fensteränderung erfordert Zurücksetzen.','Mean of the last 1–1000 valid numbers per name. Each call adds a sample; initially averages all available samples. Not time-weighted. Invalid/unknown/unavailable returns null without adding a sample. Stored only during this project run. Reset before changing the window.','Moyenne des 1 à 1000 dernières valeurs numériques valides par nom. Chaque appel ajoute une mesure ; au début, moyenne des mesures disponibles. Non pondérée dans le temps. Valeur invalide/unknown/unavailable : null sans ajout. Mémoire limitée à cette exécution du projet. Réinitialiser avant de changer la fenêtre.'));
 }};
 generator.forBlock.ha_js_moving_average=(block,code)=>{const size=Number(block.getFieldValue('SAMPLES'));if(!Number.isSafeInteger(size)||size<1||size>1000)throw Error('Invalid average window');return [`ha.movingAverage(${name(block)},${input(block,code)},${size})`,0];};
 B.Blocks.ha_js_counter_delta={init(){
  title(this,tr('Zählerstandsdifferenz','Counter difference','Différence de compteur'),'zaehler');
  this.appendValueInput('VALUE').appendField(tr('Zählerstand','Counter reading','Relevé du compteur'));
  this.appendDummyInput().appendField(tr('bei Rückgang','on decrease','en cas de baisse')).appendField(new B.FieldDropdown([
   [tr('0 ausgeben','return 0','renvoyer 0'),'zero'],[tr('neuen Stand zählen','count new reading','compter le nouveau relevé'),'current'],[tr('negative Differenz','negative difference','différence négative'),'signed']]),'MODE');
  this.setOutput(true,'Number');
  this.setTooltip(tr('Aktueller minus letzter gültiger, nichtnegativer Zählerstand je Name. Erster Wert: 0. Bei Rückgang 0, neuen Stand oder negative Differenz wählen; danach neuer Ausgangsstand. Ungültig: null, alter Stand bleibt. Keine automatische Einheitumrechnung oder Zeitberechnung. Nur im Projektlauf gespeichert.','Current minus previous valid nonnegative reading per name. First sample: 0. On decrease choose 0, new reading or negative difference; then establishes the new baseline. Invalid: null, previous reading retained. No automatic unit or time conversion. Stored only during this project run.','Relevé actuel moins précédent relevé valide non négatif par nom. Première mesure : 0. En cas de baisse, choisir 0, nouveau relevé ou différence négative ; puis nouvelle référence. Invalide : null, référence conservée. Aucune conversion automatique d’unité ou de temps. Mémoire limitée à cette exécution du projet.'));
 }};
 generator.forBlock.ha_js_counter_delta=(block,code)=>{const mode=block.getFieldValue('MODE');if(!['zero','current','signed'].includes(mode))throw Error('Invalid counter reset mode');return [`ha.counterDelta(${name(block)},${input(block,code)},${JSON.stringify(mode)})`,0];};
 B.Blocks.ha_js_energy_power={init(){
  title(this,tr('Energie aus Leistung · kWh','Energy from power · kWh','Énergie depuis la puissance · kWh'),'energie');
  this.appendValueInput('VALUE').appendField(tr('Leistung (W)','Power (W)','Puissance (W)'));
  this.appendDummyInput().appendField(tr('Methode','Method','Méthode')).appendField(new B.FieldDropdown([
   [tr('vorheriger Wert (links)','previous sample (left)','mesure précédente (gauche)'),'left'],[tr('Trapezregel','trapezoidal','trapèzes'),'trapezoid']]),'METHOD');
  this.appendDummyInput().appendField(tr('max. Lücke (s)','max. gap (s)','intervalle max. (s)')).appendField(new B.FieldNumber(300,0.001,86400,0.001),'GAP');
  this.appendDummyInput().appendField(tr('Leistung','Power','Puissance')).appendField(new B.FieldDropdown([
   [tr('nur positive Werte','positive values only','valeurs positives uniquement'),'positive'],[tr('mit Vorzeichen','signed','avec signe'),'signed']]),'SIGN');
  this.setOutput(true,'Number');
  this.setTooltip(tr('Integriert W über die Zeit zwischen Aufrufen zu kWh je Name. Erster Wert 0; regelmäßig aufrufen. Links hält den vorherigen Wert, Trapez mittelt beide. Ungültig: null und Zeitbasis verwerfen. Große Lücken, rückläufige Uhr oder HA-Verbindungsabbruch werden nicht integriert. Positive Werte: negative Messpunkte auf 0 begrenzt. Keine Persistenz, Sensoranlage oder HA-Statistiken. Optionen erst nach Zurücksetzen ändern.','Integrates W over time between calls into kWh per name. First sample 0; call regularly. Left holds the previous sample, trapezoidal averages both. Invalid: null and discard time baseline. Long gaps, a backwards clock or HA disconnect are not integrated. Positive mode clips negative samples to 0. No persistence, sensor creation or HA statistics. Reset before changing options.','Intègre les W sur le temps entre appels en kWh par nom. Première mesure 0 ; appeler régulièrement. Gauche conserve la mesure précédente, trapèzes fait la moyenne des deux. Invalide : null et référence temporelle abandonnée. Grands intervalles, horloge reculant ou déconnexion HA non intégrés. Mode positif : mesures négatives limitées à 0. Sans persistance, création de capteur ni statistiques HA. Réinitialiser avant de changer les options.'));
 }};
 generator.forBlock.ha_js_energy_power=(block,code)=>{const method=block.getFieldValue('METHOD'),sign=block.getFieldValue('SIGN'),gap=Number(block.getFieldValue('GAP'));if(!['left','trapezoid'].includes(method)||!['positive','signed'].includes(sign)||!Number.isFinite(gap)||gap<0.001||gap>86400)throw Error('Invalid energy configuration');return [`ha.energyFromPower(${name(block)},${input(block,code)},{method:${JSON.stringify(method)},maxGapMs:${Math.round(gap*1000)},positiveOnly:${sign==='positive'}})`,0];};
 B.Blocks.ha_js_math_reset={init(){
  title(this,tr('Berechnungsreihe zurücksetzen','Reset calculation series','Réinitialiser la série de calcul'),'energie');this.setPreviousStatement(true);this.setNextStatement(true);
  this.setTooltip(tr('Löscht alle Mittelwert-, Zähler- und Energiereihen dieses Namens im aktuellen Projekt. Nächster Messwert beginnt neu; keine HA-Entität oder Historie wird gelöscht. Maximal 32 Reihen pro Projekt.','Clears all average, counter and energy series of this name in the current project. Next sample starts fresh; no HA entity or history is deleted. At most 32 series per project.','Efface toutes les séries de moyenne, compteur et énergie de ce nom dans le projet courant. La prochaine mesure recommence ; aucune entité HA ni historique supprimé. Au plus 32 séries par projet.'));
 }};
 generator.forBlock.ha_js_math_reset=block=>`ha.resetCalculation(${name(block)});\n`;
 jsTypes.push(...mathToolTypes);
}
export function addMathToolsToolbox(toolbox,mode){
 if(mode!=='js')return;
 const category=toolbox.contents?.find(c=>c.contents?.some(b=>b.type==='math_arithmetic'));
 if(!category)throw Error('Math category unavailable');
 for(const type of mathToolTypes)if(!category.contents.some(b=>b.type===type))category.contents.push({kind:'block',type,...(type==='ha_js_math_reset'?{}:{inputs:{VALUE:{shadow:{type:'math_number',fields:{NUM:type==='ha_js_energy_power'?1000:10}}}}})});
}
