"""Own state-only device fixtures; never configure hardware or integrations."""
import copy
import json
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'app'))
import main

DOMAINS=[('cover','cover','Rollladen','open',15,{'current_position':35}),
         ('fan','fan','Ventilator','on',49,{'percentage':40}),
         ('media_player','media','Mediaplayer','playing',20533,{'volume_level':.5}),
         ('lock','lock','Schloss','locked',0,{}),
         ('vacuum','vacuum','Saugroboter','docked',8220,{}),
         ('binary_sensor','binary','Fensterkontakt','on',0,{'device_class':'window'})]


def demo_states():
    return [{'entity_id':domain+'.ugso_studio_306_test','state':state,
             'attributes':{'friendly_name':title,'supported_features':features,**attrs}}
            for domain,kind,title,state,features,attrs in DOMAINS]


def demo_project(read_only=True):
    project=copy.deepcopy(main.DEFAULT_PROJECT)
    project['name']='UGSO306 Device Domains Test'
    project.setdefault('settings',{}).update(autoSave=False,widgetLocale='de')
    project['pages']=[]
    for presentation in ('tile','floorplan'):
        widgets=[]
        for i,(domain,kind,title,state,features,attrs) in enumerate(DOMAINS):
            widgets.append({'id':kind+'-'+presentation,'type':'device-'+kind+'-'+presentation,
                'deviceKind':kind,'presentation':presentation,'entityId':domain+'.ugso_studio_306_test',
                'title':title,'name':title,'readOnly':read_only,'showName':True,'showState':True,
                'visible':True,'captionInitialized':True,'x':20+i%3*310,'y':20+i//3*310,
                'width':290,'height':280 if presentation=='tile' else 120})
        project['pages'].append({'id':presentation,'name':presentation,'visible':True,
            'page':{'width':960,'height':650,'preset':'custom','background':'#202124'},'widgets':widgets})
    project['currentPageId']='tile'
    return project


if __name__=='__main__':
    target=Path(sys.argv[1]);target.mkdir(parents=True,exist_ok=True)
    (target/'demo-project.json').write_text(json.dumps(demo_project(),ensure_ascii=False),encoding='utf-8')
    (target/'demo-states.json').write_text(json.dumps(demo_states(),ensure_ascii=False),encoding='utf-8')
