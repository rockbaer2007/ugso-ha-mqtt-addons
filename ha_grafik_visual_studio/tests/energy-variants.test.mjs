import test from 'node:test';
import assert from 'node:assert/strict';
import {energyGrid,energyBalance,energyValue,energyHistoryFactor} from '../web/energy.js';
const states=(grid,exported)=>({'sensor.grid':{state:grid},'sensor.export':{state:exported},'sensor.pv':{state:1000}});
test('signed grid and separate positive export share one balance without double subtraction',()=>{
 const w={gridEntityId:'sensor.grid',productionEntityId:'sensor.pv'};
 assert.deepEqual(energyGrid(w,states(-200)),{net:-200,imported:0,exported:200});
 assert.deepEqual(energyGrid({...w,exportEntityId:'sensor.export'},states(-200,200)),{net:-200,imported:0,exported:200});
 assert.deepEqual(energyGrid({...w,exportEntityId:'sensor.export'},states(300,100)),{net:200,imported:300,exported:100});
 assert.equal(energyBalance({...w,exportEntityId:'sensor.export'},states(-200,200)).house,800);
});
test('missing separate export is unknown and true zero remains a valid grid reading',()=>{
 const w={gridEntityId:'sensor.grid',exportEntityId:'sensor.export'};
 for(const value of [undefined,null,'unknown','unavailable',''])assert.equal(energyGrid(w,states(300,value)).net,null);
 assert.equal(energyGrid(w,states(0,0)).net,0);assert.equal(energyGrid(w,states('unknown',200)).net,null);
 assert.equal(energyGrid(w,states(0,200)).net,-200);
});
test('Energy scalar and secondary sources resolve attributes and units once without changing IDs',()=>{
 const w={id:'w',energyKind:'distribution',unit:'kW',node1EntityId:'sensor.attr',sourceOptionsEnabled:true,sourceAttribute__node1EntityId:'reading',sourceAutoUnit__node1EntityId:true,node1Factor:.001,node1SecondEntityId:'sensor.attr',node1SecondUnit:'W',sourceAttribute__node1SecondEntityId:'reading'};
 const snapshot=structuredClone(w),s={'sensor.attr':{state:'active',attributes:{reading:2000,unit_of_measurement:'W'}}};
 assert.equal(energyValue(w,s,'node1'),2);assert.equal(energyValue(w,s,'node1Second'),2000);assert.deepEqual(w,snapshot);
 assert.equal(energyValue({...w,unit:'kWh'},s,'node1'),null);
 assert.equal(energyValue({...w,sourceOptionsEnabled:false},s,'node1'),null);
});
test('history conversion uses original HA IDs and permits compatible Wh to kWh only',()=>{
 const w={energyKind:'costs',consumptionEntityId:'sensor.counter',sourceOptionsEnabled:true,sourceAutoUnit__consumptionEntityId:true};
 assert.equal(energyHistoryFactor(w,{'sensor.counter':{attributes:{unit_of_measurement:'Wh'}}},'consumption'),.001);
 assert.equal(energyHistoryFactor(w,{'sensor.counter':{attributes:{unit_of_measurement:'W'}}},'consumption'),null);
 assert.equal(w.consumptionEntityId,'sensor.counter');
});
