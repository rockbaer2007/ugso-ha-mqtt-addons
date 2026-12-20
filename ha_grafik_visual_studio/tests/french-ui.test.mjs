import test from 'node:test';
import assert from 'node:assert/strict';
import {UI_SOURCE_TEXTS,resolveLanguage,translateUI} from '../web/localization.js';
import {FRENCH_UI} from '../web/french-catalog.js';
import {UI_EXTRA} from '../web/ui-extra-locales.js';
import {basicGroups} from '../web/basic-locales.js';
import {materialText} from '../web/material-locales.js';
test('all canonical shell texts have explicit reviewed French entries and intact placeholders',()=>{
 assert.ok(UI_SOURCE_TEXTS.length>2000);
 for(const source of UI_SOURCE_TEXTS){
  assert.ok(Object.hasOwn(FRENCH_UI,source),source);
  assert.equal(typeof FRENCH_UI[source],'string',source);assert.ok(FRENCH_UI[source].trim(),source);
  const slots=v=>(v.match(/\{\w+\}/g)||[]).sort();
  assert.deepEqual(slots(FRENCH_UI[source]),slots(source),source);
  assert.equal(translateUI(source,'de'),source);
 }
});
test('automatic and explicit app language support DE EN FR and regional HA languages',()=>{
 for(const [locale,expected]of [['fr','fr'],['fr-FR','fr'],['fr-CH','fr'],['de-DE','de'],['en-GB','en'],['it','en'],['','en']])assert.equal(resolveLanguage('auto',locale),expected);
 assert.equal(resolveLanguage('fr','de'),'fr');assert.equal(resolveLanguage('en','fr'),'en');assert.equal(resolveLanguage('de','en'),'de');assert.equal(resolveLanguage('invalid','fr'),'en');
});
test('French shell and compound status text preserve literal user data',()=>{
 assert.equal(translateUI('Einstellungen','fr'),'Paramètres');
 assert.equal(translateUI('Speichern','fr'),'Enregistrer');
 assert.equal(translateUI('2 Widgets ausgewählt','fr'),'2 widgets sélectionnés');
 assert.equal(translateUI('Zellbedingung [2]','fr'),'Condition de cellule [2]');
 assert.equal(translateUI('Speichern — Tabelle · sensor_own','fr'),'Speichern — Tableau · sensor_own');
 assert.equal(translateUI('  Speichern  ','fr'),'  Enregistrer  ');
 assert.equal(translateUI('Zustand: on','fr'),'État : on');
 assert.equal(translateUI('487 Entitäten geladen','fr'),'487 entités chargées');
 assert.equal(translateUI('487 Entitäten geladen · keine Änderungen','fr'),'487 entités chargées · aucun changement');
 assert.equal(translateUI('Runtime-Fernsteuerung','fr'),'Télécommande du runtime');
 assert.equal(translateUI('3 Widget(s) kopiert','fr'),'3 widget(s) copié(s)');
 assert.equal(translateUI('input_number.own','fr'),'input_number.own');
});
test('property group keys, select values and source objects stay unchanged',()=>{
 const group={label:'Zeilenbedingungen',fields:[{key:'mode',label:'Sortierreihenfolge',type:'select',options:[{value:'asc',label:'Aufsteigend'},{value:'desc',label:'Absteigend'}]}]};
 const before=JSON.stringify(group);
 const result=basicGroups([group],{},(g,i)=>i+'-'+g.label,'fr')[0];
 assert.equal(result.id,'0-Zeilenbedingungen');assert.equal(result.label,'Conditions des lignes');
 assert.deepEqual(result.fields[0].options.map(x=>x.value),['asc','desc']);
 assert.equal(result.fields[0].options[0].label,'Croissant');
 assert.equal(JSON.stringify(group),before);
});
test('added UI labels cover English and French without changing technical identities',()=>{
 for(const [key,row]of Object.entries(UI_EXTRA)){assert.ok(row.en&&row.fr,key);assert.ok(!row.fr.includes('undefined'),key);}
 assert.equal(materialText('Anzahl der Bedingungen','fr'),'Nombre de conditions');
 assert.equal(translateUI('Input val','fr'),'Valeur saisie');
 assert.equal(translateUI('Editor bereit','en'),'Editor ready');
 assert.equal(translateUI('Editor bereit','fr'),'Éditeur prêt');
});
