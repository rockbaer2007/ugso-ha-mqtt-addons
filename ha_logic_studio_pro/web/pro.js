import {renderYamlPreview} from './yaml-preview.js?v=0.1.93';
import {emptyPlan} from './core.js?v=0.1.160';
import {categoryEntities} from './iobroker-category.js';
import {createEntityPicker, loadEntityPage} from './entity-picker.js?v=0.1.131';
import {entityList, toggleEntityList} from './block-entity-list.js';
import {helperDomains, helperSpec, helperIssue, provisionHelper} from './iobroker-create-state.js';
import {ioBrokerSources} from './iobroker-import-format.js';
import {openVirtualPoints,virtualPoints,setVirtualMapping,jsonMessages} from './virtual-points.js';
import {parseDocument} from './vendor/pro-yaml.js';
import {makeYaml, validateYaml, importHaJson, readRuleFields, makeRulesJavaScript, ruleWeekdays, maxRuleGroupDepth} from './pro-yaml-model.js?v=0.1.100';
import {connectLanguage, locales, translate} from './i18n.js';
import {translatePro} from './pro-locales.js?v=0.1.160';
import {mountCodeEditor} from './vendor/pro-code.js';
import {mountYamlEditor} from './vendor/yaml-editor.js?v=0.1.92';
import {checkHaYaml} from './yaml-ha-check.js?v=0.1.91';
import {attachBlockCatalog} from './block-catalog-entry.js?v=0.1.152';
import {refreshTemplateSources,renderTemplateTree,chooseNewTemplate,mountTemplateProject} from './template-studio.js';
import {packageIcon} from './package-model.js';
import {packageText} from './package-locales.js';
import {packageKind} from './sensor-platforms.js';
import {openEntityUsage,usageMessages} from './entity-usage.js?v=0.1.160';
import {openRecipes,openProjectVersions} from './project-library.js?v=0.1.162';
import {recipeText} from './recipes.js';

const $ = id => document.getElementById(id);
const editor = $('editor');
const templateTree = $('ha-template-tree');
const studioLayout = $('studio-layout');
const projectSidebar = $('project-sidebar');
const projectSplitter = $('project-splitter');
const projects = new Map();
const openTabs = new Set();
const icons = {yaml: '{ }', rules: 'ϟ', blocks: '', 'blocks-js': '', flow: '', javascript: 'JS', typescript: 'TS', template:''};
const runnable = type => ['javascript', 'typescript', 'blocks-js', 'flow'].includes(type);
const checkpoints = new Map();
const unsavedProjects = new Set();
let flowProjectId, legacyChecked = false;
let runtimeJobs = {};
let runtimeRequest = false;
let protocolClearing = false;
const runtimeState = id => runtimeJobs[id]?.state ?? 'stopped';
const runtimeActive = id => ['starting', 'running'].includes(runtimeState(id));
let active;
let blocks;
let blocksRender;
let yamlDialogAction;
let flowFrame;
let codeEditor;
let nextId = 0;
let protocolHidden = false;
let protocolRight = false;
let protocolUrl;
let projectFilter;
let projectDraft;
let sortingProjects = false;
let draggedProject;
const collapsedProjectGroups = new Set();
const projectFolders = new Map([['common', 'Allgemeine Skripte'], ['global', 'Globale Skripte'], ['', 'Hauptordner']]);
const projectStorageKey = 'ha-logic-studio-pro-projects-v1';
const recoveryKey = projectStorageKey + '-recovery';
let projectRevision = null;
let pendingSave;
let saveInProgress;
const languageKey = 'ha-logic-studio-pro-language';
let locale = 'de';
attachBlockCatalog({button:$('open-block-catalog'),dialog:$('block-catalog-dialog'),frame:$('block-catalog-frame'),getLanguage:()=>locale});
let expertMode = false;
try {
  const saved = localStorage.getItem(languageKey);
  if (locales.includes(saved)) locale = saved;
} catch {}

function projectMessage(text) {
  $('project-message').textContent = translatePro(text, locale);
  $('project-message').hidden = !text;
}

const editable = ['name', 'source', 'workspace', 'fields', 'graph', 'autostart', 'sharedScripts', 'haLink', 'recipe'];
function snapshot(project) {
  return structuredClone(Object.fromEntries(editable.map(key => [key, project[key]])));
}

function hasUnsavedChanges(id) {
  const project = projects.get(id);
  const saved = checkpoints.get(id);
  return unsavedProjects.has(id) || Boolean(project && saved &&
    editable.some(key => JSON.stringify(project[key]) !== JSON.stringify(saved[key])));
}

function refreshRuntimeControls(id = active) {
  const dirty = hasUnsavedChanges(id);
  refreshTabSaveState();
  if (id === active) {
    for (const control of editor.querySelectorAll('.editor-commit, .editor-discard')) {
      control.disabled = !dirty;
    }
    editor.querySelector('.yaml-ha-link')?.dispatchEvent(new Event('project-changed'));
  }
  for (const control of document.querySelectorAll('[data-runtime-project]')) {
    if (control.dataset.runtimeProject !== id) continue;
    if (control.dataset.runtimeRestart === 'true') {
      control.disabled = sortingProjects || runtimeRequest || dirty;
    } else updateEngineControl(control, id);
  }
  if (flowProjectId === id && active === id) sendFlowDiagnosis();
}

function sendFlowDiagnosis() {
  if (flowProjectId !== active) return;
  const job = runtimeJobs[active];
  flowFrame?.contentDocument?.dispatchEvent(new CustomEvent('pro-fbd-diagnosis', {
    detail: job?.state === 'running' && !hasUnsavedChanges(active) ? job.diagnosis : undefined,
  }));
}

function captureFlow() {
  const project = projects.get(flowProjectId);
  const doc = flowFrame?.contentDocument;
  if (!project || !doc?.documentElement.hasAttribute('data-pro-plan-loaded')) return;
  doc.dispatchEvent(new CustomEvent('pro-fbd-read', {detail: ({plan}) => {
    project.graph = {...project.graph, plan};
  }}));
}

function commitEditor(id) {
  return commitEditors([id]);
}

function commitEditors(ids) {
  if (ids.includes(active)) {
    if (projects.get(active).type === 'flow') captureFlow();
    if (blocks) projects.get(active).workspace = blocks.snapshot();
  }
  const changes = ids.filter(hasUnsavedChanges).map(id => ({
    id, previous: checkpoints.get(id), wasNew: unsavedProjects.has(id), saved: snapshot(projects.get(id)),
  }));
  if (!changes.length) return true;
  for (const {id, saved} of changes) {
    checkpoints.set(id, saved);
    unsavedProjects.delete(id);
  }
  const accepted = saveProjects();
  if (!accepted) {
    for (const {id, previous, wasNew} of changes) {
      checkpoints.set(id, previous);
      if (wasNew) unsavedProjects.add(id);
    }
  }
  for (const {id} of changes) refreshRuntimeControls(id);
  return accepted;
}

function saveProjects() {
  const entries = [...projects].filter(([id]) => !unsavedProjects.has(id)).map(([id, {protocol, running, problem, ...draft}]) =>
    [id, {...draft, ...checkpoints.get(id)}]);
  const tree = {folders: [...projectFolders], projects: entries, expertMode};
  try {
    localStorage.setItem(recoveryKey, JSON.stringify({revision: projectRevision, tree}));
  } catch {
    if (projectRevision === null) {
      projectMessage('Projektbaum konnte nicht gespeichert werden.');
      return false;
    }
  }
  pendingSave = tree;
  void flushProjects();
  return true;
}

function flushProjects() {
  if (saveInProgress) return saveInProgress;
  if (projectRevision === null || !pendingSave) return;
  saveInProgress = writePendingProjects().finally(() => { saveInProgress = undefined; });
  return saveInProgress;
}

async function writePendingProjects() {
  try {
    while (pendingSave) {
      const tree = pendingSave;
      const response = await fetch('./api/pro-projects', {
        method: 'PUT', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({revision: projectRevision, tree}),
      });
      if (response.status === 409) {
        projectRevision = null;
        projectMessage('Der Projektbaum wurde in einem anderen Browser geändert. Sichere den lokalen Entwurf über das Projektmenü.');
        return;
      }
      if (!response.ok) throw new Error('Save failed');
      projectRevision = (await response.json()).revision;
      if (tree === pendingSave) {
        pendingSave = undefined;
        try { localStorage.removeItem(recoveryKey); } catch {}
      } else {
        try { localStorage.setItem(recoveryKey, JSON.stringify({revision: projectRevision, tree: pendingSave})); } catch {}
      }
    }
    projectMessage('');
  } catch {
    projectMessage('Projektbaum konnte nicht auf dem Server gespeichert werden. Der lokale Entwurf ist im Projektmenü verfügbar.');
  }
}

function loadProjectTree(saved) {
    if (!Array.isArray(saved?.folders) || !Array.isArray(saved?.projects)) return;
    expertMode = saved.expertMode === true;
    for (const [id, name] of saved.folders) {
      if (typeof id === 'string' && typeof name === 'string' && !projectFolders.has(id)) projectFolders.set(id, name);
    }
    for (const [id, draft] of saved.projects) {
      if (!/^\d+$/.test(id) || !draft || !Object.hasOwn(icons, draft.type) || typeof draft.name !== 'string') continue;
      projects.set(id, {...draft, folder: projectFolders.has(draft.folder) ? draft.folder : '',
        protocol: [], running: runnable(draft.type) ? false : undefined});
      checkpoints.set(id, snapshot(projects.get(id)));
      nextId = Math.max(nextId, Number(id));
    }
}

async function restoreProjects() {
  let legacy, recovery;
  try { legacy = JSON.parse(localStorage.getItem(projectStorageKey)); } catch {}
  try { recovery = JSON.parse(localStorage.getItem(recoveryKey)); } catch {}
  try {
    const response = await fetch('./api/pro-projects');
    if (!response.ok) throw new Error('Load failed');
    const {revision, tree, next_id} = await response.json();
    projectRevision = revision;
    nextId = Math.max(nextId, Number(next_id ?? 0));
    if (recovery?.tree && (recovery.revision === revision || (revision === 0 && recovery.revision === null))) {
      loadProjectTree(recovery.tree);
      saveProjects();
    } else if (tree) {
      loadProjectTree(tree);
      if (recovery?.tree) projectMessage('Ein älterer lokaler Entwurf ist im Projektmenü verfügbar.');
    } else if (legacy?.projects?.length || legacy?.folders?.length > 3) {
      loadProjectTree(legacy);
      saveProjects();
    }
  } catch {
    loadProjectTree(recovery?.tree ?? legacy);
    projectMessage('Projektbaum konnte nicht vom Server geladen werden.');
  }
}

function sidebarBounds() {
  const style = getComputedStyle(studioLayout);
  const min = parseFloat(style.getPropertyValue('--sidebar-min'));
  const max = studioLayout.clientWidth - projectSplitter.offsetWidth - parseFloat(style.getPropertyValue('--editor-min'));
  return [Math.min(min, max), max];
}

let sidebarMeasureFrame;
function scheduleSidebarMeasure() {
  if (sidebarMeasureFrame !== undefined) return;
  sidebarMeasureFrame = requestAnimationFrame(() => {
    sidebarMeasureFrame = undefined;
    const list = $('projects');
    const listLeft = list.getBoundingClientRect().left;
    const range = document.createRange();
    let rowsWidth = 0;
    for (const label of list.querySelectorAll('.project-row-name, summary > span')) {
      const row = label.closest('summary, .project-row');
      const ancestor = row.matches('summary') ? row.parentElement.parentElement : row.parentElement;
      if (ancestor.closest('details:not([open])') || !label.getClientRects().length) continue;
      range.selectNodeContents(label);
      const style = getComputedStyle(label);
      const actions = label.nextElementSibling?.getBoundingClientRect().width ?? 0;
      rowsWidth = Math.max(rowsWidth, label.getBoundingClientRect().left - listLeft +
        range.getBoundingClientRect().width + parseFloat(style.paddingLeft) +
        parseFloat(style.paddingRight) + actions);
    }
    const sidebarStyle = getComputedStyle(projectSidebar);
    const padding = parseFloat(sidebarStyle.paddingLeft) + parseFloat(sidebarStyle.paddingRight);
    const controlsWidth = id => [...$(id).children]
      .filter(child => !child.hidden && child.id !== 'project-menu')
      .reduce((width, child) => width + child.getBoundingClientRect().width, 0);
    const toolbarWidth = Math.max(controlsWidth('project-header'), controlsWidth('project-filters')) + 4;
    const automaticLimit = Math.max(toolbarWidth + padding, studioLayout.clientWidth * 0.5);
    const width = Math.ceil(Math.min(automaticLimit,
      Math.max(toolbarWidth, rowsWidth + list.offsetWidth - list.clientWidth) + padding));
    studioLayout.style.setProperty('--sidebar-min', width + 'px');
    updateSplitterAria();
  });
}

function updateSplitterAria() {
  const [min, max] = sidebarBounds();
  projectSplitter.setAttribute('aria-valuemin', Math.round(min));
  projectSplitter.setAttribute('aria-valuemax', Math.round(max));
  projectSplitter.setAttribute('aria-valuenow', projectSidebar.offsetWidth);
}

function setSidebarWidth(width) {
  const [min, max] = sidebarBounds();
  studioLayout.style.setProperty('--sidebar-width', width <= min ? 'var(--sidebar-min)' : Math.min(max, width) + 'px');
  updateSplitterAria();
}

let sidebarDrag;
projectSplitter.onpointerdown = event => {
  if (event.button !== 0 || sidebarDrag) return;
  sidebarDrag = {pointerId: event.pointerId, x: event.clientX, width: projectSidebar.offsetWidth};
  projectSplitter.setPointerCapture(event.pointerId);
  projectSplitter.dataset.dragging = '';
  studioLayout.dataset.resizing = '';
  projectSplitter.focus();
  event.preventDefault();
};
projectSplitter.onpointermove = event => {
  if (sidebarDrag?.pointerId === event.pointerId) {
    setSidebarWidth(sidebarDrag.width + event.clientX - sidebarDrag.x);
  }
};
projectSplitter.onlostpointercapture = () => {
  sidebarDrag = undefined;
  delete projectSplitter.dataset.dragging;
  delete studioLayout.dataset.resizing;
};
projectSplitter.onkeydown = event => {
  const [min, max] = sidebarBounds();
  const width = projectSidebar.offsetWidth;
  const target = {ArrowLeft: width - 16, ArrowRight: width + 16, Home: min, End: max}[event.key];
  if (target === undefined) return;
  event.preventDefault();
  setSidebarWidth(target);
};
new ResizeObserver(updateSplitterAria).observe(projectSidebar);
new ResizeObserver(scheduleSidebarMeasure).observe(studioLayout);
new MutationObserver(scheduleSidebarMeasure).observe(projectSidebar, {
  childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['open'],
});

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(text, action) {
  const node = element('button', text);
  node.type = 'button';
  node.onclick = action;
  return node;
}

function recordProtocol(project, text, error = false, line) {
  if (!text) return;
  if (error) setProjectProblem(project, true);
  const entries = project.protocol;
  const last = entries.at(-1);
  if (last?.text === text && last.error === error && last.line === line) return;
  entries.push({time: new Date().toLocaleTimeString(), text, error, line});
  if (entries.length > 200) entries.shift();
  if (projects.get(active) === project) renderProtocol();
}

function protocolEntries(project) {
  const runtime = runtimeJobs[active]?.messages ?? [];
  return [...(project?.protocol ?? []), ...runtime.map(entry => ({...entry,
    time: new Date(entry.time).toLocaleString(), text: 'Runtime · ' + entry.text}))];
}

function setProjectProblem(project, problem) {
  if (Boolean(project.problem) === problem) return;
  project.problem = problem;
  renderProjectList();
}

function renderProtocol() {
  const project = projects.get(active);
  $('protocol').hidden = !project || protocolHidden;
  $('protocol-show').hidden = !project || !protocolHidden;
  $('editor-layout').dataset.dock = project && !protocolHidden && protocolRight ? 'right' : 'bottom';
  const dock = $('protocol-dock');
  dock.title = protocolRight ? 'Protokoll unten anordnen' : 'Protokoll rechts anordnen';
  dock.setAttribute('aria-label', dock.title);
  dock.innerHTML = protocolRight
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 14h18"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M14 4v16"/></svg>';
  const lines = $('protocol-lines');
  const entries = protocolEntries(project);
  lines.replaceChildren(...entries.map(entry => {
    const line = element('p', `[${entry.time}] ${entry.text}`);
    line.dataset.error = String(entry.error);
    if (codeEditor && entry.error && Number.isInteger(entry.line) && entry.line > 0 &&
        ['javascript', 'typescript'].includes(project?.type)) {
      const label = {de: 'Zeile', en: 'Line', fr: 'Ligne'}[document.documentElement.lang] ?? 'Zeile';
      line.append(' ', button(label + ' ' + entry.line, () => codeEditor?.goToLine(entry.line)));
    }
    return line;
  }));
  if (project && !entries.length) lines.append(element('p', 'Noch keine Protokolleinträge.'));
  lines.scrollTop = lines.scrollHeight;
}

$('protocol-dock').onclick = () => {
  protocolRight = !protocolRight;
  renderProtocol();
};
$('protocol-hide').onclick = () => {
  protocolHidden = true;
  renderProtocol();
  $('protocol-show').focus();
};
$('protocol-show').onclick = () => {
  protocolHidden = false;
  renderProtocol();
  $('protocol-hide').focus();
};
$('protocol-download').href = '#protocol';
$('protocol-clear').onclick = async () => {
  const id = active, project = projects.get(id);
  if (!project || protocolClearing) return;
  protocolClearing = true;
  $('protocol-clear').disabled = true;
  try {
    // Discard in-flight polls so pre-clear messages cannot reappear.
    runtimePollGeneration++;
    const response = await fetch('./api/pro-runtime', {method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({id, command: 'clear-log'})});
    const result = await response.json();
    if (!response.ok) throw Error(result.error || 'Protokoll konnte nicht geleert werden.');
    project.protocol = [];
    syncRuntime(result);
    renderProtocol();
  } catch (error) { recordProtocol(project, error.message, true); }
  finally { protocolClearing = false; $('protocol-clear').disabled = false; }
};
$('protocol-download').onclick = event => {
  const project = projects.get(active);
  if (!project) {
    event.preventDefault();
    return;
  }
  if (protocolUrl) URL.revokeObjectURL(protocolUrl);
  const lines = protocolEntries(project).map(({time, text}) => `[${time}] ${text}`);
  protocolUrl = URL.createObjectURL(new Blob(
    [[project.name, ...lines].join('\n') + '\n'], {type: 'text/plain;charset=utf-8'},
  ));
  const link = event.currentTarget;
  link.href = protocolUrl;
  link.download = (project.name.replace(/[^\p{L}\p{N}_-]+/gu, '_') || 'logic-studio') + '.protokoll.txt';
};

function add(project) {
  const id = String(++nextId);
  projects.set(id, {...project, autostart: false, protocol: []});
  unsavedProjects.add(id);
  show(id);
}

async function replaceLibraryProject(id, replacement) {
  if (hasUnsavedChanges(id) || unsavedProjects.has(id)) throw Error('Unsaved project');
  await flushProjects();
  if (projectRevision === null || pendingSave) throw Error('Unsaved tree');
  const runtimeResponse = await fetch('./api/pro-runtime');
  if (!runtimeResponse.ok) throw Error('Runtime unavailable');
  const jobs = await runtimeResponse.json();
  if (runtimeRequest || ['starting','running'].includes(jobs[id]?.state)) throw Error('Stop project first');
  const {protocol, running, problem, ...draft} = structuredClone(replacement);
  draft.autostart = false;
  if (!projectFolders.has(draft.folder)) draft.folder = '';
  const entries = [...projects].filter(([key]) => !unsavedProjects.has(key)).map(([key, p]) => {
    const {protocol, running, problem, ...stored} = p;
    return [key, key === id ? draft : {...stored, ...checkpoints.get(key)}];
  });
  if (!projects.has(id)) entries.push([id, draft]);
  const response = await fetch('./api/pro-projects', {method:'PUT', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({revision:projectRevision,tree:{folders:[...projectFolders],projects:entries,expertMode}})});
  if (!response.ok) throw Error('Project conflict');
  projectRevision = (await response.json()).revision;
  projects.set(id, {...draft, protocol:[]});
  checkpoints.set(id,snapshot(draft));
  nextId = Math.max(nextId,Number(id));
  show(id,true);
}
const libraryOptions = () => ({locale,projects:()=>projects,create:draft=>add({...draft,folder:''}),replace:replaceLibraryProject});
$('open-recipes').onclick=()=>openRecipes(libraryOptions());
$('open-project-versions').onclick=()=>openProjectVersions(libraryOptions());

const projectFilters = [
  ['running', 'M9 5v14m6-14v14', 'Nur laufende Skripte anzeigen', (_, id) => runtimeActive(id)],
  ['stopped', 'm8 5 12 7-12 7z', 'Nur angehaltene Skripte anzeigen', (project, id) => runnable(project.type) && !runtimeActive(id)],
  ['problem', 'M12 3 2 20h20zM12 9v4m0 3h.01', 'Nur Skripte mit Problemen anzeigen', (project, id) => project.problem === true || runtimeState(id) === 'error'],
  ['blocks', null, 'Nur Blocks A anzeigen'],
  ['blocks-js', null, 'Nur Blocks JS anzeigen'],
  ['javascript', null, 'Nur JavaScript anzeigen'],
  ['typescript', null, 'Nur TypeScript anzeigen'],
  ['rules', null, 'Nur Regeln anzeigen'],
  ['flow', null, 'Nur Funktionspläne anzeigen'],
  ['yaml', null, 'Nur HA-YAML anzeigen'],
];
function scriptTypeButton(type, action) {
  const control = button('', action);
  const icon = element('span', icons[type]);
  icon.className = 'project-type-icon' + (type === 'template' ? ' template-type-icon' : '');
  icon.setAttribute('aria-hidden', 'true');
  control.dataset.scriptType = type;
  control.append(icon);
  return control;
}
function projectIconButton(path, label, action) {
  const control = button('', action);
  control.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  control.title = label;
  control.setAttribute('aria-label', label);
  return control;
}

const editorIcons = {
  locate: 'M12 2v5m0 10v5M2 12h5m10 0h5M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14z',
  restart: 'M20 10a8 8 0 1 0 0 5M20 4v6h-6',
  play: 'M7 4l14 8-14 8z',
  test: 'M8 3h8m-6 0v7l-5 9a1 1 0 0 0 1 2h12a1 1 0 0 0 1-2l-5-9V3M8 15h8',
  step: 'M3 5l10 7-10 7zM18 8v8m-4-4h8',
  preview: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  undo: 'M3 10h10a6 6 0 0 1 6 6M3 10l5-5m-5 5 5 5',
  redo: 'M21 10H11a6 6 0 0 0-6 6m16-6-5-5m5 5-5 5',
  code: 'M8 6l-6 6 6 6m8-12 6 6-6 6',
  time: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4v6l4 2',
  sun: 'M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z',
  entity: 'M9 5H5v16h14V5h-4m-6-2h6v4H9zm-1 8h8m-8 4h8m-8 3h6',
  assist: 'M4 20l12-12 4 4L8 24M13 11l4 4M19 2v4m-2-2h4M8 4v4M6 6h4',
  export: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  import: 'M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5',
  check: 'M4 22V3m0 1c5-4 10 4 16 0v10c-6 4-11-4-16 0',
  tools: 'M14 6l4 4 3-3a6 6 0 0 1-7 8l-7 7-4-4 7-7a6 6 0 0 1 8-8z',
  help: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9 9a3 3 0 1 1 3 3v2m0 3h.01',
};

const flowOutputLabels = {
  automation: 'HA-Automation · YAML',
  script: 'HA-Skript · YAML',
  blueprint: 'HA-Blueprint · YAML',
};

function toolIcon(group, icon, label, action) {
  const control = projectIconButton(editorIcons[icon], label, action);
  control.classList.add('editor-icon-button');
  control.disabled = !action;
  group.append(control);
  return control;
}

function expertTools(group, label = 'Expertenwerkzeuge') {
  const tools = element('details');
  tools.className = 'editor-expert-tools';
  const content = element('div');
  content.className = 'editor-tool-group';
  tools.append(element('summary', label), content);
  group.append(tools);
  return content;
}

function updateEngineControl(control, id) {
  const state = runtimeState(id);
  const isRunning = runtimeActive(id);
  const blocked = !isRunning && hasUnsavedChanges(id);
  const label = isRunning ? 'Runtime stoppen' : blocked ? 'Änderungen zuerst speichern oder abbrechen.' : 'In Runtime starten';
  control.dataset.runtimeProject = id;
  control.dataset.projectRun = isRunning ? 'running' : 'stopped';
  control.title = translatePro(label, locale);
  control.setAttribute('aria-label', control.title);
  control.querySelector('path').setAttribute('d', isRunning ? 'M7 5h3v14H7zm7 0h3v14h-3z' : editorIcons.play);
  control.disabled = sortingProjects || runtimeRequest || blocked;
  const status = control.parentElement.querySelector('[data-runtime-status]');
  if (status) {
    const outdated = isRunning && (hasUnsavedChanges(id) || runtimeJobs[id]?.outdated);
    status.textContent = outdated ? translatePro('Vorheriger Stand läuft · Speichern → Runtime neu starten', locale) :
      {starting: 'Runtime startet …', running: 'Skript läuft', stopped: 'Skript läuft nicht', error: 'Runtime-Fehler'}[state];
    status.classList.toggle('runtime-outdated', Boolean(outdated));
  }
}

function syncRuntime(next) {
  if (JSON.stringify(runtimeJobs) === JSON.stringify(next)) return;
  const old = runtimeJobs;
  runtimeJobs = next;
  refreshRuntimeControls();
  if ([...new Set([...Object.keys(old), ...Object.keys(next)])].some(id => old[id]?.state !== next[id]?.state)) {
    renderProjectList();
    refreshRuntimeControls();
  }
  renderProtocol();
  sendFlowDiagnosis();
}

let runtimePollGeneration = 0;
async function pollSharedHA() {
  try {
    const response = await fetch('./api/ha-runtime');
    if (!response.ok) return;
    const status = await response.json();
    const label = $('ha-runtime-status');
    if (!label) return;
    const text = status.ready ? 'HA: bereit (zentral)' : status.connected ? 'HA: wartet auf vollständigen Start' : 'HA: Verbindung wird hergestellt';
    label.textContent = translatePro(text, locale);
    label.dataset.ready = String(status.ready === true);
    label.hidden = !status.running;
  } catch {}
}
async function pollRuntime() {
  if (runtimeRequest || protocolClearing) return;
  const generation = runtimePollGeneration;
  try {
    const response = await fetch('./api/pro-runtime');
    const result = response.ok ? await response.json() : null;
    if (generation !== runtimePollGeneration || protocolClearing) return;
    if (result && !runtimeRequest) { syncRuntime(result); return; }
  } catch {}
  if (!runtimeRequest && !protocolClearing && generation === runtimePollGeneration) syncRuntime(Object.fromEntries(Object.entries(runtimeJobs)
    .map(([id, {diagnosis, ...job}]) => [id, job])));
}

async function controlRuntime(id, command) {
  const project = projects.get(id);
  if (runtimeRequest || !project) return;
  if (command !== 'stop' && hasUnsavedChanges(id)) return;
  runtimeRequest = true;
  try {
    const payload = {id, command};
    if (command !== 'stop') {
      if (unsavedProjects.has(id)) throw new Error('Projekt zuerst auf dem Server speichern.');
      await flushProjects();
      if (projectRevision === null || pendingSave || saveInProgress) throw new Error('Projekt zuerst auf dem Server speichern.');
      payload.revision = projectRevision;
      if (project.type === 'blocks-js') {
        const {generateBlocks} = await import('./vendor/pro-blocks.js');
        const saved = checkpoints.get(id);
        payload.source = generateBlocks(saved.workspace, saved.name);
      }
    }
    const response = await fetch('./api/pro-runtime', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload)});
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    syncRuntime(result);
  } catch (error) { recordProtocol(project, error.message, true); }
  finally {
    runtimeRequest = false;
    renderProjectList();
    refreshRuntimeControls();
  }
}

void pollRuntime();
setInterval(pollRuntime, 1500);
setInterval(pollSharedHA, 1500);
pollSharedHA();

function editorTools(row, project, {undo, redo} = {}) {
  const left = element('div'), right = element('div');
  left.className = 'editor-tool-group';
  right.className = 'editor-tool-group editor-tool-right';
  row.prepend(left);
  row.append(right);
  toolIcon(left, 'locate', 'Projekt in der Liste zeigen', () => {
    const item = [...$('projects').querySelectorAll('.project-row-name')]
      .find(node => node.getAttribute('aria-current') === 'true');
    for (let parent = item?.parentElement; parent; parent = parent.parentElement) {
      if (parent.tagName === 'DETAILS') parent.open = true;
    }
    item?.scrollIntoView({block: 'nearest'});
    item?.focus({preventScroll: true});
  });
  const unavailable = 'Server-Engine noch nicht verfügbar';
  const id = active;
  const canRun = runnable(project.type);
  const restart = toolIcon(left, 'restart', canRun ? 'Runtime neu starten' : unavailable,
    canRun ? () => controlRuntime(id, 'restart') : undefined);
  const play = toolIcon(left, 'play', unavailable,
    canRun ? () => controlRuntime(id, runtimeActive(id) ? 'stop' : 'start') : undefined);
  play.classList.add('engine-play');
  const status = element('span', 'Skript läuft nicht');
  left.append(status);
  if (canRun) {
    restart.dataset.runtimeProject = id;
    restart.dataset.runtimeRestart = 'true';
    restart.disabled = sortingProjects || runtimeRequest || hasUnsavedChanges(id);
    play.dataset.runtimeControl = '';
    status.dataset.runtimeStatus = '';
    updateEngineControl(play, id);
  }
  if (undo) toolIcon(left, 'undo', 'Rückgängig', undo);
  if (redo) toolIcon(left, 'redo', 'Wiederholen', redo);
  return right;
}

function editorDialog(title, content) {
  const dialog = element('dialog');
  dialog.className = 'editor-tool-dialog';
  const close = button('Schließen', () => dialog.close());
  dialog.append(element('h2', title), content, close);
  dialog.addEventListener('close', () => dialog.remove(), {once: true});
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}

function showSource(source) {
  const code = element('textarea');
  code.readOnly = true;
  code.value = source;
  code.setAttribute('aria-label', 'Quelltext');
  editorDialog('Quelltext', code);
  code.focus();
  code.select();
}

async function editorEntities(query) {
  const response = await fetch('./api/entities?q=' + encodeURIComponent(query));
  if (!response.ok) throw new Error('HA-Entitäten sind nicht verfügbar.');
  return (await response.json()).items;
}

function openBlockEntity(spec, current, apply, validate) {
  const labels = {
    de: ['Entität auswählen', 'Nach Name oder ID suchen', 'Übernehmen', 'Keine passenden Entitäten.', 'HA-Entitäten sind nicht verfügbar.', 'Passende Entitäts-ID eingeben.'],
    en: ['Choose an entity', 'Search by name or ID', 'Apply', 'No matching entities.', 'HA entities are unavailable.', 'Enter a valid entity ID.'],
    fr: ['Choisir une entité', 'Rechercher par nom ou identifiant', 'Appliquer', 'Aucune entité correspondante.', 'Les entités HA sont indisponibles.', 'Saisissez un identifiant valide.'],
  };
  const attributeLabels = {
    de: ['Attribut auswählen', 'Nach Attribut suchen', 'Übernehmen', 'Keine passenden Attribute.', 'HA-Attribute sind nicht verfügbar.', 'Attributnamen eingeben.'],
    en: ['Choose an attribute', 'Search attributes', 'Apply', 'No matching attributes.', 'HA attributes are unavailable.', 'Enter an attribute name.'],
    fr: ['Choisir un attribut', 'Rechercher un attribut', 'Appliquer', 'Aucun attribut correspondant.', 'Les attributs HA sont indisponibles.', 'Saisissez un nom d’attribut.'],
  };
  const actionLabels = {
    de: ['HA-Aktion auswählen', 'Nach Aktion suchen', 'Übernehmen', 'Keine passenden Aktionen.', 'HA-Aktionen sind nicht verfügbar.', 'Gültige Aktions-ID eingeben.'],
    en: ['Choose an HA action', 'Search actions', 'Apply', 'No matching actions.', 'HA actions are unavailable.', 'Enter a valid action ID.'],
    fr: ['Choisir une action HA', 'Rechercher une action', 'Appliquer', 'Aucune action correspondante.', 'Les actions HA sont indisponibles.', 'Saisissez un identifiant d’action valide.'],
  };
  const pickerLabels = spec.kind === 'attribute' ? attributeLabels : spec.kind === 'action' ? actionLabels : labels;
  const [entityTitle, placeholder, accept, empty, unavailable, invalid] = pickerLabels[locale] ?? pickerLabels.en;
  const title = entityTitle;
  const content = element('div');
  const input = element(spec.multiline ? 'textarea' : 'input');
  if (spec.multiline) input.rows = 3;
  input.value = current;
  input.setAttribute('aria-label', spec.kind ? title : 'entity_id');
  input.oninput = () => input.setCustomValidity('');
  const submit = () => {
    const value = input.value.trim();
    if (!validate(value)) {
      input.setCustomValidity(invalid);
      input.reportValidity();
      return;
    }
    apply(value);
    dialog.close();
  };
  const applyButton = button(accept, submit);
  applyButton.dataset.userText = '';
  const picker = createEntityPicker({locale, current, placeholder,
    selected: item => {
      if (spec.commaList) return entityList(input.value).includes(item.entity_id);
      if (spec.listOnly || (spec.structured && input.value.trim().startsWith('['))) {
        try { return JSON.parse(input.value).includes(item.entity_id); } catch { return false; }
      }
      return input.value === item.entity_id;
    },
    onClear: () => { input.value = ''; input.setCustomValidity(''); },
    onSelect: ({entity_id}) => {
      if (spec.commaList) {
        input.value = toggleEntityList(input.value, entity_id);
        picker.setCurrent(input.value);
      } else if (spec.listOnly || (spec.structured && input.value.trim().startsWith('['))) {
        let existing;
        try { existing = JSON.parse(input.value); } catch {}
        const ids = new Set(Array.isArray(existing) ? existing : []);
        if (ids.has(entity_id)) ids.delete(entity_id); else ids.add(entity_id);
        input.value = JSON.stringify([...ids]);
        picker.setCurrent(input.value);
      } else {
        input.value = entity_id;
        submit();
      }
      input.setCustomValidity('');
    },
    load: async (search, {signal, offset}) => {
      const domains = spec.domains?.length ? spec.domains : spec.numeric ? ['sensor', 'input_number', 'number'] : [''];
      const attributeChoices = async () => {
        if (!spec.entity) return [];
        const response = await fetch('./api/entities?' + new URLSearchParams({q: spec.entity}), {signal});
        if (!response.ok) throw new Error(unavailable);
        const entity = (await response.json()).items.find(item => item.entity_id === spec.entity);
        return Object.keys(entity?.attributes ?? {});
      };
      const choices = spec.kind === 'attribute' ? await attributeChoices() :
        spec.loadChoices ? await spec.loadChoices(signal) : spec.choices;
      if (choices) return choices.map(item => typeof item === 'string' ? {entity_id: item, name: item} : item)
        .filter(({entity_id, name}) => (name + ' ' + entity_id).toLocaleLowerCase().includes(search.toLocaleLowerCase()));
      return loadEntityPage(search, {signal, offset, domains: domains.filter(Boolean)});
    },
  });
  const manual = element('details');
  manual.className = 'entity-manual';
  const manualTitle = {de: 'Manuelle Eingabe', en: 'Manual entry', fr: 'Saisie manuelle'};
  manual.append(element('summary', manualTitle[locale] ?? manualTitle.en));
  const manualFields = element('div');
  manualFields.className = 'entity-manual-input';
  manualFields.append(input);
  if (!spec.commaList) manualFields.append(applyButton);
  manual.append(manualFields);
  manual.open = Boolean(spec.listOnly || spec.multiline || (spec.structured && current.trim().startsWith('[')));
  content.append(picker.root, manual);
  if (spec.commaList) content.append(applyButton);
  const dialog = editorDialog(title, content);
  input.addEventListener('input', () => picker.setCurrent(input.value));
  input.onkeydown = event => { if (!spec.multiline && event.key === 'Enter') submit(); };
  dialog.addEventListener('close', () => picker.destroy(), {once: true});
  picker.focus();
  void picker.refresh();
}

function openRuleAction(current, apply, validate = value => /^[a-z0-9_]+\.[a-z0-9_]+$/.test(value), multiline = false) {
  const common = ['homeassistant.turn_on', 'homeassistant.turn_off', 'homeassistant.toggle',
    'input_number.set_value', 'input_text.set_value', 'light.turn_on', 'notify.send_message'];
  let catalog;
  openBlockEntity({kind: 'action', multiline, loadChoices: async signal => {
    if (catalog) return catalog;
    const response = await fetch('./api/rules-actions', {signal});
    if (!response.ok) return common;
    const {items} = await response.json();
    catalog = items.length ? items : common;
    return catalog;
  }}, current, apply, validate);
}

async function loadRuleTargets(kind, signal) {
  const response = await fetch('./api/rules-targets?' + new URLSearchParams({kind}), {signal});
  if (!response.ok) throw new Error('HA targets unavailable');
  const {items} = await response.json();
  return items.map(({id, name, entities}) => ({entity_id: id, name: name || id, entities}));
}

async function showSun(project) {
  try {
    const [sun] = (await editorEntities('sun.sun')).filter(item => item.entity_id === 'sun.sun');
    if (!sun) throw new Error('Entität sun.sun ist nicht verfügbar.');
    const rows = element('dl');
    for (const [key, label] of Object.entries({next_rising: 'Nächster Sonnenaufgang',
      next_setting: 'Nächster Sonnenuntergang', next_dawn: 'Nächste Morgendämmerung',
      next_dusk: 'Nächste Abenddämmerung', next_noon: 'Nächster Sonnenhöchststand',
      next_midnight: 'Nächste solare Mitternacht'})) {
      if (sun.attributes[key]) rows.append(element('dt', label),
        element('dd', new Date(sun.attributes[key]).toLocaleString(locale)));
    }
    if (!rows.children.length) rows.append(element('dd', 'Keine Sonnenzeiten verfügbar.'));
    if (projects.get(active) === project) editorDialog('Astronomische Ereignisse', rows);
  } catch (error) { recordProtocol(project, error.message, true); }
}

function debugTools(project) {
  const content = element('div');
  const show = element('label', 'Protokoll anzeigen ');
  const checkbox = element('input');
  checkbox.type = 'checkbox';
  checkbox.checked = !protocolHidden;
  checkbox.onchange = () => { protocolHidden = !checkbox.checked; renderProtocol(); };
  show.append(checkbox);
  content.append(show, button('Protokoll leeren', () => {
    project.protocol.length = 0;
    renderProtocol();
  }));
  editorDialog('Debug-Einstellungen', content);
}

function exportEditorData(name, data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'}));
  const link = element('a');
  link.href = url;
  link.download = name.replace(/[^\p{L}\p{N}_-]+/gu, '_') + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function importEditorData(project, parse) {
  const input = element('input');
  input.type = 'file';
  input.accept = '.json,.js,.txt,.xml';
  input.onchange = async () => {
    try {
      const [file] = input.files;
      if (!file || projects.get(active) !== project) return;
      if (file.size > 1_000_000) throw new Error('Datei zu groß.');
      const data = await parse(await file.text(), file.name);
      if (projects.get(active) === project && data) add(data);
    } catch (error) { recordProtocol(project, error.message, true); }
  };
  input.click();
}

function reviewIoBrokerSources(text,name,importer) {
  const entries=ioBrokerSources(text,name);
  const open=entry=>reviewIoBrokerImport(entry.name,importer(entry.source));
  if(entries.length===1){open(entries[0]);return;}
  const labels={de:['ioBroker-Skript auswählen','Skript','Import prüfen'],en:['Select ioBroker script','Script','Review import'],fr:['Choisir un script ioBroker','Script','Vérifier l’import']}[locale];
  const content=element('div'),select=element('select'),status=element('p');
  select.setAttribute('aria-label',labels[1]);
  entries.forEach((entry,index)=>select.add(new Option(entry.name,String(index))));
  content.append(select,status,button(labels[2],()=>{try{open(entries[Number(select.value)]);picker.close();}catch(error){status.textContent=error.message;}}));
  const picker=editorDialog(labels[0],content);
}

function currentHa() {
  try{return window.parent.document.querySelector('home-assistant')?.hass;}catch{return undefined;}
}


function reviewIoBrokerImport(name, workspace) {
  const definitions = new Map(virtualPoints(workspace).map(point=>[point.id,point]));
  const content = element('div');
  const rows = element('ol');
  const mappings = new Map();
  const createSources = new Set();
  let pendingCreation = false;
  const helperLabels = ({
    de: ['Helfer zuordnen', 'Helfer anlegen', 'Später zuordnen', 'Noch kein HA-Helfer zugeordnet.', 'HA-Administratorkonto erforderlich.', 'Kein unterstützter fester Startwert oder Helfertyp erkannt.', 'Helfername', 'Helfer konnte nicht angelegt werden.', 'Der Helfer wurde angelegt. Setze den Startwert in Home Assistant.'],
    en: ['Map helper', 'Create helper', 'Map later', 'No HA helper mapped yet.', 'An HA administrator account is required.', 'No supported fixed initial value or helper type detected.', 'Helper name', 'Could not create the helper.', 'The helper was created. Set the initial value in Home Assistant.'],
    fr: ['Associer un assistant', 'Créer un assistant', 'Associer plus tard', 'Aucun assistant HA associé.', 'Un compte administrateur HA est requis.', 'Aucune valeur initiale fixe ou aucun type compatible détecté.', 'Nom de l’assistant', 'Impossible de créer l’assistant.', 'L’assistant a été créé. Définissez sa valeur initiale dans Home Assistant.'],
  })[locale];
  const notes = {
    iob_http_get: ['http_get', 'Einen freigegebenen HA-REST-Befehl für GET eintragen. URL und Timeout aus dem Import in Home Assistant konfigurieren.'],
    iob_http_post: ['http_post', 'Einen freigegebenen HA-REST-Befehl mit Methode POST eintragen. Den importierten Content-Type im REST-Befehl als content_type konfigurieren, zusätzliche Request-Header unter headers. In HA payload: "{{ payload }}" konfigurieren.'],
    iob_http_response: ['http_response', 'Status, Antworttext, kleingeschriebene Antwortheader oder Fehler werden im Antwortzweig ausgewertet. Ohne HTTP-Antwort ist der Status leer.'],
    iob_trigger: ['on / on_ext', 'HA-Entität als Auslöser zuordnen und die Triggerbedingung prüfen.'],
    iob_update: ['update', 'Beschreibbaren HA-Helfer passend zum Wert wählen. Für einen numerischen Sensorwert eignet sich input_number.'],
    iob_control: ['control', 'Steuerbare HA-Entität zuordnen und den verbundenen Wert prüfen.'],
    iob_toggle: ['toggle', 'Schaltbare HA-Entität zuordnen.'],
    iob_schedule_entity: ['schedule_by_id', 'Einen HA-Datums- und Uhrzeithelfer (input_datetime) zuordnen.'],
    iob_get_dynamic_value: ['get_value_var', 'Alle berechneten ioBroker-IDs im Feld ID-Zuordnung (JSON) mit HA-Entitäten verknüpfen.'],
    iob_exists_dynamic: ['state_exists_var', ''],
    ha_js_trigger_value: ['on_source', 'Der Wert kommt aus dem umgebenden Trigger. Einheit und Datentyp des HA-Zustands prüfen.'],
    iob_get_object_async: ['get_object_async', 'HA-Entität zuordnen und für die Runtime freigeben. Im Antwortzweig liefert common.name den Anzeigenamen und common.unit die Einheit.'],
    iob_get_object_async_data: ['obj', 'Das Antwortobjekt gehört zum umgebenden asynchronen Leseblock.'],
    iob_get_value_async: ['get_value_async', 'HA-Entität zuordnen und für die Runtime zum Lesen freigeben. Der Antwortzweig erhält den Wert oder das ausgewählte Feld.'],
    iob_get_value_async_data: ['value', 'Der gelesene Wert gehört zum umgebenden asynchronen Leseblock.'],
    iob_direct: ['direct', 'Quell-ID zum Lesen und Ziel-ID als eigenen HA-Helfer zum Schreiben zuordnen. Die Option „nur bei Änderung“ wird übernommen.'],
    iob_sendto_custom: ['sendto_custom', ''],
    iob_control_ex_update: ['control_ex', ''],
    iob_control_ex_control: ['control_ex', ''],
    ha_js_system_log: ['onLog', ''],
    ha_js_system_log_data: ['onLog_data', ''],
    ha_js_script_message_request: ['sendto_otherscript', 'Empfangsadresse und Antwortverarbeitung prüfen. Ohne Antwort meldet der Block einen Timeout.'],
    ha_js_script_message_dynamic: ['sendto_otherscript', 'Der Zielausdruck muss die Empfangsadresse des Studio-Skripts liefern.'],
    ha_js_script_message_receive: ['onMessage', 'Empfangsadresse eintragen, die der Sender verwendet.'],
    ha_js_publish_mqtt: ['mqtt_sendmessage', 'MQTT-Topic und Broker-Konfiguration in HA prüfen.'],
    ha_js_awtrix_notify: ['awtrix-ng', 'MQTT-Präfix des AWTRIX-Geräts eintragen.'],
    ha_js_awtrix_sound: ['awtrix-ng_playsound', 'MQTT-Präfix des AWTRIX-Geräts eintragen.'],
  };
  const replacements = {
    exec: 'Shell-Befehl durch eine konfigurierte HA-Aktion ersetzen.',
    http_get: 'Für eine berechnete HTTP-URL zuerst einen festen HTTP(S)-Anfang mit Host und Pfad an „Text erstellen“ anschließen. Dann den HA-REST-Befehl konfigurieren.',
    http_post: 'Für eine berechnete HTTP-URL zuerst einen festen HTTP(S)-Anfang mit Host und Pfad an „Text erstellen“ anschließen. Dann den HA-REST-Befehl konfigurieren.',
    get_value_async: 'Für dieses ioBroker-Feld gibt es keine direkte HA-Zuordnung. Wähle in ioBroker Wert, Zeitstempel, Anzeigename oder Einheit und exportiere den Block erneut.',
    direct: 'Für direkte Verknüpfungen mit berechneten IDs zuerst feste Quell- und Ziel-IDs im ioBroker-Block eintragen und erneut exportieren.',
  };
  const allowedDomains = {
    iob_create_state: helperDomains,
    iob_update: ['input_boolean', 'input_number', 'input_text'],
    iob_control: ['light', 'switch', 'input_boolean', 'fan', 'input_number', 'input_text'],
    iob_toggle: ['light', 'switch', 'input_boolean', 'fan'],
    iob_schedule_entity: ['input_datetime'],
  };
  function inspect(block, path) {
    if (!block) return;
    const fields = block.fields ?? {};
    const metadata = block.extraState;
    const targets = typeof metadata?.source === 'string' ? [[metadata.source, 'ENTITY']] :
      (metadata?.sources ?? []).map((source, index) => [source, 'TARGET' + index]);
    const placeholder = block.type === 'iob_placeholder';
    const type = placeholder ? metadata?.type ?? '?' : notes[block.type]?.[0] ?? block.type;
    const command = block.inputs?.COMMAND;
    const timeComparison = placeholder && type === 'exec' &&
      (command?.block ?? command?.shadow)?.type === 'ha_js_time';
    const instruction = timeComparison ?
      'Der Zeitvergleich liefert wahr oder falsch. Verbinde ihn mit „falls“ und füge unter „mache“ die gewünschte HA-Aktion ein.' :
      placeholder && Object.hasOwn(replacements, type) ? replacements[type] :
      placeholder ? 'Platzhalter durch einen passenden Blocks-JS-Block ersetzen und Anschlüsse prüfen.' :
      notes[block.type]?.[1] ?? (targets.length ? 'Passende HA-Entität zuordnen.' : 'Block übernommen.');
    const dynamicHttp = metadata?.dynamicUrl && ['iob_http_get', 'iob_http_post'].includes(block.type);
    const suffixHint = {
      de: 'Im freigegebenen HA-REST-Befehl den Host und den festen URL-Teil fest konfigurieren. Den variablen Teil in der URL als {{ url_suffix | urlencode }} einfügen.',
      en: 'Configure a fixed host and URL prefix in the approved HA REST command. Insert the variable part into its URL as {{ url_suffix | urlencode }}.',
      fr: 'Configurez un hôte et un préfixe fixes dans la commande REST HA autorisée. Insérez la partie variable dans son URL avec {{ url_suffix | urlencode }}.',
    };
    const jsonHint = {
      de: 'Antworttyp JSON: Antwortdaten sind bereits als JSON-Wert verfügbar. Felder können direkt gelesen werden.',
      en: 'JSON response type: response data is already available as a JSON value. Read fields directly.',
      fr: 'Type de réponse JSON : les données sont disponibles sous forme de valeur JSON. Les champs peuvent être lus directement.',
    };
    const binaryHttp = placeholder && metadata?.responseType === 'arraybuffer';
    const binaryHint = {
      de: 'Antworttyp arraybuffer: HA-REST-Befehle liefern Text oder JSON. Originalbytes und byteLength stehen hier nicht zur Verfügung. Verwende einen Endpunkt, der die Bytes als Base64 in JSON liefert, und passe die Antwortverarbeitung an.',
      en: 'Response type arraybuffer: HA REST commands return text or JSON. The original bytes and byteLength are unavailable here. Use an endpoint that returns the bytes as Base64 in JSON and adapt the response handling.',
      fr: 'Type de réponse arraybuffer : les commandes REST HA renvoient du texte ou du JSON. Les octets d’origine et byteLength sont indisponibles ici. Utilisez un point de terminaison qui renvoie les octets en Base64 dans du JSON et adaptez le traitement de la réponse.',
    };
    const responseFile = placeholder && type === 'http_response_tofile';
    const responseFileHint = {
      de: 'Dieser ioBroker-Block speichert den bereits empfangenen Antwortinhalt und gibt einen temporären Dateipfad zurück. Für einen eigenständigen GET-Download kannst du in Home Assistant downloader.download_file mit URL und Dateiname verwenden. Soll genau diese Antwort gespeichert werden, übergib die Antwortdaten an einen dafür eingerichteten Dienst und passe die Blöcke an, die den Dateipfad verwenden.',
      en: 'This ioBroker block saves the response body already received and returns a temporary file path. For a standalone GET download, use downloader.download_file in Home Assistant with a URL and filename. To save this exact response, pass its body to a configured service and adapt the blocks that use the file path.',
      fr: 'Ce bloc ioBroker enregistre le contenu de la réponse déjà reçue et renvoie un chemin de fichier temporaire. Pour un téléchargement GET indépendant, utilisez downloader.download_file dans Home Assistant avec une URL et un nom de fichier. Pour enregistrer cette réponse précise, transmettez son contenu à un service configuré à cette fin et adaptez les blocs qui utilisent le chemin du fichier.',
    };
    const fileWrite = placeholder && type === 'file_write';
    const fileWriteHint = {
      de: 'Für ein Textprotokoll richte in Home Assistant die Datei-Integration mit einem festen Zielpfad ein. Verwende notify.send_message mit der Datei-Benachrichtigungsentität als Ziel und DATA als Nachricht. Die Aktion hängt Zeilen an. Wenn das Skript Dateien ersetzen, Binärdaten schreiben oder den Dateinamen zur Laufzeit wählen muss, verwende einen dafür eingerichteten Dienst.',
      en: 'For a text log, configure the Home Assistant File integration with a fixed destination path. Use notify.send_message with the file notification entity as the target and DATA as the message. The action appends lines. If the script needs to replace files, write binary data, or select the filename at runtime, use a service configured for that purpose.',
      fr: 'Pour un journal texte, configurez l’intégration Fichier de Home Assistant avec un chemin de destination fixe. Utilisez notify.send_message avec l’entité de notification de fichier comme cible et DATA comme message. L’action ajoute des lignes. Pour remplacer des fichiers, écrire des données binaires ou choisir le nom de fichier à l’exécution, utilisez un service configuré à cette fin.',
    };
    const fileRead = placeholder && ['file_read', 'file_data'].includes(type);
    const fileReadHint = {
      de: 'Für JSON oder YAML verwende in einem HA-Skript file.read_file mit file_name, file_encoding und response_variable. Der Pfad muss in Home Assistant freigegeben sein. Verarbeite danach <Antwortvariable>.data. Die allgemeine Blocks-JS-Aktion gibt diese Antwort nicht an den ioBroker-Antwortzweig weiter. Für Rohtext, Binärdaten oder den MIME-Typ brauchst du einen dafür eingerichteten Dienst.',
      en: 'For JSON or YAML, use file.read_file in a Home Assistant script with file_name, file_encoding, and response_variable. Use a path allowed in Home Assistant, then process <response_variable>.data. The generic Blocks JS action does not pass that response to the ioBroker callback. For raw text, binary data, or the MIME type, use a service configured for that purpose.',
      fr: 'Pour du JSON ou du YAML, utilisez file.read_file dans un script Home Assistant avec file_name, file_encoding et response_variable. Le chemin doit être autorisé dans Home Assistant. Traitez ensuite <variable_de_réponse>.data. L’action générique de Blocks JS ne transmet pas cette réponse au rappel ioBroker. Pour le texte brut, les données binaires ou le type MIME, utilisez un service configuré à cette fin.',
    };
    const legacyRequest = placeholder && type === 'request';
    const legacyRequestHint = {
      de: 'Ersetze request durch „HTTP GET · HA REST“ und trage einen freigegebenen HA-REST-Befehl für die ursprüngliche URL ein. Verschiebe den bisherigen Antwortzweig nach „bei Antwort“. Ersetze result durch „Antwortdaten“ im Textmodus, response.statusCode durch „Statuscode“ und error durch „Fehler“. Falls der alte Block die URL protokolliert, ergänze dafür einen Protokollblock.',
      en: 'Replace request with “HTTP GET · HA REST” and select an approved HA REST command for the original URL. Move the existing callback into the response branch. Replace result with response data in text mode, response.statusCode with the status code, and error with the error value. If the old block logs the URL, add a log block for it.',
      fr: 'Remplacez request par « HTTP GET · HA REST » et sélectionnez une commande REST HA autorisée pour l’URL d’origine. Déplacez le rappel existant dans la branche de réponse. Remplacez result par les données de réponse en mode texte, response.statusCode par le code d’état et error par la valeur d’erreur. Si l’ancien bloc journalise l’URL, ajoutez un bloc de journalisation.',
    };
    const fileEvent = placeholder && ['onFile', 'onFile_data'].includes(type);
    const fileEventHint = {
      de: 'Für Dateien auf dem HA-Dateisystem richte Folder Watcher für einen freigegebenen Ordner mit dem passenden Dateimuster ein. Verwende in einer HA-Automation einen Zustandsauslöser für die event-Entität, prüfe bei Bedarf das Attribut event_type und lies den Dateinamen aus trigger.to_state.attributes.file. ioBroker-Speicherobjekt und Dateiinhalte im Ereignis brauchen eine eigene Anbindung.',
      en: 'For files on the HA filesystem, configure Folder Watcher for an allowed folder with the matching file pattern. In a Home Assistant automation, use a state trigger for the event entity, check the event_type attribute as needed, and read the filename from trigger.to_state.attributes.file. The ioBroker storage object and file contents in the event require a separate integration.',
      fr: 'Pour les fichiers du système HA, configurez Folder Watcher sur un dossier autorisé avec le motif de fichiers voulu. Dans une automatisation Home Assistant, utilisez un déclencheur d’état sur l’entité event, vérifiez l’attribut event_type si nécessaire et lisez le nom dans trigger.to_state.attributes.file. L’objet de stockage ioBroker et le contenu du fichier dans l’événement nécessitent une intégration dédiée.',
    };
    const categoryTrigger = block.type === 'iob_category_trigger';
    const categoryMembers = block.type === 'iob_category_members';
    const selector = block.type === 'iob_selector';
    const selectorLabels = ({
      de: ['Ordne die Treffer des ioBroker-Selektors ausdrücklich HA-Entitäten zu. Die Liste bleibt fest gespeichert. Bei geänderten Treffern erneut importieren.', 'HA-Entität hinzufügen', 'Entfernen'],
      en: ['Explicitly map the ioBroker selector results to HA entities. The list is saved as a fixed selection. Import again if the results change.', 'Add HA entity', 'Remove'],
      fr: ['Associez explicitement les résultats du sélecteur ioBroker à des entités HA. La liste est enregistrée. Réimportez si les résultats changent.', 'Ajouter une entité HA', 'Retirer'],
    })[locale];
    const categoryMembersHint = {
      de: 'Gibt die beim Import zugeordneten HA-Entitäts-IDs als Liste zurück. Bei geänderter Mitgliedschaft erneut importieren.',
      en: 'Returns the HA entity IDs mapped during import as a list. Import again if membership changes.',
      fr: 'Renvoie la liste des identifiants d’entités HA associés lors de l’import. Réimportez si les membres changent.',
    };
    const categoryMembersUnsupported = {
      de: 'Aktiviere „nur Zustände“ in ioBroker, um die Kategorie einer Liste von HA-Entitäten zuzuordnen.',
      en: 'Enable “states only” in ioBroker to map the category to a list of HA entities.',
      fr: 'Activez « états uniquement » dans ioBroker pour associer la catégorie à une liste d’entités HA.',
    };
    const categoryLabels = {
      de: ['HA-Bereich oder Label zuordnen', 'Bereich', 'Label', 'HA-Katalog nicht verfügbar.', 'Die aktuellen Entitäten werden gespeichert. Bei Änderungen in HA die Kategorie erneut zuordnen. Die Runtime benötigt Lesefreigaben für die Entitäten.', 'Für diese ioBroker-Auslösebedingung gibt es keine direkte HA-Zuordnung. Prüfe insbesondere den ACK-Filter.'],
      en: ['Map to an HA area or label', 'Area', 'Label', 'HA catalog unavailable.', 'The current entities are saved. Remap the category after membership changes in HA. The runtime requires read permissions for the entities.', 'This ioBroker trigger condition has no direct HA mapping. Check the ACK filter.'],
      fr: ['Associer une zone ou une étiquette HA', 'Zone', 'Étiquette', 'Catalogue HA indisponible.', 'Les entités actuelles sont enregistrées. Refaites l’association si elles changent dans HA. La runtime a besoin des autorisations de lecture.', 'Cette condition de déclenchement ioBroker n’a pas de correspondance directe dans HA. Vérifiez le filtre ACK.'],
    }[locale];
    const logTrigger = block.type === 'ha_js_system_log' || (placeholder && type === 'onLog');
    const logData = block.type === 'ha_js_system_log_data' || (placeholder && type === 'onLog_data');
    const logHint = logTrigger ? {
      de: 'In Home Assistant system_log.fire_event aktivieren und system_log_event in der App unter runtime_events freigeben. Der Import unterstützt die Filter Warnung und Fehler.',
      en: 'Enable system_log.fire_event in Home Assistant and allow system_log_event under runtime_events in the app. The import supports the warning and error filters.',
      fr: 'Activez system_log.fire_event dans Home Assistant et autorisez system_log_event dans runtime_events dans l’application. L’importation prend en charge les filtres avertissement et erreur.',
    } : {
      de: 'Aus dem HA-Ereignis können der Meldungstext und die ioBroker-Logstufe gelesen werden.',
      en: 'The HA event provides the message text and the mapped ioBroker log level.',
      fr: 'L’événement HA fournit le texte du message et le niveau de journalisation mappé au format ioBroker.',
    };
    const customMessage = block.type === 'iob_sendto_custom';
    const customPlaceholder = placeholder && type === 'sendto_custom';
    const customHint = {
      de: 'Ordne eine HA-Skriptaktion mit Rückgabedaten zu. Gib genau diese Aktion unter runtime_write_entities frei. Die benannten Parameter und der Antwortzweig werden übernommen.',
      en: 'Map an HA script action that returns data. Allow that exact action under runtime_write_entities. Named parameters and the response branch are imported.',
      fr: 'Associez une action de script HA qui renvoie des données. Autorisez cette action précise dans runtime_write_entities. Les paramètres nommés et la branche de réponse sont importés.',
    };
    const customPlaceholderHint = {
      de: 'Aktiviere in ioBroker den Antwortzweig und vergib eindeutige Parameternamen. Namen für HA-Zielfelder wie entity_id oder target sind reserviert. Exportiere den Block anschließend erneut.',
      en: 'Enable the response branch in ioBroker and give each parameter a unique name. HA target fields such as entity_id and target are reserved. Export the block again.',
      fr: 'Activez la branche de réponse dans ioBroker et attribuez un nom unique à chaque paramètre. Les champs cibles HA comme entity_id et target sont réservés. Exportez à nouveau le bloc.',
    };
    const extendedUpdate = ['iob_control_ex_update', 'iob_control_ex_control'].includes(block.type);
    const extendedPlaceholder = placeholder && type === 'control_ex';
    const extendedUpdateHints = {
      de: ['Ordne die berechnete ioBroker-ID ausdrücklich einer passenden HA-Entität zu. Gib die Entität unter runtime_write_entities frei. Verzögerung und Abbruch vorheriger Schreibvorgänge werden übernommen.', 'ioBroker entfernt mit expire den gespeicherten Zustand nach der angegebenen Zeit in Sekunden. Ein HA-Schalterhelfer behält seinen Ein/Aus-Zustand. Der Platzhalter erhält die Eingaben und blockiert Play, bis die Logik angepasst ist. Falls du nach der Wartezeit ausschalten willst, ergänze in HA eine eigene verzögerte Ausschaltaktion.'],
      en: ['Map the computed ioBroker ID explicitly to a compatible HA entity. Allow that entity under runtime_write_entities. The delay and cancellation setting are preserved.', 'With expire, ioBroker removes the stored state after the specified number of seconds. An HA toggle helper retains its on/off state. The placeholder preserves its inputs and blocks Play until the logic is adapted. To turn the helper off after a delay, add a separate delayed turn-off action in HA.'],
      fr: ['Associez explicitement l’ID ioBroker calculé à une entité HA compatible. Autorisez cette entité dans runtime_write_entities. Le délai et l’annulation sont conservés.', 'Avec expire, ioBroker supprime l’état stocké après le nombre de secondes indiqué. Un assistant booléen HA conserve son état activé ou désactivé. Le bloc de substitution conserve ses entrées et bloque Play tant que la logique reste à adapter. Pour désactiver l’assistant après un délai, ajoutez une action de désactivation différée dans HA.'],
    };
    const dynamicExists = block.type === 'iob_exists_dynamic';
    const instanceControl = placeholder && type === 'control_instance';
    const instanceRestartHints = {
      de: 'Wähle das tatsächliche Ziel in Home Assistant. Für eine HA-App verwende hassio.app_restart mit ihrem App-Kürzel. Für eine Integration verwende homeassistant.reload_config_entry mit dem passenden Konfigurationseintrag. Beide Aktionen benötigen Adminrechte. Der importierte Block bleibt ein Platzhalter und blockiert Play bis zur Anpassung.',
      en: 'Choose the actual target in Home Assistant. For an HA app, use hassio.app_restart with its app slug. For an integration, use homeassistant.reload_config_entry with the matching configuration entry. Both actions require administrator rights. The imported block remains a placeholder and blocks Play until adapted.',
      fr: 'Choisissez la cible réelle dans Home Assistant. Pour une application HA, utilisez hassio.app_restart avec son identifiant. Pour une intégration, utilisez homeassistant.reload_config_entry avec l’entrée de configuration correspondante. Les deux actions exigent des droits administrateur. Le bloc importé reste un bloc de substitution et bloque Play tant qu’il n’a pas été adapté.',
    };
    const instanceControlHints = {
      de: 'Ordne die ioBroker-Adapterinstanz ausdrücklich dem tatsächlichen Ziel zu und führe Start oder Stopp dort aus. Der Platzhalter blockiert Play bis zur Anpassung.',
      en: 'Map the ioBroker adapter instance to the actual target explicitly and start or stop it there. The placeholder blocks Play until adapted.',
      fr: 'Associez explicitement l’instance de l’adaptateur ioBroker à la cible réelle et démarrez-la ou arrêtez-la sur ce système. Le bloc de substitution bloque Play tant qu’il n’a pas été adapté.',
    };
    const dynamicExistsHints = {
      de: 'Ordne jede berechnete ioBroker-ID im JSON-Feld ausdrücklich einer HA-Entität zu und gib diese für die Runtime frei. Eine fehlende HA-Entität liefert falsch. Fehlt die Zuordnung, meldet Play die berechnete ID.',
      en: 'Map each computed ioBroker ID to an HA entity in the JSON field and allow it in the runtime. A missing HA entity returns false. Play reports the computed ID when its mapping is missing.',
      fr: 'Associez chaque ID ioBroker calculé à une entité HA dans le champ JSON et autorisez-la dans la runtime. Une entité HA absente renvoie faux. Play indique l’ID calculé si son association manque.',
    };
    const instanceHints = metadata?.instanceAction === 'restartInstanceAsync' ? instanceRestartHints : instanceControlHints;
    const hint = instanceControl ? instanceHints[locale] ?? instanceHints.en :
      dynamicExists ? dynamicExistsHints[locale] ?? dynamicExistsHints.en :
      extendedUpdate || extendedPlaceholder ? (extendedUpdateHints[locale] ?? extendedUpdateHints.en)[Number(extendedPlaceholder)] :
      customMessage ? customHint[locale] ?? customHint.en :
      customPlaceholder ? customPlaceholderHint[locale] ?? customPlaceholderHint.en : selector ? selectorLabels[0] :
      categoryMembers ? categoryMembersHint[locale] ?? categoryMembersHint.en :
      placeholder && type === 'get_enum_members' ? categoryMembersUnsupported[locale] ?? categoryMembersUnsupported.en :
      categoryTrigger ? categoryLabels[4] : placeholder && type === 'onEnumMembers' ? categoryLabels[5] :
      logTrigger || logData ? logHint[locale] ?? logHint.en :
      fileEvent ? fileEventHint[locale] ?? fileEventHint.en :
      legacyRequest ? legacyRequestHint[locale] ?? legacyRequestHint.en :
      fileRead ? fileReadHint[locale] ?? fileReadHint.en :
      fileWrite ? fileWriteHint[locale] ?? fileWriteHint.en :
      responseFile ? responseFileHint[locale] ?? responseFileHint.en :
      binaryHttp ? binaryHint[locale] ?? binaryHint.en :
      [translatePro(instruction, locale), dynamicHttp && (suffixHint[locale] ?? suffixHint.en),
        fields.RESPONSE_TYPE === 'json' && (jsonHint[locale] ?? jsonHint.en)].filter(Boolean).join(' ');
    if (instanceControl || dynamicExists || extendedPlaceholder || extendedUpdate || customPlaceholder || logTrigger || (logData && placeholder) || fileEvent || legacyRequest || fileRead || fileWrite || responseFile || (placeholder && ['exec', 'http_get', 'http_post'].includes(type)) || dynamicHttp) {
      (block.icons ??= {}).comment ??= {text: hint, pinned: false};
    }
    const row = element('li');
    row.append(element('strong', path + ' · ' + (categoryTrigger ? 'onEnumMembers' : categoryMembers ? 'get_enum_members' : selector ? 'selector' : type)), element('p', hint));
    if (extendedUpdate || dynamicExists) {
      const label = element('label', {de: 'ID-Zuordnung (JSON)', en: 'ID mapping (JSON)', fr: 'Correspondance des ID (JSON)'}[locale] ?? 'ID mapping (JSON)');
      const input = element('input');
      input.value = fields.MAPPING;
      input.oninput = () => { fields.MAPPING = input.value; };
      label.append(' ', input);
      row.append(label);
    }
    if (customMessage) {
      const label = element('label', {de: 'HA-Skriptaktion', en: 'HA script action', fr: 'Action du script HA'}[locale] ?? 'HA script action');
      const input = element('input');
      input.placeholder = 'script.example';
      input.value = fields.ACTION ?? '';
      input.oninput = () => { (block.fields ??= {}).ACTION = input.value.trim(); };
      label.append(' ', input);
      row.append(label);
      (block.icons ??= {}).comment ??= {text: hint, pinned: false};
    }
    if (selector) {
      const selected = element('ul');
      const refresh = () => selected.replaceChildren(...metadata.entities.map(entity => {
        const item = element('li');
        const remove = button(selectorLabels[2], () => {
          metadata.entities = metadata.entities.filter(id => id !== entity);
          refresh();
        });
        remove.setAttribute('aria-label', selectorLabels[2] + ' · ' + entity);
        item.append(element('code', entity), ' ', remove);
        return item;
      }));
      const addEntity = button(selectorLabels[1], () => {
        openBlockEntity({kind: 'entity_id'}, '', value => {
          metadata.entities = categoryEntities([...metadata.entities, value]);
          refresh();
        }, value => categoryEntities([value]).length === 1 && !metadata.entities.includes(value));
      });
      refresh();
      row.append(element('code', '$(' + metadata.selector + ')'), selected, addEntity);
    }
    if (categoryTrigger || categoryMembers) {
      const select = element('select');
      select.setAttribute('aria-label', categoryLabels[0]);
      select.add(new Option(categoryLabels[0], ''));
      const members = element('p');
      const catalog = new Map();
      select.onchange = () => {
        metadata.target = catalog.get(select.value);
        members.textContent = metadata.target?.entities.join(', ') ?? '';
      };
      for (const [kind, caption] of [['area', categoryLabels[1]], ['label', categoryLabels[2]]]) {
        loadRuleTargets(kind, AbortSignal.timeout(5000)).then(items => {
          const group = element('optgroup');
          group.label = caption;
          for (const item of items) {
            const entities = categoryEntities(item.entities);
            if (!entities.length) continue;
            const key = kind + ':' + item.entity_id;
            catalog.set(key, {kind, id: item.entity_id, name: item.name, entities});
            group.append(new Option(item.name + ' (' + entities.length + ')', key));
          }
          if (group.children.length) select.append(group);
        }).catch(() => row.append(element('p', caption + ' · ' + categoryLabels[3])));
      }
      row.append(element('code', metadata.category), ' → ', select, members);
    }
    if (block.type === 'ha_js_trigger_value') row.append(element('code', fields.PART ?? ''));
    for (const [source, field] of targets) {
      if (typeof source !== 'string' || !source) continue;
      if (!mappings.has(source)) mappings.set(source, []);
      const linked = mappings.get(source);
      const line = element('p');
      const createsHelper = block.type === 'iob_create_state' && !createSources.has(source);
      const setMapping = value => {
        for (const item of linked) {
          (item.block.fields ??= {})[item.field] = value || '—';
          item.target.textContent = value || item.label;
        }
      };
      const mappingLabel = createsHelper ? helperLabels[0] : 'HA-Entität zuordnen';
      const target = button(fields[field] && fields[field] !== '—' ? fields[field] : mappingLabel, () => {
        const restrictions = linked.map(item => item.domains).filter(Boolean);
        const domains = restrictions[0]?.filter(domain => restrictions.every(allowed => allowed.includes(domain)));
        if (domains?.length === 0) return;
        openBlockEntity({kind: 'entity_id', domains}, block.fields?.[field] === '—' ? '' : block.fields?.[field] ?? '', value => {
          setMapping(value);
        }, value => /^[a-z0-9_]+\.[a-z0-9_]+$/.test(value) && (!domains || domains.includes(value.split('.')[0])));
      });
      target.dataset.userText = '';
      target.setAttribute('aria-label', 'HA-Entität zuordnen · ' + path + ' · ' + source);
      const domains = createsHelper && helperIssue(block) ? ['input_text'] : block.type === 'iob_direct' && field === 'TARGET1' ? helperDomains : allowedDomains[block.type];
      linked.push({block, field, target, label: mappingLabel, domains});
      line.append(element('code', source), ' → ', target);
      row.append(line);
      if (createsHelper) {
        createSources.add(source);
        const status = element('p');
        status.setAttribute('role', 'status');
        status.dataset.userText = '';
        const definition = definitions.get(source);
        const spec = definition?.invalidDefinition || definition?.definitionConflict ? undefined : helperSpec(block, source.replace(/^0_userdata\.0\./, '').replaceAll('.', ' ').slice(0, 100));
        const issue = definition?.issue ?? helperIssue(block);
        if(issue)status.textContent=(jsonMessages[locale]??jsonMessages.en)[issue];
        let hass;
        try { hass = window.parent.document.querySelector('home-assistant')?.hass; } catch { /* isolated preview */ }
        const form = element('div');
        form.hidden = true;
        const helperName = element('input');
        helperName.value = spec?.name ?? '';
        helperName.maxLength = 100;
        helperName.setAttribute('aria-label', helperLabels[6]);
        const later = button(helperLabels[2], () => {
          if (pendingCreation || form.dataset.created) return;
          form.hidden = true;
          setMapping('');
          status.textContent = helperLabels[3];
        });
        const create = button(helperLabels[1], () => {
          if (!spec) { status.textContent = helperLabels[5]; return; }
          if (!hass?.user?.is_admin || !hass.callWS) { status.textContent = helperLabels[4]; return; }
          form.hidden = false;
          helperName.focus();
        });
        if(issue&&!spec)create.disabled=true;
        const confirm = button(helperLabels[1], async () => {
          if (pendingCreation || form.dataset.created || !helperName.value.trim()) return;
          if (linked.some(item => item.domains && !item.domains.includes(spec.domain))) {
            status.textContent = helperLabels[5];
            return;
          }
          pendingCreation = confirm.disabled = true;
          try {
            const result = await provisionHelper(message => hass.callWS(message), {...spec, name: helperName.value.trim()});
            form.dataset.created = result.entity;
            setMapping(result.entity);
            create.disabled = later.disabled = true;
            form.hidden = true;
            status.textContent = result.initialized ? result.entity : result.entity + ' · ' + helperLabels[8];
          } catch (error) {
            status.textContent = helperLabels[7] + ' ' + (error?.message ?? '');
          } finally {
            pendingCreation = confirm.disabled = false;
          }
        });
        form.append(element('code', spec?.domain ?? ''), helperName, confirm);
        line.append(' ', create, ' ', later);
        row.append(form, status);
      }
    }
    rows.append(row);
    for (const [slot, input] of Object.entries(block.inputs ?? {})) inspect(input.block ?? input.shadow, path + '/' + slot);
    inspect(block.next?.block, path + '/↓');
  }
  workspace.blocks.blocks.forEach((block, index) => inspect(block, String(index + 1)));
  for (const linked of mappings.values()) {
    const restrictions = linked.map(item => item.domains).filter(Boolean);
    if (restrictions.length && !restrictions[0].some(domain => restrictions.every(allowed => allowed.includes(domain)))) {
      for (const {target} of linked) {
        target.disabled = true;
        target.textContent = 'Unterschiedliche HA-Entitätstypen erforderlich. Blöcke nach dem Öffnen anpassen.';
      }
    }
  }
  rows.style.maxHeight = '55vh';
  rows.style.overflowY = 'auto';
  content.append(element('p', 'Prüfe die Zuordnung und Hinweise für jeden importierten Block.'),button({de:'Virtuelle Datenpunkte · Baumansicht',en:'Virtual data points · tree',fr:'Points de données virtuels · arborescence'}[locale],()=>openVirtualPoints({
    locale,snapshot:()=>workspace,states:()=>currentHa()?.states,hass:currentHa(),pick:openBlockEntity,dialog:editorDialog,
    assign:(point,entity)=>{setVirtualMapping(workspace,point.id,entity);for(const item of mappings.get(point.id)??[])item.target.textContent=entity;},
  })), rows);
  content.append(button('Als Projekt öffnen', () => {
    if (pendingCreation) return;
    dialog.close();
    add({type: 'blocks-js', name, workspace});
  }));
  const dialog = editorDialog('ioBroker-Import prüfen', content);
}
const filterControls = element('div');
filterControls.className = 'project-filter-controls';
for (const [id, path, label, matches = project => project.type === id] of projectFilters) {
  const toggleFilter = () => {
    projectFilter = projectFilter?.id === id ? undefined : {id, matches};
    renderProjectList();
  };
  const filter = path ? projectIconButton(path, label, toggleFilter) : scriptTypeButton(id, toggleFilter);
  filter.title = label;
  filter.setAttribute('aria-label', label);
  filter.dataset.filter = id;
  filterControls.append(filter);
}
function setAllProjectGroups(open) {
  collapsedProjectGroups.clear();
  if (!open) {
    for (const folder of projectFolders.keys()) collapsedProjectGroups.add(folder);
  }
  $('projects').querySelectorAll('details').forEach(group => {
    group.open = open;
  });
}
const treeControls = element('div');
treeControls.className = 'project-tree-controls';
treeControls.append(
  projectIconButton('m8 9 4-4 4 4m-8 6 4 4 4-4', 'Alles aufklappen', () => setAllProjectGroups(true)),
  projectIconButton('m8 5 4 4 4-4m-8 14 4-4 4 4', 'Alles einklappen', () => setAllProjectGroups(false)),
);
$('project-filters').append(filterControls, treeControls);

const projectMenu = $('project-menu');
const expertModeControl = $('expert-mode');
function syncExpertMode() {
  expertModeControl.checked = expertMode;
  studioLayout.toggleAttribute('data-expert-mode', expertMode);
}
expertModeControl.onchange = () => {
  expertMode = expertModeControl.checked;
  if (!saveProjects()) expertMode = !expertMode;
  syncExpertMode();
};
const searchProjects = $('project-search');
const menuControl = projectIconButton('M12 5h.01m0 7h.01m0 7h.01', 'Projektmenü', () => {
  projectMenu.hidden = !projectMenu.hidden;
  menuControl.setAttribute('aria-expanded', String(!projectMenu.hidden));
});
menuControl.setAttribute('aria-expanded', 'false');
menuControl.setAttribute('aria-controls', 'project-menu');
const newProjectControl = projectIconButton('M12 5v14M5 12h14', 'Neues Projekt', () => {
  $('project-dialog').returnValue = '';
  $('project-dialog').showModal();
});
const folderControl = projectIconButton('M3 7h7l2 2h9v11H3zM12 11v6m-3-3h6', 'Neuen Ordner erstellen', () => {
  openFolderDialog();
});
$('project-actions').append(menuControl, newProjectControl, folderControl);

const sortControl = projectIconButton('M8 20V4m-4 4 4-4 4 4m4-4v16m-4-4 4 4 4-4', 'Projekte sortieren', () => {
  if (sortingProjects && !saveProjects()) return;
  sortingProjects = !sortingProjects;
  sortControl.setAttribute('aria-pressed', String(sortingProjects));
  sortControl.title = sortingProjects ? 'Sortierung speichern' : 'Projekte sortieren';
  sortControl.setAttribute('aria-label', sortControl.title);
  projectMessage(sortingProjects ? 'Skripte ziehen und mit den roten Pfeilen speichern.' : '');
  renderProjectList();
});
sortControl.dataset.sort = '';
sortControl.setAttribute('aria-pressed', 'false');
const searchControl = projectIconButton('M21 21l-5-5m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0z', 'Projekte suchen', () => {
  searchProjects.hidden = !searchProjects.hidden;
  searchControl.setAttribute('aria-expanded', String(!searchProjects.hidden));
  if (searchProjects.hidden) searchProjects.value = '';
  else searchProjects.focus();
  renderProjectList();
});
searchControl.setAttribute('aria-expanded', 'false');
searchControl.setAttribute('aria-controls', 'project-search');
$('project-view-actions').append(sortControl, searchControl);
const usageControl=projectIconButton('M21 21l-5-5m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0zM8 11h6m-3-3v6','Entitätsverwendung',()=>openEntityUsage({locale,
 projects:()=>{captureFlow();if(blocks&&active)projects.get(active).workspace=blocks.snapshot();return projects;},
 entities:Object.keys(currentHa()?.states??{}),open:focusEntityUsage}));
$('project-view-actions').append(usageControl);
async function focusEntityUsage(hit){
 show(hit.projectId);
 for(let attempt=0;attempt<100;attempt++){
  if(active!==hit.projectId)return;
  if(hit.path==='source'&&codeEditor){codeEditor.goToLine(hit.line);return;}
  if(hit.type==='yaml'&&hit.path==='source'){projectMessage((usageMessages[locale]??usageMessages.en).line+' '+hit.line+' · '+hit.preview);return;}
  if(hit.blockId&&blocks){document.dispatchEvent(new CustomEvent('studio-focus-block',{detail:{id:hit.blockId}}));return;}
  const doc=flowFrame?.contentDocument;
  if(hit.blockId&&doc?.documentElement.hasAttribute('data-pro-plan-loaded')){doc.dispatchEvent(new CustomEvent('studio-focus-block',{detail:{id:hit.blockId}}));return;}
  if(!hit.blockId&&hit.path!=='source'){projectMessage(hit.path+' · '+hit.preview);return;}
  await new Promise(resolve=>setTimeout(resolve,50));
 }
 projectMessage(hit.path+' · '+hit.preview);
}
const languageButtons = locales.map((value, index) => {
  const control = button(value.toUpperCase(), () => language.changeLanguage(value));
  control.setAttribute('aria-label', ['Deutsch', 'English', 'Français'][index]);
  return control;
});
$('project-languages').append(...languageButtons);

function syncLanguage() {
  const libraryText=recipeText[locale]??recipeText.en;
  $('open-recipes').textContent=libraryText.title;
  $('open-project-versions').textContent=libraryText.history;
  const usageTitle=(usageMessages[locale]??usageMessages.en).title;
  usageControl.title=usageTitle;usageControl.setAttribute('aria-label',usageTitle);
  languageButtons.forEach((control, index) => {
    control.setAttribute('aria-pressed', String(locales[index] === locale));
  });
  const doc = flowFrame?.contentDocument;
  if (doc) doc.dispatchEvent(new CustomEvent('pro-language', {detail: locale}));
}
searchProjects.oninput = renderProjectList;

function projectDropTarget(node, folder, before) {
  node.ondragover = event => {
    if (!draggedProject) return;
    event.stopPropagation();
    if (draggedProject === before) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    node.dataset.dropTarget = '';
  };
  node.ondragleave = () => delete node.dataset.dropTarget;
  node.ondrop = event => {
    if (!draggedProject) return;
    event.preventDefault();
    event.stopPropagation();
    if (draggedProject === before) return;
    const id = draggedProject;
    const project = projects.get(id);
    project.folder = folder;
    const ordered = [...projects].filter(([other]) => other !== id);
    const index = before ? ordered.findIndex(([other]) => other === before) : -1;
    ordered.splice(index < 0 ? ordered.length : index, 0, [id, project]);
    projects.clear();
    for (const entry of ordered) projects.set(...entry);
    draggedProject = undefined;
    renderProjectList();
  };
}

function projectButton(id, project) {
  const item = scriptTypeButton(project.type, () => show(id));
  if(project.graph?.editor==='package'){
    const icon=item.firstElementChild;icon.className='';icon.innerHTML=packageIcon(packageKind(project.graph.domain,project.graph.config));
  }
  item.append(document.createTextNode(' ' + project.name));
  item.setAttribute('aria-current', String(active === id));
  return item;
}

function projectRow(id, project) {
  const row = element('div');
  row.className = 'project-row';
  const name = projectButton(id, project);
  name.className = 'project-row-name';
  name.dataset.userText = '';
  name.title = project.name;
  const actions = element('div');
  actions.className = 'project-row-actions';
  if (runnable(project.type)) {
    const run = projectIconButton(editorIcons.play, 'In Runtime starten', () => controlRuntime(id, runtimeActive(id) ? 'stop' : 'start'));
    actions.append(run);
    updateEngineControl(run, id);
  }
  const remove = projectIconButton('M9 3h6l1 2h5v2H3V5h5zm-4 6h14l-1 12H6z', 'Projekt löschen: ' + project.name, () => {
    if (!window.confirm('Projekt „' + project.name + '“ löschen?')) return;
    closeTab(id);
    projects.delete(id);
    checkpoints.delete(id);
    unsavedProjects.delete(id);
    saveProjects();
    renderNavigation();
  });
  remove.dataset.projectDelete = '';
  // The embedded Funktionsplan has its own stored workspace.
  remove.disabled = sortingProjects || Boolean(project.running) || runtimeActive(id);
  const open = projectIconButton('M6 4h15v16H6v-4m0-8V4M2 12h13m-4-4 4 4-4 4', 'Projekt öffnen: ' + project.name, () => show(id));
  open.disabled = sortingProjects;
  actions.append(remove, open);
  row.append(name, actions);
  return {row, name};
}

function renderProjectList() {
  for (const filter of $('project-filters').querySelectorAll('[data-filter]')) {
    filter.setAttribute('aria-pressed', String(filter.dataset.filter === projectFilter?.id));
  }
  const query = searchProjects.value.trim().toLocaleLowerCase();
  const visible = [...projects].filter(([id, project]) => project.type !== 'template' && (sortingProjects ||
    ((!projectFilter || projectFilter.matches(project, id)) && project.name.toLocaleLowerCase().includes(query))));
  const list = $('projects');
  list.replaceChildren();
  let rootGroup;
  for (const [folder, name] of projectFolders) {
    const entries = visible.filter(([, project]) => (project.folder || '') === folder);
    const hasVisibleChild = folder === '' && visible.some(([, project]) =>
      project.folder && project.folder !== 'common' && project.folder !== 'global');
    if (!entries.length && !hasVisibleChild && !sortingProjects && (projectFilter || query)) continue;
    const group = element('details');
    group.open = sortingProjects || Boolean(query) || !collapsedProjectGroups.has(folder);
    group.ontoggle = () => {
      if (!sortingProjects && !query) {
        if (group.open) collapsedProjectGroups.delete(folder);
        else collapsedProjectGroups.add(folder);
      }
    };
    const summary = element('summary');
    summary.innerHTML = '<svg class="project-folder-icon" viewBox="0 0 24 24" aria-hidden="true"><path class="folder-closed" d="M3 5h7l2 2h9v12H3z"/><path class="folder-open" d="M3 19V5h7l2 2h7v3M3 19l3-9h16l-3 9z"/></svg>';
    const folderLabel = element('span', name);
    folderLabel.title = name;
    if (folder && folder !== 'common' && folder !== 'global') folderLabel.dataset.userText = '';
    if (folder === 'common' || folder === 'global') folderLabel.className = 'folder-label-' + folder;
    summary.append(folderLabel);
    if (folder && folder !== 'common' && folder !== 'global') {
      const rename = projectIconButton('M4 16v4h4L20 8l-4-4zM14 6l4 4',
        translatePro('Ordner umbenennen', locale), event => {
          event.preventDefault();
          openFolderDialog(folder);
        });
      rename.className = 'project-folder-rename';
      rename.disabled = sortingProjects;
      summary.append(rename);
    }
    group.append(summary);
    if (sortingProjects) projectDropTarget(group, folder);
    for (const [id, project] of entries) {
      const {row, name: item} = projectRow(id, project);
      if (sortingProjects) {
        item.draggable = true;
        item.ondragstart = event => {
          draggedProject = id;
          event.dataTransfer.setData('text/plain', project.name);
          event.dataTransfer.effectAllowed = 'move';
        };
        item.ondragend = () => {
          draggedProject = undefined;
          list.querySelectorAll('[data-drop-target]').forEach(target => delete target.dataset.dropTarget);
        };
        projectDropTarget(row, folder, id);
      }
      group.append(row);
    }
    if (folder === '') rootGroup = group;
    const isCustomFolder = folder && folder !== 'common' && folder !== 'global';
    (isCustomFolder && rootGroup ? rootGroup : list).append(group);
  }
  if (!sortingProjects && (projectFilter || query) && !visible.length) {
    const emptyFilter = element('p', 'Keine passenden Projekte.');
    emptyFilter.className = 'empty-project-filter';
    list.append(emptyFilter);
  }
  list.append(templateTree);
  renderTemplateTree(templateTree,projects,{locale,open:openTemplateSource,show,refresh:refreshTemplates,query,active,remove:id=>{
    const project=projects.get(id);if(!project||project.type!=='template')return;
    if(!window.confirm(packageText(locale).confirmDeleteDraft.replace('{name}',project.name)))return;
    closeTab(id);projects.delete(id);checkpoints.delete(id);unsavedProjects.delete(id);saveProjects();renderNavigation();
  }});
}

async function refreshTemplates(){
  try { await refreshTemplateSources(); renderProjectList(); }
  catch(error) { projectMessage(error.message); }
}
function openTemplateSource(source,item){
  add({type:'template',name:item.name,folder:'',graph:{source:{path:source.path,key:item.key,revision:source.revision},domain:item.domain,editor:item.editor,entryId:item.entryId,mqttDomain:item.mqttDomain,config:item.config,shared:item.shared,sharedEntities:item.sharedEntities,sharedEditable:item.sharedEditable,readOnly:item.editable===false,plan:{blocks:[],links:[]}}});
}

function refreshTabSaveState() {
  let dirtyTabs = 0;
  for (const tab of $('tabs').children) {
    const dirty = hasUnsavedChanges(tab.dataset.projectTab);
    if (dirty) dirtyTabs += 1;
    tab.querySelector('.project-tab-dirty').hidden = !dirty;
    const tabButton = tab.firstElementChild;
    const name = projects.get(tab.dataset.projectTab)?.name;
    if (dirty) tabButton.setAttribute('aria-label', name + ' · ' + translatePro('Ungespeicherte Änderungen', locale));
    else tabButton.removeAttribute('aria-label');
  }
  const saveAll = $('save-all-projects');
  if (saveAll) {
    saveAll.hidden = saveAll.disabled = dirtyTabs < 2;
  }
}

function renderNavigation() {
  renderProjectList();
  $('tabs').replaceChildren(...Array.from(openTabs, id => {
    const project = projects.get(id);
    const tab = element('div');
    tab.className = 'project-tab';
    tab.dataset.projectTab = id;
    const close = button('×', () => closeTab(id));
    close.setAttribute('aria-label', project.name + ' schließen');
    const tabButton = projectButton(id, project);
    tabButton.dataset.userText = '';
    const dirty = element('span');
    dirty.className = 'project-tab-dirty';
    dirty.hidden = true;
    dirty.setAttribute('aria-hidden', 'true');
    tab.append(tabButton, dirty, close);
    return tab;
  }));
  refreshTabSaveState();
  const current = $('tabs').querySelector('[aria-current="true"]');
  current?.scrollIntoView({block: 'nearest', inline: 'nearest'});
}

function leaveEditor() {
  editor.querySelector('.project-panel')?.dispatchEvent(new Event('editor-close'));
  captureFlow();
  codeEditor?.destroy();
  codeEditor = undefined;
  blocksRender = undefined;
  if (blocks) {
    projects.get(active).workspace = blocks.snapshot();
    blocks.dispose();
    blocks = undefined;
  }
  if (flowFrame) flowFrame.hidden = true;
  editor.querySelector('.project-panel')?.remove();
}

function closeTab(id) {
  openTabs.delete(id);
  if (active === id) {
    const next = [...openTabs].at(-1);
    if (next) {
      show(next);
      return;
    }
    leaveEditor();
    active = undefined;
    editor.append(empty);
    renderProtocol();
  }
  renderNavigation();
}

function show(id, refresh = false) {
  if (active === id && !refresh) return;
  leaveEditor();
  empty.remove();
  openTabs.add(id);
  active = id;
  renderNavigation();
  renderProtocol();
  const project = projects.get(id);
  if (!checkpoints.has(id)) checkpoints.set(id, snapshot(project));
  if (project.type === 'template') {
    const panel=element('section');panel.className='project-panel template-tools';editor.prepend(panel);
    mountTemplateProject(panel,project,{locale,changed:()=>{refreshTabSaveState();},saved:refreshTemplates,saveDraft:()=>commitEditor(id)});
    return;
  }
  if (project.type === 'flow') {
    const panel = element('section');
    panel.className = 'project-panel flow-tools';
    editor.prepend(panel);
    const childClick = id => flowFrame?.contentDocument?.getElementById(id)?.click();
    const right = editorTools(toolbar(panel, project), project, {
      undo: () => childClick('undo'), redo: () => childClick('redo'),
    });
    const simulation = element('div');
    simulation.className = 'editor-tool-group';
    simulation.setAttribute('role', 'group');
    simulation.setAttribute('aria-label', 'Simulation');
    right.before(simulation);
    toolIcon(simulation, 'test', '▶ Simulation', () => childClick('simulate'));
    toolIcon(simulation, 'step', 'Simulation +1 s', () => childClick('simulation-advance'));
    toolIcon(simulation, 'step', 'Einzelschritt', () =>
      flowFrame?.contentDocument?.dispatchEvent(new Event('pro-fbd-step')));
    toolIcon(simulation, 'restart', 'Simulation zurücksetzen', () => childClick('simulation-reset'));
    right.append(button('Automatisch anordnen', () =>
      flowFrame?.contentDocument?.dispatchEvent(new Event('pro-fbd-arrange'))));
    const expert = expertTools(right, 'Diagnose und Ausführung');
    toolIcon(expert, 'sun', 'Astronomische Ereignisse', () => showSun(project));
    expert.append(button('FBD → JS', () => {
      flowFrame?.contentDocument?.dispatchEvent(new CustomEvent('pro-export-js', {detail: {
        success: showSource,
        failure: error => recordProtocol(project, error, true),
      }}));
    }));
    toolIcon(expert, 'tools', 'Debug-Einstellungen', () => debugTools(project));
    const output = element('select');
    output.className = 'flow-output';
    output.setAttribute('aria-label', 'Ausgabe');
    output.disabled = true;
    output.onchange = () => {
      const target = flowFrame?.contentDocument?.getElementById('target');
      if (!target || target.value === output.value) return;
      target.value = output.value;
      target.dispatchEvent(new Event('change', {bubbles: true}));
    };
    right.append(output);
    const mode = element('select');
    for (const [value, label] of [['auto', 'Automatisch'], ['cycle', 'Fester Zyklus']]) {
      const option = element('option', label);
      option.value = value;
      mode.append(option);
    }
    mode.setAttribute('aria-label', 'FBD-Ausführung');
    const memoryOption = element('label');
    memoryOption.className = 'editor-autostart';
    const memoryToggle = element('input');
    memoryToggle.type = 'checkbox';
    memoryToggle.checked = project.graph?.retainMemory === true;
    memoryToggle.onchange = () => {
      project.graph = {...project.graph, retainMemory: memoryToggle.checked};
      refreshRuntimeControls(id);
    };
    memoryOption.append(memoryToggle, element('span', 'Zähler und Merker speichern'));
    expert.append(memoryOption);
    const interval = element('input');
    interval.type = 'number';
    interval.min = '100';
    interval.max = '60000';
    interval.setAttribute('aria-label', 'Zyklus in Millisekunden');
    mode.value = project.graph?.mode ?? 'auto';
    interval.value = project.graph?.interval ?? 200;
    interval.hidden = mode.value !== 'cycle';
    mode.onchange = interval.onchange = () => {
      interval.hidden = mode.value !== 'cycle';
      project.graph = {...project.graph, mode: mode.value, interval: Number(interval.value)};
      refreshRuntimeControls(id);
    };
    expert.append(mode, interval);
    toolIcon(right, 'preview', 'Ausgabe ansehen', () => childClick('export'));
    const syncOutput = () => {
      const control = editor.querySelector('.flow-output');
      const target = flowFrame?.contentDocument?.getElementById('target');
      if (!control || !target) return;
      if (!control.options.length) {
        for (const option of target.options) {
          const label = flowOutputLabels[option.value];
          if (!label) continue;
          const copy = element('option', label);
          copy.value = option.value;
          control.append(copy);
        }
      }
      control.value = target.value;
      control.disabled = false;
    };
    let flowLoaded = false;
    const loadFlow = () => {
      const doc = flowFrame.contentDocument;
      if (flowLoaded || !doc?.documentElement.hasAttribute('data-embedded-pro')) return;
      flowLoaded = true;
      if (!legacyChecked && !project.graph.plan) {
        doc.dispatchEvent(new CustomEvent('pro-fbd-read', {detail: ({plan}) => {
          if (plan.blocks.length) project.graph.plan = plan;
        }}));
      }
      legacyChecked = true;
      const saved = checkpoints.get(id);
      const planWasDirty = JSON.stringify(project.graph.plan) !== JSON.stringify(saved.graph?.plan);
      doc.documentElement.setAttribute('data-pro-plan-loaded', '');
      doc.dispatchEvent(new CustomEvent('pro-fbd-load', {detail: project.graph.plan}));
      flowProjectId = id;
      captureFlow();
      if (!planWasDirty) saved.graph = {...saved.graph, plan: structuredClone(project.graph.plan)};
      refreshRuntimeControls(id);
    };
    if (flowFrame && flowProjectId !== id) {
      flowFrame.remove();
      flowFrame = undefined;
      flowProjectId = undefined;
    }
    if (!flowFrame) {
      flowFrame = element('iframe');
      flowProjectId = id;
      flowFrame.title = 'Funktionsplan';
      flowFrame.src = './funktionsplan.html?v=0.1.160&pro=' + locale;
      flowFrame.addEventListener('pro-fbd-ready', () => { loadFlow(); syncOutput(); syncLanguage(); });
      flowFrame.addEventListener('load', () => {
        const doc = flowFrame.contentDocument;
        loadFlow();
        doc?.addEventListener('pro-fbd-render', () => {
          syncOutput();
          if (flowLoaded && active === id) {
            captureFlow();
            refreshRuntimeControls(id);
          }
        });
        syncOutput();
        const bottom = doc?.getElementById('bottom');
        if (bottom) bottom.hidden = true;
        for (const id of ['status', 'issues']) {
          const node = doc?.getElementById(id);
          if (!node) continue;
          let previous;
          const sync = () => {
            const current = node.textContent.trim();
            if (current === previous) return;
            previous = current;
            const success = 'Grundprüfung erfolgreich. Ausgabevorschau vor Verwendung kontrollieren.';
            const problem = id === 'issues' && Boolean(current) &&
              !locales.some(value => current === translate(success, value));
            if (id === 'issues') setProjectProblem(project, problem);
            recordProtocol(project, current, problem);
          };
          new MutationObserver(sync).observe(node, {childList: true, characterData: true, subtree: true});
          sync();
        }
        syncLanguage();
      });
      editor.append(flowFrame);
    }
    flowFrame.hidden = false;
    loadFlow();
    syncOutput();
    return;
  }
  const panel = element('section');
  panel.className = 'project-panel';
  editor.append(panel);
  if (project.type === 'yaml') renderYaml(panel, project);
  if (project.type === 'rules') renderRules(panel, project);
  if (project.type === 'blocks' || project.type === 'blocks-js') renderBlocks(panel, project, id);
  if (project.type === 'javascript' || project.type === 'typescript') renderJavaScript(panel, project);
}

function toolbar(panel, project) {
  const row = element('div');
  row.className = 'editor-toolbar';
  const name = element('input');
  name.value = project.name;
  name.maxLength = 100;
  name.setAttribute('aria-label', 'Projektname');
  name.oninput = () => {
    project.name = name.value.trim() || project.name;
    renderNavigation();
    refreshRuntimeControls();
  };
  name.onchange = () => { name.value = project.name; };
  row.append(name);
  const id = active;
  if (['javascript', 'typescript', 'flow', 'blocks-js'].includes(project.type)) {
    const label = element('label');
    label.className = 'editor-autostart';
    const toggle = element('input');
    toggle.type = 'checkbox';
    toggle.checked = project.autostart === true;
    toggle.onchange = () => {
      project.autostart = toggle.checked;
      refreshRuntimeControls(id);
    };
    label.append(toggle, element('span', 'Beim Start der App ausführen'));
    row.append(label);
  }
  const save = button('Speichern', () => commitEditor(id));
  const saveAll = button('Alles speichern', () => {
    if (openTabs.size > 1) commitEditors([...openTabs]);
  });
  saveAll.id = 'save-all-projects';
  const cancel = button('Abbrechen', () => {
    if (unsavedProjects.has(id)) {
      closeTab(id);
      unsavedProjects.delete(id);
      checkpoints.delete(id);
      projects.delete(id);
      if (flowProjectId === id) {
        flowFrame?.remove();
        flowFrame = undefined;
        flowProjectId = undefined;
      }
      renderNavigation();
      return;
    }
    const saved = checkpoints.get(id);
    if (!saved) return;
    leaveEditor();
    flowFrame?.remove();
    flowFrame = undefined;
    flowProjectId = undefined;
    Object.assign(project, structuredClone(saved));
    show(id, true);
  });
  save.className = 'editor-commit';
  cancel.className = 'editor-discard';
  save.disabled = cancel.disabled = !hasUnsavedChanges(id);
  const saveActions = element('div');
  saveActions.className = 'editor-save-actions';
  saveActions.append(save, saveAll, cancel);
  row.append(saveActions);
  panel.append(row);
  refreshTabSaveState();
  return row;
}

function download(filename, content) {
  const type = filename.endsWith('.json') ? 'application/json' : 'application/yaml';
  const url = URL.createObjectURL(new Blob([content], {type: type + ';charset=utf-8'}));
  const link = element('a');
  link.href = url;
  link.download = filename;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function renderYamlLink(panel, project, signal) {
  const [choose, remove, refresh, enable, disable, run, stop, saveFirst, unavailable, activeLabel, inactiveLabel] = {
    de: ['HA-Eintrag verknüpfen', 'Verknüpfung lösen', 'Status aktualisieren', 'Aktivieren', 'Deaktivieren',
      'Auslösen', 'Stoppen', 'Verknüpfung zuerst speichern.', 'HA-Eintrag nicht erreichbar.', 'Aktiv', 'Inaktiv'],
    en: ['Link HA entry', 'Unlink', 'Refresh status', 'Enable', 'Disable',
      'Run', 'Stop', 'Save the link first.', 'HA entry unavailable.', 'Active', 'Inactive'],
    fr: ['Associer une entrée HA', 'Dissocier', 'Actualiser le statut', 'Activer', 'Désactiver',
      'Exécuter', 'Arrêter', 'Enregistrez d’abord le lien.', 'Entrée HA indisponible.', 'Actif', 'Inactif'],
  }[locale];
  const id = active;
  const automation = project.kind === 'automation';
  const [start, running, idle, lastRun] = {
    de: ['Starten', 'Läuft', 'Gestoppt', 'Zuletzt ausgelöst'],
    en: ['Start', 'Running', 'Stopped', 'Last triggered'],
    fr: ['Démarrer', 'En cours', 'Arrêté', 'Dernier déclenchement'],
  }[locale];
  const row = element('div');
  row.className = 'yaml-ha-link';
  const status = element('span');
  status.setAttribute('role', 'status');
  status.dataset.userText = '';
  let current, busy = false, error = '';
  const setLink = value => {
    if (signal.aborted) return;
    project.haLink = value;
    current = undefined;
    error = '';
    refreshRuntimeControls(id);
    if (value) void request();
  };
  const chooser = button(choose, () => openBlockEntity({kind: 'entity_id', domains: [project.kind]},
    project.haLink ?? '', setLink, value => /^(automation|script)\.[a-z0-9_]{1,255}$/.test(value) &&
      value.startsWith(project.kind + '.')));
  const unlink = button(remove, () => setLink(undefined));
  const reload = button(refresh, () => request());
  const operations = automation ? [['enable', enable], ['disable', disable], ['run', run]] :
    [['run', start], ['stop', stop]];
  const actions = operations.map(([command, label]) => [command, button(label, () => request(command))]);
  const update = () => {
    const saved = checkpoints.get(id)?.haLink === project.haLink && !unsavedProjects.has(id);
    const available = current?.state === 'on' || current?.state === 'off';
    const on = current?.state === 'on';
    chooser.disabled = busy;
    unlink.hidden = reload.hidden = status.hidden = !project.haLink;
    unlink.disabled = reload.disabled = busy;
    const label = current?.name && current.name !== project.haLink ?
      `${current.name} · ${project.haLink}` : project.haLink;
    const state = automation ? (on ? activeLabel : inactiveLabel) : (on ? running : idle);
    const last = current?.last_triggered ? new Date(current.last_triggered) : null;
    status.textContent = [label, available ? state : current ? unavailable : '',
      last && !Number.isNaN(last.getTime()) ? lastRun + ' ' + last.toLocaleString(locale) : '',
      !saved && project.haLink ? saveFirst : '', error].filter(Boolean).join(' · ');
    for (const [command, control] of actions) {
      control.hidden = !project.haLink;
      control.disabled = busy || !saved || !available ||
        (command === 'enable' && on) || (['disable', 'stop'].includes(command) && !on);
    }
  };
  async function request(command = 'status') {
    if (busy || !project.haLink || signal.aborted) return;
    busy = true;
    error = '';
    update();
    try {
      if (command !== 'status') await flushProjects();
      if (signal.aborted) return;
      const response = await fetch('./api/pro-yaml-link', {
        method: 'POST', signal, headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({id, entity_id: project.haLink, command}),
      });
      if (!response.ok) {
        error = response.status === 409 ? saveFirst : unavailable;
        if (command === 'status') current = undefined;
      } else current = await response.json();
    } catch {
      if (!signal.aborted) error = unavailable;
    } finally {
      busy = false;
      if (!signal.aborted) update();
    }
  }
  row.append(chooser, unlink, status, reload, ...actions.map(([, control]) => control));
  row.addEventListener('project-changed', update);
  panel.append(row);
  update();
  if (project.haLink) void request();
}

function renderYaml(panel, project) {
  const row = toolbar(panel, project);
  const label = project.kind === 'script' ? 'HA-Skript' : 'HA-Automation';
  row.append(element('strong', label));
  if (project.blocksSourceName) {
    const caption = {de: 'YAML aus Blocks A', en: 'YAML from Blocks A', fr: 'YAML issu de Blocks A'}[locale];
    row.append(element('span', caption + ' · ' + project.blocksSourceName));
  }
  const report = (text, error, line) => recordProtocol(project, text, error, line);
  const messages = {
    de: [id => `Unbekannte HA-Entität: ${id}`, field => `Ungültiges Zielfeld: ${field}`,
      (field, action) => `HA meldet „${field}“ nicht als Feld für ${action}.`, 'HA-Katalog nicht verfügbar. Nur YAML geprüft.'],
    en: [id => `Unknown HA entity: ${id}`, field => `Invalid target field: ${field}`,
      (field, action) => `HA does not list “${field}” as a field for ${action}.`, 'HA catalog unavailable. Only YAML was checked.'],
    fr: [id => `Entité HA inconnue : ${id}`, field => `Champ cible invalide : ${field}`,
      (field, action) => `HA ne répertorie pas « ${field} » pour ${action}.`, 'Catalogue HA indisponible. Seul le YAML a été vérifié.'],
  };
  const [entity, target, field, unavailableCatalog] = messages[locale] ?? messages.en;
  const controller = new AbortController();
  let catalog;
  const catalogRequest = fetch('./api/yaml-catalog', {signal: controller.signal})
    .then(response => response.ok ? response.json() : null)
    .then(result => {
      if (!controller.signal.aborted && Array.isArray(result?.entities) && result.actions) {
        catalog = result;
        yamlEditor.check();
      }
    })
    .catch(() => {});
  const diagnose = source => {
    validateYaml(source, project.kind);
    return catalog ? checkHaYaml(source, project.kind, catalog, {entity, target, field}) : [];
  };
  const check = (includeCatalog = false) => {
    yamlEditor.check();
    try {
      const count = validateYaml(project.source, project.kind);
      const issues = includeCatalog ? diagnose(project.source) : [];
      if (issues.length) {
        for (const {pos, message} of issues) {
          report(message, true, project.source.slice(0, pos[0]).split('\n').length);
        }
        return false;
      }
      setProjectProblem(project, false);
      report(`YAML-Syntax und Grundstruktur gültig (${count} Eintrag/Einträge).`);
      if (includeCatalog && !catalog) report(unavailableCatalog);
      return true;
    } catch (error) {
      report(error.message, true, error.pos ? project.source.slice(0, error.pos[0]).split('\n').length : undefined);
      return false;
    }
  };
  const yamlExport = button('Exportieren', () => {
    if (check()) {
      const name = project.name.replace(/[^\p{L}\p{N}_-]+/gu, '_').slice(0, 180) || 'logic-studio';
      download(name + '.' + project.kind + '.yaml', project.source);
    }
  });
  const [title, trigger, condition, action, option, fallback, unavailable] = ({
    de: ['Grafische Vorschau', 'Auslöser', 'Bedingungen', 'Aktionen', 'Option', 'Standard', 'Keine Vorschau verfügbar'],
    en: ['Visual preview', 'Triggers', 'Conditions', 'Actions', 'Option', 'Default', 'Preview unavailable'],
    fr: ['Aperçu graphique', 'Déclencheurs', 'Conditions', 'Actions', 'Option', 'Par défaut', 'Aperçu indisponible'],
  })[locale] ?? ['Visual preview', 'Triggers', 'Conditions', 'Actions', 'Option', 'Default', 'Preview unavailable'];
  const [graphicLabel, jsonLabel, downloadLabel] = ({
    de: ['Grafisch', 'JSON-Export', 'JSON herunterladen'],
    en: ['Graph', 'JSON export', 'Download JSON'],
    fr: ['Graphique', 'Export JSON', 'Télécharger le JSON'],
  })[locale] ?? ['Graph', 'JSON export', 'Download JSON'];
  const views = element('div');
  views.className = 'yaml-view-switch';
  views.setAttribute('role', 'group');
  views.setAttribute('aria-label', title);
  row.append(views, button('Prüfen', async () => {
    await catalogRequest;
    if (!controller.signal.aborted) check(true);
  }), yamlExport);
  renderYamlLink(panel, project, controller.signal);
  const flow = element('div');
  panel.append(flow);
  const yaml = element('div');
  yaml.className = 'script-code';
  panel.append(yaml);
  const yamlEditor = mountYamlEditor(yaml, {
    source: project.source,
    label: label + ' YAML',
    validate: diagnose,
    onChange(source) {
      project.source = source;
      refreshRuntimeControls();
    },
  });
  const pickerLabels = {
    de: ['Entität einfügen', 'HA-Aktion einfügen'],
    en: ['Insert entity', 'Insert HA action'],
    fr: ['Insérer une entité', 'Insérer une action HA'],
  };
  const [entityCaption, actionCaption] = pickerLabels[locale] ?? pickerLabels.en;
  const validId = value => /^[a-z0-9_]+\.[a-z0-9_]+$/.test(value);
  const insertId = openPicker => {
    const {selected, insert} = yamlEditor.captureInsertion();
    openPicker(validId(selected) ? selected : '', value => {
      if (!controller.signal.aborted) insert(value);
    });
  };
  const insertEntity = button(entityCaption, () => insertId((current, apply) =>
    openBlockEntity({kind: 'entity_id'}, current, apply, validId)));
  const insertAction = button(actionCaption, () => insertId(openRuleAction));
  row.append(insertEntity, insertAction);
  panel.addEventListener('editor-close', () => {
    controller.abort();
    yamlEditor.destroy();
  }, {once: true});
  const json = element('section');
  const jsonSource = element('textarea');
  jsonSource.className = 'yaml-source';
  jsonSource.readOnly = true;
  jsonSource.setAttribute('aria-label', jsonLabel);
  const jsonError = element('p');
  const jsonDownload = button(downloadLabel, () => {
    const name = project.name.replace(/[^\p{L}\p{N}_-]+/gu, '_').slice(0, 180) || 'logic-studio';
    download(name + '.' + project.kind + '.json', jsonSource.value);
  });
  const jsonImportLabels = {
    de: ['JSON importieren', 'JSON-Datei auswählen oder JSON einfügen', 'Importieren', 'Abbrechen', 'JSON als YAML-Entwurf übernommen.', 'Eine JSON-Datei mit höchstens 1 MB auswählen oder einfügen.', 'Dieser FLODE-Ablauf kann hier nicht importiert werden. Verwende den YAML-Export.'],
    en: ['Import JSON', 'Choose a JSON file or paste JSON', 'Import', 'Cancel', 'JSON loaded as a YAML draft.', 'Choose or paste JSON up to 1 MB.', 'This FLODE graph cannot be imported here. Use its YAML export.'],
    fr: ['Importer du JSON', 'Choisir un fichier JSON ou coller du JSON', 'Importer', 'Annuler', 'JSON chargé comme brouillon YAML.', 'Choisissez ou collez du JSON de 1 Mo maximum.', 'Ce graphe FLODE ne peut pas être importé ici. Utilisez son export YAML.'],
  };
  const [importTitle, importPrompt, importAction, cancelImport, imported, size, graph] = jsonImportLabels[locale] ?? jsonImportLabels.en;
  const importDialog = element('dialog');
  importDialog.className = 'editor-tool-dialog';
  importDialog.setAttribute('aria-label', importTitle);
  const file = element('input');
  file.type = 'file';
  file.accept = '.json,application/json';
  file.setAttribute('aria-label', importTitle);
  const input = element('textarea');
  input.className = 'yaml-source';
  input.setAttribute('aria-label', importPrompt);
  const errorMessage = element('p');
  errorMessage.setAttribute('role', 'alert');
  const applyImport = button(importAction, () => {
    try {
      const nextSource = importHaJson(input.value, project.kind, {size, graph});
      yamlEditor.replace(nextSource);
      selectView(1);
      importDialog.close();
      report(imported);
    } catch (error) {
      errorMessage.textContent = error.message;
    }
  });
  file.onchange = async () => {
    const selected = file.files[0];
    if (!selected) return;
    applyImport.disabled = true;
    errorMessage.textContent = '';
    input.value = '';
    try {
      if (selected.size > 1_000_000) throw new Error(size);
      const content = await selected.text();
      if (file.files[0] === selected && importDialog.open) input.value = content;
    } catch (error) {
      if (file.files[0] === selected && importDialog.open) errorMessage.textContent = error.message;
    } finally {
      if (file.files[0] === selected) applyImport.disabled = false;
    }
  };
  importDialog.append(element('h2', importTitle), element('p', importPrompt), file, input,
    errorMessage, applyImport, button(cancelImport, () => importDialog.close()));
  row.append(button(importTitle, () => {
    file.value = '';
    input.value = '';
    errorMessage.textContent = '';
    applyImport.disabled = false;
    importDialog.showModal();
  }));
  panel.append(importDialog);
  json.append(jsonDownload, jsonError, jsonSource);
  panel.append(json);
  const screens = [[graphicLabel, flow], ['YAML', yaml], [jsonLabel, json]];
  const controls = screens.map(([caption], index) => button(caption, () => selectView(index)));
  let disposeFlow;
  function closeFlow() {
    disposeFlow?.();
    disposeFlow = undefined;
  }
  panel.addEventListener('editor-close', closeFlow, {once: true});
  const viewLabels = {
    de: ['Vergrößern', 'Verkleinern', 'Alles einpassen', 'Auswählen', 'Option', 'Optionen'],
    en: ['Zoom in', 'Zoom out', 'Fit all', 'Choose', 'option', 'options'],
    fr: ['Agrandir', 'Réduire', 'Tout afficher', 'Choisir', 'option', 'options'],
  };
  const [zoomIn, zoomOut, fit, choose, singularOption, pluralOptions] = viewLabels[locale] ?? viewLabels.en;
  const options = count => count + ' ' + (count === 1 ? singularOption : pluralOptions);
  function selectView(index) {
    if (index !== 0) closeFlow();
    screens.forEach(([, screen], position) => {
      screen.hidden = position !== index;
      controls[position].setAttribute('aria-pressed', String(position === index));
    });
    yamlExport.hidden = index === 2;
    insertEntity.hidden = insertAction.hidden = index !== 1;
    if (index === 0 && !disposeFlow) disposeFlow = renderYamlPreview(flow, project.source, project.kind,
      {title, option, default: fallback, unavailable, zoomIn, zoomOut, fit, choose, options});
    if (index === 2) {
      try {
        validateYaml(project.source, project.kind);
        const doc = parseDocument(project.source, {uniqueKeys: true});
        if (doc.warnings.length) {
          throw new Error(({
            de: 'HA-YAML-Tags bleiben beim YAML-Export erhalten. JSON kann diese Tags nicht darstellen.',
            en: 'YAML export preserves Home Assistant tags. JSON cannot represent these tags.',
            fr: 'L’export YAML conserve les balises Home Assistant. JSON ne peut pas les représenter.',
          })[locale] ?? 'Use YAML export to preserve Home Assistant tags.');
        }
        jsonSource.value = JSON.stringify(doc.toJS({maxAliasCount: 30}), null, 2) + '\n';
        jsonError.textContent = '';
        jsonDownload.disabled = false;
      } catch (error) {
        jsonSource.value = '';
        jsonError.textContent = error.message;
        jsonDownload.disabled = true;
      }
      jsonError.hidden = !jsonError.textContent;
    }
  }
  views.append(...controls);
  selectView(0);
}

function chooseYaml(title, callback) {
  $('yaml-title').textContent = title;
  yamlDialogAction = callback;
  $('yaml-dialog').returnValue = '';
  $('yaml-dialog').showModal();
}

function openGenerated(project, read, report) {
  chooseYaml('Als HA-YAML öffnen', kind => {
    try {
      const source = makeYaml({name: project.name, kind, ...read()});
      validateYaml(source, kind);
      setProjectProblem(project, false);
      add({type: 'yaml', name: project.name + ' · YAML', kind, source,
        ...(project.type === 'blocks' ? {blocksSourceName: project.name} : {})});
    } catch (error) {
      report(error.message, true);
    }
  });
}

function renderRules(panel, project) {
  const row = toolbar(panel, project);
  const report = (text, error) => recordProtocol(project, text, error);
  const form = element('div');
  form.className = 'rule-form';
  const fields = project.fields ?? {};
  const wording = {
    de: ['Assistent', 'Regel Schritt für Schritt erstellen', 'Löst aus', 'Bedingungen', 'Aktionen', 'Übersicht', 'Zurück', 'Weiter', 'Übernehmen', 'Abbrechen', 'Zustand', 'Zeitplan', 'HA-Ereignis', 'Entität', 'Ziel-Entität', 'Uhrzeit', 'Ereignistyp', 'HA-Aktion', 'FALLS', 'UND', 'DANN', 'SONST', 'ohne Bedingung', 'Auswählen'],
    en: ['Wizard', 'Create a rule step by step', 'Trigger', 'Conditions', 'Actions', 'Review', 'Back', 'Next', 'Apply', 'Cancel', 'State', 'Schedule', 'HA event', 'Entity', 'Target entity', 'Time', 'Event type', 'HA action', 'WHEN', 'AND', 'THEN', 'ELSE', 'no condition', 'Choose'],
    fr: ['Assistant', 'Créer une règle étape par étape', 'Déclencheur', 'Conditions', 'Actions', 'Récapitulatif', 'Retour', 'Suivant', 'Appliquer', 'Annuler', 'État', 'Horaire', 'Événement HA', 'Entité', 'Entité cible', 'Heure', 'Type d’événement', 'Action HA', 'QUAND', 'ET', 'ALORS', 'SINON', 'sans condition', 'Choisir'],
  };
  const [wizard, title, triggerStep, conditionStep, actionStep, review, back, next, apply, cancel,
    status, schedule, event, entity, target, time, eventType, service, when, and, then, otherwise, empty, choose] =
    wording[locale] ?? wording.en;
  const ruleLabels = {triggers: when, conditions: and, actions: then, elseActions: otherwise};
  const [conditionGroup, waitState, timeout] = {
    de: ['Bedingungsgruppe', 'Auf Zustand warten', 'Zeitlimit in Sekunden (optional)'],
    en: ['Condition group', 'Wait for state', 'Timeout in seconds (optional)'],
    fr: ['Groupe de conditions', 'Attendre un état', 'Délai maximal en secondes (facultatif)'],
  }[locale];
  const [templateCondition, templateSource] = {
    de: ['HA-Template-Bedingung', 'Bedingung (Jinja-Template)'],
    en: ['HA template condition', 'Condition (Jinja template)'],
    fr: ['Condition de modèle HA', 'Condition (modèle Jinja)'],
  }[locale];
  const [callScript, notification, fireEvent, searchPalette, paletteLabel] = {
    de: ['HA-Skript aufrufen', 'HA-Benachrichtigung', 'HA-Ereignis senden', 'Palette durchsuchen', 'Palette'],
    en: ['Call HA script', 'HA notification', 'Fire HA event', 'Search palette', 'Palette'],
    fr: ['Appeler un script HA', 'Notification HA', 'Émettre un événement HA', 'Rechercher dans la palette', 'Palette'],
  }[locale];
  const [triggeredBy, triggerId, optionalId, missingId] = {
    de: ['Ausgelöst durch', 'Trigger-ID auswählen', 'Trigger-ID (optional)', 'Trigger-ID fehlt'],
    en: ['Triggered by', 'Choose trigger ID', 'Trigger ID (optional)', 'Missing trigger ID'],
    fr: ['Déclenché par', 'Choisir un identifiant de déclencheur', 'Identifiant du déclencheur (facultatif)', 'Identifiant de déclencheur manquant'],
  }[locale];
  const [timeWindow, after, before, weekdays] = ({
    de: ['Zeitfenster und Wochentage', 'Ab', 'Bis', 'Wochentage'],
    en: ['Time window and weekdays', 'From', 'Until', 'Weekdays'],
    fr: ['Plage horaire et jours de la semaine', 'À partir de', 'Jusqu’à', 'Jours de la semaine'],
  })[locale] ?? ['Time window and weekdays', 'From', 'Until', 'Weekdays'];
  const weekdayFormat = new Intl.DateTimeFormat(locale, {weekday: 'short', timeZone: 'UTC'});
  const threshold = ({de: 'Zahlenschwelle', en: 'Numeric threshold', fr: 'Seuil numérique'})[locale] ?? 'Numeric threshold';
  const [sun, sunrise, sunset, offsetMinutes] = ({
    de: ['Sonnenaufgang / Sonnenuntergang', 'Sonnenaufgang', 'Sonnenuntergang', 'Zeitversatz in Minuten (− vorher, + nachher)'],
    en: ['Sunrise / Sunset', 'Sunrise', 'Sunset', 'Offset in minutes (− before, + after)'],
    fr: ['Lever / Coucher du soleil', 'Lever du soleil', 'Coucher du soleil', 'Décalage en minutes (− avant, + après)'],
  })[locale];
  const helperTime = ({de: 'Uhrzeit aus Helfer', en: 'Time from helper', fr: 'Heure depuis un assistant'})[locale] ?? 'Time from helper';
  const [mqtt, topic, payload] = (({
    de: ['MQTT-Nachricht', 'MQTT-Topic', 'Payload-Filter (optional)'],
    en: ['MQTT message', 'MQTT topic', 'Payload filter (optional)'],
    fr: ['Message MQTT', 'Topic MQTT', 'Filtre de contenu (facultatif)'],
  })[locale] ?? ['MQTT message', 'MQTT topic', 'Payload filter (optional)']);
  const haStart = ({de: 'Home Assistant gestartet', en: 'Home Assistant started',
    fr: 'Démarrage de Home Assistant'})[locale] ?? 'Home Assistant started';
  const [area, labelTrigger, scopeHint] = {
    de: ['Zustand im Bereich', 'Zustand nach Label', 'Die Auswahl speichert die aktuellen Entitäten. Nach Änderungen erneut auswählen.'],
    en: ['State in area', 'State by label', 'The selection stores the current entities. Select it again after membership changes.'],
    fr: ['État dans une zone', 'État par étiquette', 'La sélection enregistre les entités actuelles. Sélectionnez-la à nouveau si la liste change.'],
  }[locale];
  const triggerKinds = [['state', status, 'ϟ'], ['area', area, 'ϟ'], ['label', labelTrigger, 'ϟ'],
    ['numeric', threshold, '↗'], ['time', schedule, '◷'],
    ['helper_time', helperTime, '◷'], ['sun', sun, '☀'], ['mqtt', mqtt, '✉'], ['event', event, '✉'],
    ['ha_start', haStart, '▶']];
  const [from, to, attribute, hold, numeric, above, below, delay, seconds, parameters, actionType] = ({
    de: ['Von', 'Nach', 'Attribut (optional)', 'Mindestdauer (Sekunden)', 'Zahlenwert', 'Über', 'Unter', 'Verzögerung', 'Sekunden', 'Parameter (JSON)', 'Schritttyp'],
    en: ['From', 'To', 'Attribute (optional)', 'Minimum duration (seconds)', 'Numeric state', 'Above', 'Below', 'Delay', 'Seconds', 'Parameters (JSON)', 'Step type'],
    fr: ['De', 'À', 'Attribut (facultatif)', 'Durée minimale (secondes)', 'État numérique', 'Au-dessus de', 'En dessous de', 'Délai', 'Secondes', 'Paramètres (JSON)', 'Type d’étape'],
  })[locale] ?? ['From', 'To', 'Attribute (optional)', 'Minimum duration (seconds)', 'Numeric state', 'Above', 'Below', 'Delay', 'Seconds', 'Parameters (JSON)', 'Step type'];
  const [remove, addItem, all, any, none] = ({
    de: ['Entfernen', 'Hinzufügen', 'Alle (UND)', 'Mindestens eine (ODER)', 'Keine (NICHT)'],
    en: ['Remove', 'Add', 'All (AND)', 'At least one (OR)', 'None (NOT)'],
    fr: ['Supprimer', 'Ajouter', 'Toutes (ET)', 'Au moins une (OU)', 'Aucune (NON)'],
  })[locale] ?? ['Remove', 'Add', 'All (AND)', 'At least one (OR)', 'None (NOT)'];
  let rules = readRuleFields(fields);
  let category = 'triggers';
  const update = () => {
    project.fields = rules;
    refreshRuntimeControls();
  };
  function append(data, key, kind) {
    if (key === 'triggers') kind ||= 'state';
    const entry = kind ? {type: kind} : {};
    if (kind === 'group') Object.assign(entry, {conditionMode: 'and', conditions: []});
    if (kind === 'sun') entry.event = 'sunrise';
    data[key].push(entry);
    return entry;
  }
  function group(key, data, refresh, changed, allowAdd, depth = 0, triggers = data.triggers) {
    const fieldset = element('fieldset');
    fieldset.dataset.ruleGroup = {triggers: 'trigger', conditions: 'condition', actions: 'then', elseActions: 'else'}[key];
    fieldset.append(element('legend', depth ? conditionGroup : ruleLabels[key]));
    if (key === 'conditions' && !data[key].length) fieldset.append(element('small', empty));
    if (key === 'conditions' && data[key].length) {
      const select = element('select');
      select.setAttribute('aria-label', conditionStep);
      for (const [value, label] of [['and', all], ['or', any], ['not', none]]) {
        const option = element('option', label);
        option.value = value;
        select.append(option);
      }
      select.value = data.conditionMode;
      select.onchange = () => { data.conditionMode = select.value; changed(); };
      fieldset.append(select);
    }
    for (const [index, entry] of data[key].entries()) {
      const inputs = element('div');
      inputs.className = 'rule-inputs';
      const isAction = key === 'actions' || key === 'elseActions';
      if (key === 'conditions' || isAction) {
        const caption = element('label', isAction ? actionType : conditionStep);
        const select = element('select');
        const options = isAction ? [['action', service], ['delay', delay], ['wait_state', waitState],
          ['script', callScript], ['notification', notification], ['event', fireEvent]] :
          [['state', status], ['numeric', numeric], ['time', timeWindow], ['trigger', triggeredBy], ['template', templateCondition],
            ...(depth < maxRuleGroupDepth ? [['group', conditionGroup]] : [])];
        for (const [value, name] of options) {
          const option = element('option', name);
          option.value = value;
          if (value === 'template' && entry.type !== 'template') option.className = 'editor-expert-tools';
          select.append(option);
        }
        select.value = entry.type || options[0][0];
        select.onchange = () => {
          if (select.value === 'group') Object.assign(entry, {conditionMode: 'and', conditions: []});
          else if (entry.type === 'group') {
            delete entry.conditionMode;
            delete entry.conditions;
          }
          entry.type = select.value;
          changed();
          refresh();
        };
        caption.append(select);
        inputs.append(caption);
      }
      let labels;
      if (key === 'triggers') {
        if (entry.type === 'ha_start') {
          inputs.append(element('span', haStart));
          labels = [];
        } else if (['area', 'label'].includes(entry.type)) {
          const scope = entry.type === 'area' ? area : labelTrigger;
          const caption = element('span', entry.scopeId ? scope + ' · ' + entry.scopeId : scope);
          const pickScope = button(choose, () => {
            let members = new Map();
            openBlockEntity({kind: 'target', loadChoices: async signal => {
              const scopes = await loadRuleTargets(entry.type, signal);
              members = new Map(scopes.map(item => [item.entity_id, item.entities]));
              return scopes;
            }}, entry.scopeId || '', value => {
              entry.scopeId = value;
              entry.scopeEntities = JSON.stringify(members.get(value));
              changed();
              refresh();
            }, value => Boolean(members.get(value)?.length));
          });
          inputs.append(caption, pickScope, element('small', scopeHint));
          labels = [['from', from], ['state', to], ['seconds', hold]];
        } else if (entry.type === 'time') labels = [['time', time]];
        else if (entry.type === 'helper_time') labels = [['entity', helperTime]];
        else if (entry.type === 'mqtt') labels = [['topic', topic], ['payload', payload]];
        else if (entry.type === 'sun') labels = [['event', sun], ['offsetMinutes', offsetMinutes]];
        else if (entry.type === 'event') labels = [['event', eventType]];
        else if (entry.type === 'numeric') labels = [['entity', entity], ['attribute', attribute], ['above', above], ['below', below], ['seconds', hold]];
        else labels = [['entity', entity], ['attribute', attribute], ['from', from], ['state', to], ['seconds', hold]];
        labels.push(['id', optionalId]);
      } else if (key === 'conditions') {
        labels = entry.type === 'template' ? [['template', templateSource]] :
          ['trigger', 'group'].includes(entry.type) ? [] : entry.type === 'time' ? [['after', after], ['before', before]] :
          [['entity', entity], ['attribute', attribute],
            ...(entry.type === 'numeric' ? [['above', above], ['below', below]] : [['state', status]])];
      } else {
        labels = entry.type === 'delay' ? [['seconds', seconds]] :
          entry.type === 'wait_state' ? [['entity', entity], ['state', to], ['seconds', timeout]] :
            entry.type === 'script' ? [['entity', callScript], ['data', parameters]] :
              entry.type === 'notification' ? [['data', parameters]] :
                entry.type === 'event' ? [['event', eventType], ['data', parameters]] :
                  [['action', service], ['entity', target], ['data', parameters]];
      }
      for (const [name, caption] of labels) {
        const label = element('label', caption);
        if (entry.type === 'sun' && name === 'event') {
          const select = element('select');
          for (const [value, title] of [['sunrise', sunrise], ['sunset', sunset]]) {
            const option = element('option', title);
            option.value = value;
            select.append(option);
          }
          select.value = entry.event;
          select.onchange = () => { entry.event = select.value; changed(); };
          label.append(select);
          inputs.append(label);
          continue;
        }
        const input = element(['data', 'template'].includes(name) ? 'textarea' : 'input');
        input.value = entry[name] || '';
        if (['time', 'after', 'before'].includes(name)) input.type = 'time';
        if (name === 'after' || name === 'before') input.step = '1';
        if (name === 'seconds') { input.type = 'number'; input.min = '1'; input.step = '1'; }
        if (name === 'offsetMinutes') { input.type = 'number'; input.step = '1'; input.placeholder = '0'; }
        if (name === 'above' || name === 'below') { input.type = 'number'; input.step = 'any'; }
        if (name === 'data') {
          input.rows = 2;
          input.placeholder = entry.type === 'notification' ? '{"title": "", "message": ""}' : '{}';
        }
        input.oninput = () => {
          entry[name] = ['topic', 'payload', 'template'].includes(name) ? input.value : input.value.trim();
          changed();
        };
        const line = element('span');
        line.append(input);
        if (name === 'action') {
          line.append(button(choose, () => openRuleAction(input.value, value => {
            input.value = value;
            input.oninput();
          })));
        }
        if (name === 'entity' || name === 'attribute') {
          const helper = key === 'triggers' && entry.type === 'helper_time';
          const script = isAction && entry.type === 'script';
          line.append(button(choose, () => openBlockEntity(
            name === 'attribute' ? {kind: 'attribute', entity: entry.entity} :
              helper || script ? {kind: 'entity_id', domains: [helper ? 'input_datetime' : 'script']} : {}, input.value, value => {
            input.value = value;
            input.oninput();
          }, value => name === 'attribute' ? Boolean(value) :
            (helper ? /^input_datetime\.[a-z0-9_]+$/ : script ? /^script\.[a-z0-9_]+$/ : /^[a-z0-9_]+\.[a-z0-9_]+$/).test(value))));
        }
        label.append(line);
        inputs.append(label);
      }
      if (key === 'conditions' && entry.type === 'trigger') {
        const label = element('label', triggerId);
        const select = element('select');
        const fillIds = () => {
          const ids = [...new Set(triggers.map(trigger => trigger.id).filter(Boolean))];
          const options = [new Option(choose, ''), ...ids.map(id => new Option(id, id))];
          if (entry.triggerId && !ids.includes(entry.triggerId)) {
            options.push(new Option(entry.triggerId + ' · ' + missingId, entry.triggerId));
          }
          select.replaceChildren(...options);
          select.value = entry.triggerId || '';
        };
        fillIds();
        select.onfocus = fillIds;
        select.onchange = () => { entry.triggerId = select.value; changed(); };
        label.append(select);
        inputs.append(label);
      }
      if (key === 'conditions' && entry.type === 'group') {
        const nested = group(key, entry, refresh, changed, true, depth + 1, triggers);
        nested.classList.add('rule-nested');
        inputs.append(nested);
      }
      if (key === 'conditions' && entry.type === 'time') {
        const days = element('fieldset');
        days.append(element('legend', weekdays));
        const selected = new Set((entry.weekday || '').split(','));
        for (const [index, day] of ruleWeekdays.entries()) {
          const caption = weekdayFormat.format(new Date(Date.UTC(2024, 0, index + 1)));
          const label = element('label', caption);
          const checkbox = element('input');
          checkbox.type = 'checkbox';
          checkbox.checked = selected.has(day);
          checkbox.onchange = () => {
            if (checkbox.checked) selected.add(day);
            else selected.delete(day);
            entry.weekday = ruleWeekdays.filter(value => selected.has(value)).join(',');
            changed();
          };
          label.prepend(checkbox);
          days.append(label);
        }
        inputs.append(days);
      }
      const deleteItem = button('×', () => {
        data[key].splice(index, 1);
        changed();
        refresh();
      });
      deleteItem.className = 'rule-remove';
      deleteItem.setAttribute('aria-label', remove + ' ' + (index + 1));
      inputs.append(deleteItem);
      fieldset.append(inputs);
    }
    if (allowAdd) {
      const choices = key === 'triggers' ? triggerKinds : [[null, addItem, '+'],
        ...(key === 'conditions' && depth < maxRuleGroupDepth ? [['group', conditionGroup, '+']] : [])];
      const controls = element('div');
      controls.className = 'rule-inline';
      for (const [kind, label, icon] of choices) {
        controls.append(button(icon + ' ' + label, () => {
          append(data, key, kind);
          changed();
          refresh();
        }));
      }
      fieldset.append(controls);
    }
    return fieldset;
  }
  let paletteQuery = '';
  let paletteOpen = true;
  let draggedRule;
  const renderForm = (focusGroup) => {
    const palette = element('nav');
    palette.className = 'rule-palette';
    palette.setAttribute('aria-label', title);
    palette.append(button('✦ ' + wizard, openWizard));
    const tabs = element('div');
    tabs.className = 'rule-palette-tabs';
    for (const [key, label, icon] of [['triggers', triggerStep, 'ϟ'], ['conditions', conditionStep, '?'], ['actions', actionStep, '↳']]) {
      const tab = button(icon, () => { category = key; renderForm(); form.querySelector('[aria-pressed="true"]')?.focus(); });
      tab.setAttribute('aria-label', label);
      tab.setAttribute('aria-pressed', String(key === category));
      tab.title = label;
      tabs.append(tab);
    }
    const tools = element('details');
    tools.open = paletteOpen;
    tools.ontoggle = () => { if (tools.isConnected) paletteOpen = tools.open; };
    tools.append(element('summary', paletteLabel), tabs);
    const search = element('input');
    search.type = 'search';
    search.placeholder = searchPalette;
    search.setAttribute('aria-label', searchPalette);
    search.value = paletteQuery;
    tools.append(search);
    const choices = category === 'triggers' ? triggerKinds.map(([kind, label, icon]) => [category, label, icon, kind]) :
      category === 'conditions' ? [[category, status, '?'], [category, triggeredBy, '?', 'trigger'],
        [category, conditionGroup, '?', 'group'], [category, templateCondition, '?', 'template']] :
        [['actions', then, '↳'], ['elseActions', otherwise, '↳']];
    function addRule(key, kind) {
      append(rules, key, kind);
      update();
      renderForm(key);
    }
    const items = choices.map(([key, label, icon, kind]) => {
      const item = button(icon + ' ' + label, () => {
        addRule(key, kind);
      });
      item.className = 'rule-palette-item';
      if (kind === 'template') item.classList.add('editor-expert-tools');
      item.draggable = true;
      item.ondragstart = event => {
        draggedRule = {key, kind};
        event.dataTransfer.setData('text/plain', label);
        event.dataTransfer.effectAllowed = 'copy';
      };
      item.ondragend = () => { draggedRule = undefined; };
      tools.append(item);
      return item;
    });
    const filterPalette = () => {
      paletteQuery = search.value;
      for (const item of items) item.hidden = !item.textContent.toLocaleLowerCase(locale)
        .includes(paletteQuery.trim().toLocaleLowerCase(locale));
    };
    search.oninput = filterPalette;
    filterPalette();
    palette.append(tools);
    const bands = element('div');
    bands.className = 'rule-form';
    for (const key of Object.keys(ruleLabels)) {
      if (key === 'elseActions' && !rules[key].length && category !== 'actions') continue;
      const band = group(key, rules, renderForm, update, false);
      band.ondragover = event => {
        if (draggedRule?.key !== key) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'copy';
      };
      band.ondrop = event => {
        if (draggedRule?.key !== key) return;
        event.preventDefault();
        const {kind} = draggedRule;
        draggedRule = undefined;
        addRule(key, kind);
      };
      bands.append(band);
    }
    form.replaceChildren(palette, bands);
    if (focusGroup) {
      const index = Object.keys(ruleLabels).indexOf(focusGroup);
      const inputs = bands.children[index]?.querySelectorAll('input');
      if (inputs?.length) inputs[inputs.length - 2]?.focus();
    }
  };
  form.classList.add('rules-editor');
  function openWizard() {
    const draft = structuredClone(rules);
    const body = element('div');
    const dialog = editorDialog(title, body);
    dialog.classList.add('rules-wizard');
    dialog.lastElementChild.remove();
    let step = 0;
    const render = () => {
      const steps = element('ol');
      [triggerStep, conditionStep, actionStep, review].forEach((label, index) => {
        const item = element('li', (index + 1) + ' · ' + label);
        if (index === step) item.setAttribute('aria-current', 'step');
        steps.append(item);
      });
      const content = element('div');
      content.className = 'rule-form';
      const controls = element('footer');
      const previous = button(back, () => { step--; render(); });
      previous.disabled = step === 0;
      const proceed = button(step === 3 ? apply : next, () => {
        if (step === 3) {
          rules = draft;
          update();
          renderForm();
          dialog.close();
        } else { step++; render(); }
      });
      if (step < 3) {
        for (const key of [['triggers'], ['conditions'], ['actions', 'elseActions']][step]) {
          content.append(group(key, draft, render, () => {}, true));
        }
      } else {
        try {
          const yaml = makeYaml({name: project.name, kind: 'automation', ...draft});
          validateYaml(yaml, 'automation');
          content.append(element('pre', yaml));
        } catch (error) {
          proceed.disabled = true;
          const message = element('p', error.message);
          message.setAttribute('role', 'alert');
          content.append(message);
        }
      }
      controls.append(previous, button(cancel, () => dialog.close()), proceed);
      body.replaceChildren(steps, content, controls);
    };
    render();
  }
  renderForm();
  const source = () => makeRulesJavaScript(project.name, rules);
  const convert = open => {
    try {
      const javascript = source();
      if (open) add({type: 'javascript', name: project.name + ' · JS', source: javascript});
      else showSource(javascript);
    } catch (error) { report(error.message, true); }
  };
  const right = editorTools(row, project);
  const expert = expertTools(right);
  toolIcon(expert, 'code', 'Quelltext anzeigen', () => convert(false));
  toolIcon(expert, 'sun', 'Astronomische Ereignisse', () => showSun(project));
  const ruleTextLabels = {
    de: ['Rules-JSON', 'JSON herunterladen', 'JSON-Datei auswählen', 'JSON importieren', 'Ungültige Rules-Datei oder mehr als 1 MB.'],
    en: ['Rules JSON', 'Download JSON', 'Choose a JSON file', 'Import JSON', 'Invalid Rules file or more than 1 MB.'],
    fr: ['JSON des règles', 'Télécharger le JSON', 'Choisir un fichier JSON', 'Importer le JSON', 'Fichier de règles invalide ou supérieur à 1 Mo.'],
  }[locale];
  const [jsonCaption, downloadRule, chooseFile, importRule, invalidFile] = ruleTextLabels;
  const ruleDraft = () => ({type: 'rules', fields: rules});
  toolIcon(right, 'export', 'Regel exportieren', () => {
    const content = element('div');
    const input = element('textarea');
    input.className = 'yaml-source';
    input.setAttribute('aria-label', jsonCaption);
    input.readOnly = true;
    const data = ruleDraft();
    input.value = JSON.stringify(data, null, 2);
    content.append(input, button(downloadRule, () => exportEditorData(project.name, data)));
    editorDialog('Regel exportieren', content);
  });
  toolIcon(right, 'import', 'Regel importieren', () => {
    const content = element('div');
    const input = element('textarea');
    input.className = 'yaml-source';
    input.setAttribute('aria-label', jsonCaption);
    const file = element('input');
    file.type = 'file';
    file.accept = '.json,application/json';
    file.setAttribute('aria-label', chooseFile);
    const status = element('p');
    status.setAttribute('role', 'alert');
    const submit = button(importRule, () => {
      try {
        if (new TextEncoder().encode(input.value).length > 1_000_000) throw new Error();
        const data = JSON.parse(input.value);
        if (data?.type !== 'rules') throw new Error();
        const fields = readRuleFields(data.fields);
        const name = file.files[0]?.name.replace(/\.json$/i, '') || project.name + ' · JSON';
        dialog.close();
        add({type: 'rules', name, fields});
      } catch { status.textContent = invalidFile; }
    });
    file.onchange = async () => {
      const selected = file.files[0];
      if (!selected) return;
      submit.disabled = true;
      try {
        if (selected.size > 1_000_000) throw new Error();
        input.value = await selected.text();
        status.textContent = '';
      } catch { status.textContent = invalidFile; }
      finally { submit.disabled = false; }
    };
    content.append(file, input, status, submit);
    const dialog = editorDialog('Regel importieren', content);
  });
  right.append(button('Rules → JS', () => convert(true)),
    button('Als HA-YAML öffnen', () => openGenerated(project, () => rules, report)));
  toolIcon(expert, 'tools', 'Debug-Einstellungen', () => debugTools(project));
  panel.append(form);
}

async function renderBlocks(panel, project, id) {
  const renderToken = Symbol();
  blocksRender = renderToken;
  const row = toolbar(panel, project);
  const report = (text, error) => recordProtocol(project, text, error);
  const workspace = element('div');
  workspace.className = 'block-workspace';
  panel.append(workspace);
  try {
    const [{mountBlocks, importIoBroker, validateBlockSnapshot}, callmebotCatalogs] = await Promise.all([
      import('./vendor/pro-blocks.js?v=0.1.161'),
      project.type === 'blocks-js' ? fetch('./api/callmebot', {signal: AbortSignal.timeout(3000)})
        .then(response => response.ok ? response.json() : {}).catch(() => ({})) : {},
    ]);
    if (blocksRender !== renderToken || active !== id || !panel.isConnected) return;
    const savedProject = checkpoints.get(id);
    const workspaceWasDirty = JSON.stringify(project.workspace) !== JSON.stringify(savedProject.workspace);
    blocks = mountBlocks(workspace, project.workspace, saved => {
      project.workspace = saved;
      refreshRuntimeControls(id);
    }, locale, project.type === 'blocks-js' ? 'js' : 'yaml', (spec, current, apply, validate) => {
      if (project.type === 'blocks') {
        if (spec.kind === 'action') return openRuleAction(current, apply, validate, true);
      }
      if (['area_id', 'label_id', 'floor_id', 'device_id'].includes(spec.kind)) {
        const kind = spec.kind.slice(0, -3);
        spec = {...spec, loadChoices: signal => loadRuleTargets(kind, signal)};
      }
      return openBlockEntity(spec, current, apply, validate);
    }, callmebotCatalogs);
    project.workspace = blocks.snapshot();
    if (!workspaceWasDirty) savedProject.workspace = structuredClone(project.workspace);
    refreshRuntimeControls(id);
    const read = blocks.read;
    const openYaml = () => {
      if (!blocks.usesAutomation()) {
        return openGenerated(project, read, report);
      }
      try {
        const source = blocks.automationYaml(project.name);
        validateYaml(source, 'automation');
        add({type: 'yaml', name: project.name + ' · YAML', kind: 'automation', source,
          ...(project.type === 'blocks' ? {blocksSourceName: project.name} : {})});
      } catch (error) { report(error.message, true); }
    };
    const isJavaScript = project.type === 'blocks-js';
    const right = isJavaScript ? editorTools(row, project, blocks) : row;
    const source = () => {
      if (isJavaScript) return blocks.generate(project.name);
      if (blocks.usesAutomation()) return blocks.automationYaml(project.name);
      return makeYaml({name: project.name, kind: 'automation', ...read()});
    };
    const safely = action => () => {
      try { action(source()); }
      catch (error) { report(error.message, true); }
    };
    if (isJavaScript) right.append(button('Entitäts-ID', () => {
      const id = blocks.selectedEntity();
      const original = blocks.selectedIoBrokerIds();
      const content = element('div');
      if (original.length) content.append(element('p', 'ioBroker · ' + original.join(', ')));
      if (id) content.append(element('p', 'HA · ' + id));
      if (!original.length && !id) content.append(element('p', 'Einen Block mit einer HA-Entität auswählen.'));
      editorDialog('Entitäts-ID', content);
    }));
    if(isJavaScript)right.append(button({de:'Virtuelle Datenpunkte',en:'Virtual data points',fr:'Points de données virtuels'}[locale],()=>openVirtualPoints({
      locale,snapshot:()=>blocks.snapshot(),states:()=>currentHa()?.states,hass:currentHa(),pick:openBlockEntity,dialog:editorDialog,
      assign:(point,entity)=>{blocks.mapVirtualPoint(point.id,entity,point.domains);project.workspace=blocks.snapshot();refreshRuntimeControls(id);},
    })));
    const expert = expertTools(right);
    toolIcon(expert, 'code', 'Quelltext anzeigen', safely(showSource));
    toolIcon(right, 'export', 'Blöcke exportieren', () => exportEditorData(project.name,
      {type: project.type, workspace: blocks.exportSelection()}));
    if (isJavaScript) {
      const [exchange, textLabel, openDraft, draftSuffix, invalid] = {
        de: ['Blöcke als JSON austauschen', 'Blocks-JS-JSON', 'Als Entwurf öffnen', 'JSON-Entwurf', 'Ungültiges Blocks-JS-JSON oder größer als 1 MB.'],
        en: ['Exchange blocks as JSON', 'Blocks JS JSON', 'Open as draft', 'JSON draft', 'Invalid Blocks JS JSON or larger than 1 MB.'],
        fr: ['Échanger des blocs en JSON', 'JSON Blocks JS', 'Ouvrir comme brouillon', 'Brouillon JSON', 'JSON Blocks JS invalide ou supérieur à 1 Mo.'],
      }[locale];
      expert.append(button(exchange, () => {
        const content = element('div');
        const input = element('textarea');
        input.className = 'yaml-source';
        input.setAttribute('aria-label', textLabel);
        input.value = JSON.stringify({type: project.type, workspace: blocks.exportSelection()}, null, 2);
        const status = element('p');
        status.setAttribute('role', 'alert');
        content.append(input, status, button(openDraft, () => {
          try {
            if (new TextEncoder().encode(input.value).length > 1_000_000) throw new Error();
            const data = JSON.parse(input.value);
            if (data?.type !== 'blocks-js') throw new Error();
            validateBlockSnapshot(data.workspace);
            dialog.close();
            add({type: 'blocks-js', name: project.name + ' · ' + draftSuffix, workspace: data.workspace});
          } catch { status.textContent = invalid; }
        }));
        const dialog = editorDialog(exchange, content);
      }));
    }
    if (isJavaScript) expert.append(button('ioBroker-Export einfügen', () => {
      const content = element('div');
      const input = element('textarea');
      input.setAttribute('aria-label', 'ioBroker-Export');
      const status = element('p');
      content.append(input, status, button('Import prüfen', () => {
        try {
          reviewIoBrokerSources(input.value,project.name+' · ioBroker',importIoBroker);
          pasteDialog.close();
        } catch (error) { status.textContent = error.message; }
      }));
      const pasteDialog = editorDialog('ioBroker-Export einfügen', content);
    }));
    toolIcon(isJavaScript ? expert : right, 'import', 'Blöcke importieren', () => importEditorData(project, (text, filename) => {
      const name = filename.replace(/\.[^.]+$/, '');
      if (!filename.toLowerCase().endsWith('.json')) {
        if (!isJavaScript) throw new Error('Für Blocks A eine exportierte JSON-Datei auswählen.');
        reviewIoBrokerSources(text,name,importIoBroker);
        return;
      }
      const data = JSON.parse(text);
      if(isJavaScript&&data?.type!==project.type){reviewIoBrokerSources(text,name,importIoBroker);return;}
      if (data?.type !== project.type) throw new Error('Die Datei gehört zu einem anderen Blockly-Editor.');
      validateBlockSnapshot(data.workspace);
      return {type: project.type, name, workspace: data.workspace};
    }));
    toolIcon(right, 'check', 'Blöcke prüfen', safely(output => {
      if (!isJavaScript) validateYaml(output, 'automation');
      setProjectProblem(project, false);
      report('Prüfung erfolgreich.');
    }));
    if (isJavaScript) {
      right.append(button('Testlauf starten', () => runBlocks(project)));
      toolIcon(expert, 'sun', 'Astronomische Ereignisse', () => showSun(project));
      expert.append(button('Blockly → JS', safely(output => add({
        type: 'javascript', name: project.name + ' · JS', source: output,
      }))));
    } else {
      toolIcon(right, 'undo', 'Rückgängig', blocks.undo);
      toolIcon(right, 'redo', 'Wiederholen', blocks.redo);
      toolIcon(expert, 'sun', 'Astronomische Ereignisse', () => showSun(project));
      right.append(button('Als HA-YAML öffnen', openYaml));
    }
    toolIcon(expert, 'tools', 'Debug-Einstellungen', () => debugTools(project));
  } catch (error) {
    report(error.message, true);
  }
}

async function runBlocks(project) {
  if (project.running) return;
  project.running = true;
  renderProjectList();
  try {
    const {generateBlocks} = await import('./vendor/pro-blocks.js');
    const source = blocks && projects.get(active) === project ? blocks.generate(project.name) :
      generateBlocks(project.workspace, project.name);
    const response = await fetch('./api/pro-test-run', {
      method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({source}),
    });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.error);
    recordProtocol(project, JSON.stringify(result.trace, null, 2));
  } catch (error) { recordProtocol(project, error.message, true); }
  finally { project.running = false; renderProjectList(); }
}

function renderJavaScript(panel, project) {
  const row = toolbar(panel, project);
  const report = (text, error, line) => recordProtocol(project, text, error, line);
  const checkLabels = {de: ['Typen prüfen', 'Typprüfung erfolgreich.'],
    en: ['Check types', 'Type check passed.'], fr: ['Vérifier les types', 'Vérification des types réussie.']};
  const [checkLabel, checkPassed] = checkLabels[document.documentElement.lang] ?? checkLabels.de;
  const execute = async checkOnly => {
    const source = project.source;
    run.disabled = true;
    if (check) check.disabled = true;
    project.running = true;
    project.problem = false;
    renderProjectList();
    if (!checkOnly) report('Testlauf wird ausgeführt …');
    try {
      const response = await fetch('./api/pro-test-run', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({source, language: project.type, checkOnly, sharedScripts: project.sharedScripts}),
      });
      const result = await response.json();
      if (projects.get(active) === project && project.source === source) {
        codeEditor?.showProblems(result.diagnostics ?? []);
      }
      if (result.diagnostics?.length) {
        for (const {message, line} of result.diagnostics) report(message, true, line);
      } else if (!response.ok || !result.ok) report(result.error, true, result.line);
      else report(checkOnly ? checkPassed : JSON.stringify(result.trace, null, 2));
    } catch (error) {
      report(error.message, true);
    } finally {
      run.disabled = false;
      if (check) check.disabled = false;
      project.running = false;
      const currentRun = projects.get(active) === project && editor.querySelector('[data-run-javascript]');
      if (currentRun) currentRun.disabled = false;
      const currentCheck = projects.get(active) === project && editor.querySelector('[data-check-types]');
      if (currentCheck) currentCheck.disabled = false;
      renderProjectList();
    }
  };
  const run = button('Testlauf starten', () => execute(false));
  const check = project.type === 'typescript' ? button(checkLabel, () => execute(true)) : null;
  run.dataset.runJavascript = '';
  run.disabled = Boolean(project.running);
  const right = editorTools(row, project, {undo: () => codeEditor?.undo(), redo: () => codeEditor?.redo()});
  right.append(run);
  if (check) {
    check.dataset.checkTypes = '';
    check.disabled = Boolean(project.running);
    right.append(check);
  }
  const sharedLabels = {
    de: ['Globale Skripte', 'Gespeicherte Skripte auswählen. Mit export function werden Funktionen freigegeben.', 'Übernehmen', 'Keine globalen JavaScript- oder TypeScript-Skripte gespeichert.'],
    en: ['Global scripts', 'Select saved scripts. Use export function to expose functions.', 'Apply', 'No global JavaScript or TypeScript scripts saved.'],
    fr: ['Scripts globaux', 'Sélectionnez des scripts enregistrés. Utilisez export function pour exposer les fonctions.', 'Appliquer', 'Aucun script JavaScript ou TypeScript global enregistré.'],
  };
  const [sharedLabel, sharedHelp, sharedApply, sharedEmpty] = sharedLabels[document.documentElement.lang] ?? sharedLabels.de;
  right.append(button(sharedLabel, () => {
    const content = element('div');
    content.append(element('p', sharedHelp));
    const selected = new Set(project.sharedScripts ?? []);
    const choices = [...projects].filter(([id, item]) => id !== active && checkpoints.has(id) && item.folder === 'global' &&
      ['javascript', 'typescript'].includes(item.type));
    if (!choices.length) content.append(element('p', sharedEmpty));
    for (const [id, item] of choices) {
      const label = element('label');
      label.style.display = 'block';
      const toggle = element('input');
      toggle.type = 'checkbox';
      toggle.checked = selected.has(id);
      toggle.onchange = () => {
        if (!toggle.checked) selected.delete(id);
        else if (selected.size < 8) selected.add(id);
        else toggle.checked = false;
      };
      label.append(toggle, element('span', item.name + ' · shared.script_' + id));
      content.append(label);
    }
    const available = new Set(choices.map(([id]) => id));
    const dialog = editorDialog(sharedLabel, content);
    content.append(button(sharedApply, () => {
      const scripts = [...selected].filter(id => available.has(id));
      if (scripts.length) project.sharedScripts = scripts;
      else delete project.sharedScripts;
      refreshRuntimeControls();
      dialog.close();
    }));
  }));
  const expert = expertTools(right);
  toolIcon(expert, 'code', 'Quelltext anzeigen', () => showSource(project.source));
  toolIcon(expert, 'time', 'Zeitplan einfügen', () => {
    const content = element('div');
    const cron = element('input');
    cron.value = '0 7 * * *';
    cron.setAttribute('aria-label', 'CRON-Ausdruck');
    const status = element('p');
    content.append(cron, button('Einfügen', async () => {
      try {
        const {scheduleTrigger} = await import('./vendor/pro-blocks.js');
        const schedule = scheduleTrigger(cron.value);
        if (!dialog.open || projects.get(active) !== project) return;
        dialog.close();
        codeEditor?.insert('ha.schedule(' + JSON.stringify(schedule) + ', () => {\n});\n');
      } catch (error) { status.textContent = error.message; }
    }), status);
    const dialog = editorDialog('Zeitplan einfügen', content);
  });
  toolIcon(right, 'assist', 'Codebeispiel einfügen', () => {
    const choices = element('div');
    for (const [label, snippet] of [
      ['Zustand lesen', 'const state = ha.readState("binary_sensor.bewegung");\nha.log(state);\n'],
      ['Auf Zustandswechsel reagieren', 'ha.onState("binary_sensor.bewegung", () => {\n  ha.log("Zustand geändert");\n});\n'],
      ['HA-Aktion mit Parametern', 'ha.callAction("light.turn_on", "light.flur", {brightness_pct: 30});\n'],
    ]) {
      choices.append(button(label, () => { dialog.close(); codeEditor?.insert(snippet); }));
    }
    const dialog = editorDialog('Codebeispiel einfügen', choices);
  });
  toolIcon(expert, 'sun', 'Astronomische Ereignisse', () => showSun(project));
  toolIcon(right, 'entity', 'HA-Entität einfügen', () => {
    const target = codeEditor;
    openBlockEntity({kind: 'entity_id'}, '', value => target?.insert(JSON.stringify(value)),
      value => /^[a-z0-9_]+\.[a-z0-9_]+$/.test(value));
  });
  toolIcon(expert, 'tools', 'Debug-Einstellungen', () => debugTools(project));
  toolIcon(expert, 'help', 'Skript-API anzeigen', () => editorDialog('Skript-API', element('pre',
    'ha.readState(entity)\nha.readAttribute(entity, attribute)\nha.callAction(action, entity, data)\n' +
    'ha.binaryStatus(entity)\nha.actionAndWait(action, entity, {entity, state, timeoutMs, data})\n' +
    'await ha.defineDataPoint(key, {name, type, unit, initial, persist})\nawait ha.setDataPoint(key, value)\nha.getDataPoint(key)\nha.dataPointEntity(key)\n' +
    'await ha.notifyWithActions(service, {message, title, buttons: [{key, title}], timeoutMs})\nawait ha.calendarEvents(entity, start, end, titleContains)\n' +
    'ha.onStateFor(entity, state, ms, callback)\nha.onThreshold(entity, direction, threshold, hysteresis, callback)\n' +
    'ha.debounce(name, ms, callback)\nha.throttle(name, ms, callback)\nha.cancelGate(name, kind)\n' +
    'ha.onState(entity, callback)\nha.onEvent(event, callback)\nha.schedule(schedule, callback)\n' +
    'ha.timeout(name, ms, callback)\nha.log(message)')));
  renderCode(panel, project);
}

function renderCode(panel, project) {
  const typescript = project.type === 'typescript';
  const host = element('div');
  host.className = 'script-code';
  panel.append(host);
  codeEditor = mountCodeEditor(host, {
    source: project.source,
    typescript,
    label: typescript ? 'TypeScript-Quelltext' : 'JavaScript-Quelltext',
    onChange: source => {
      project.source = source;
      refreshRuntimeControls();
    },
  });
}

const templates = {
  script: 'alias: Neues Skript\nmode: single\nsequence:\n  - action: light.turn_on\n    target:\n      entity_id: light.flur\n',
  automation: 'alias: Neue Automation\nmode: single\ntriggers:\n  - trigger: state\n    entity_id: binary_sensor.bewegung\n    to: "on"\nconditions: []\nactions:\n  - action: light.turn_on\n    target:\n      entity_id: light.flur\n',
};
const detailsDialog = $('project-details-dialog');
const projectName = $('project-name');
const projectFolder = $('project-folder');
const projectIdPreview = $('project-id-preview');

function updateProjectId() {
  const name = projectName.value.trim();
  projectName.setCustomValidity(name ? '' : 'Bitte einen Namen eingeben.');
  const slug = projectSlug(name) || 'skript';
  const base = ['logic_studio', projectFolder.value, slug].filter(Boolean).join('.');
  const used = new Set([...projects.values()].map(project => project.scriptId));
  let id = base;
  for (let number = 2; used.has(id); number++) id = base + '_' + number;
  projectIdPreview.value = name ? id : '';
}

function chooseProjectDetails(draft) {
  projectDraft = draft;
  projectName.value = translatePro(draft.name, locale);
  projectFolder.replaceChildren(...[...projectFolders].map(([id, name]) => {
    const option = element('option', name);
    option.value = id;
    return option;
  }));
  projectFolder.value = '';
  updateProjectId();
  detailsDialog.returnValue = '';
  detailsDialog.showModal();
  projectName.select();
}

projectName.oninput = updateProjectId;
projectFolder.onchange = updateProjectId;
detailsDialog.onclose = () => {
  const draft = projectDraft;
  projectDraft = undefined;
  if (draft && detailsDialog.returnValue === 'create') {
    const folder = projectFolder.value;
    if (draft.type === 'flow' && draft.graph?.plan) draft.graph.plan.name = projectName.value.trim();
    collapsedProjectGroups.delete(folder);
    if (folder !== 'common' && folder !== 'global') collapsedProjectGroups.delete('');
    add({...draft, name: projectName.value.trim(), folder, scriptId: projectIdPreview.value});
  }
};

function projectSlug(name) {
  return name.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
}

let folderToRename;
function openFolderDialog(folder) {
  folderToRename = folder;
  const dialog = $('folder-dialog');
  $('folder-title').textContent = translatePro(folder ? 'Ordner umbenennen' : 'Neuen Ordner erstellen', locale);
  $('folder-submit').textContent = translatePro(folder ? 'Speichern' : 'Erstellen', locale);
  $('folder-name').value = projectFolders.get(folder) ?? '';
  dialog.returnValue = '';
  dialog.showModal();
  $('folder-name').select();
}

$('folder-dialog').onclose = () => {
  const folder = folderToRename;
  folderToRename = undefined;
  if ($('folder-dialog').returnValue !== 'create') return;
  const name = $('folder-name').value.trim();
  if (!name) return;
  if (folder !== undefined) {
    const previousName = projectFolders.get(folder);
    if (name === previousName || previousName === undefined) return;
    projectFolders.set(folder, name);
    if (!saveProjects()) projectFolders.set(folder, previousName);
    renderProjectList();
    return;
  }
  const base = projectSlug(name) || 'ordner';
  let id = base;
  for (let number = 2; projectFolders.has(id); number++) id = base + '_' + number;
  projectFolders.set(id, name);
  collapsedProjectGroups.delete('');
  if (!sortingProjects) saveProjects();
  renderProjectList();
};
$('project-dialog').onclose = () => {
  switch ($('project-dialog').returnValue) {
    case 'yaml':
      chooseYaml('HA-YAML erstellen', kind => chooseProjectDetails({
        type: 'yaml', name: kind === 'script' ? 'Neues HA-Skript' : 'Neue HA-Automation', kind, source: templates[kind],
      }));
      break;
    case 'rules':
      chooseProjectDetails({type: 'rules', name: 'Neue Regel'});
      break;
    case 'blocks':
      chooseProjectDetails({type: 'blocks', name: 'Neues Blockprojekt · YAML'});
      break;
    case 'blocks-js':
      chooseProjectDetails({type: 'blocks-js', name: 'Neues Blockprojekt · JS'});
      break;
    case 'flow': {
      chooseProjectDetails({type: 'flow', name: 'Funktionsplan', graph: {plan: emptyPlan()}});
      break;
    }
    case 'template':
      chooseNewTemplate(locale).then(draft=>{if(draft)add(draft);}).catch(error=>projectMessage(error.message));
      break;
    case 'javascript':
      chooseProjectDetails({type: 'javascript', name: 'Neues JavaScript', running: false, source:
        'const motion = ha.readState("binary_sensor.bewegung");\nif (motion === "on") ha.callAction("light.turn_on", "light.flur");\nha.log(motion);\n'});
      break;
    case 'typescript':
      chooseProjectDetails({type: 'typescript', name: 'Neues TypeScript', source:
        '// Typisierter Beispielcode\nconst temperature: number = 21;\n'});
      break;
  }
};
$('yaml-dialog').onclose = () => {
  const callback = yamlDialogAction;
  yamlDialogAction = undefined;
  if ($('yaml-dialog').returnValue === 'confirm') callback?.($('yaml-kind').value);
};
$('open-yaml').onclick = () => {
  projectMenu.hidden = true;
  menuControl.setAttribute('aria-expanded', 'false');
  $('yaml-file').click();
};
$('yaml-file').onchange = async event => {
  const [file] = event.target.files;
  event.target.value = '';
  if (!file) return;
  const message = element('p');
  message.setAttribute('role', 'alert');
  try {
    if (file.size > 1_000_000) throw new Error('Die YAML-Datei darf höchstens 1 MB groß sein.');
    const source = new TextDecoder('utf-8', {ignoreBOM: true, fatal: true}).decode(await file.arrayBuffer());
    chooseYaml('YAML-Datei öffnen', kind => add({type: 'yaml', name: file.name.replace(/\.ya?ml$/i, ''), kind, source}));
  } catch (error) {
    message.textContent = error.message;
    editor.prepend(message);
  }
};
const empty = element('p', 'Ein Skript aus der Projektliste öffnen oder mit ＋ ein neues erstellen.');
empty.className = 'empty-editor';
editor.append(empty);
await restoreProjects();
void refreshTemplates();
syncExpertMode();
renderProjectList();
syncLanguage();
fetch('./api/info').then(response => response.ok ? response.json() : null).then(info => {
  if (info?.version) $('pro-version').textContent = info.version;
}).catch(() => {});
$('download-project-draft').onclick = () => {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(recoveryKey))?.tree; } catch {}
  const tree = saved ?? {folders: [...projectFolders], expertMode, projects: [...projects].map(
    ([id, {protocol, running, problem, ...project}]) => [id, project])};
  download('logic-studio-pro-projekte.json', JSON.stringify(tree, null, 2));
};
const language = connectLanguage({
  picker: false,
  getLanguage: () => locale,
  translateText: translatePro,
  setLanguage: value => {
    locale = value;
    pollSharedHA();
    try { localStorage.setItem(languageKey, value); } catch {}
    syncLanguage();
    refreshTabSaveState();
    const project = projects.get(active);
    if (['blocks', 'blocks-js', 'rules', 'template'].includes(project?.type)) show(active, true);
    else renderProjectList();
  },
});
