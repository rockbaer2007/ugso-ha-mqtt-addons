import json
import queue
import sys
import threading
import time
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'app'))
from ha_session import SharedHA, HAUnavailable


class Socket:
    def __init__(self, state='RUNNING'):
        self.messages=queue.Queue()
        self.messages.put({'type':'auth_required'})
        self.sent=[]
        self.state=state
        self.closed=False

    def settimeout(self, value):
        pass

    def recv(self):
        value=self.messages.get(timeout=2)
        if value is None:
            raise OSError('closed')
        return json.dumps(value)

    def send(self, value):
        data=json.loads(value);self.sent.append(data)
        if data['type']=='auth':
            self.messages.put({'type':'auth_ok'})
            return
        if data['type']=='get_config':
            result={'state':self.state}
        elif data['type']=='get_states':
            result=[{'entity_id':'sensor.test','state':'1','last_updated':'2026-12-17T10:00:00Z','attributes':{'private':'server only'}}]
        else:
            result=None
        self.messages.put({'type':'result','id':data['id'],'success':True,'result':result})

    def close(self):
        self.closed=True;self.messages.put(None)

    def event(self, value):
        self.messages.put({'type':'event','event':{'event_type':'state_changed','data':{'entity_id':'sensor.test','new_state':None if value is None else {'entity_id':'sensor.test','state':value}}}})


class SessionTests(unittest.TestCase):
    def session(self, socket=None):
        connection=socket or Socket()
        session=SharedHA(connect=lambda *args,**kwargs:connection,token=lambda:'test-secret')
        self.addCleanup(session.stop)
        return session,connection

    def wait(self, condition):
        deadline=time.monotonic()+2
        while not condition() and time.monotonic()<deadline:
            time.sleep(.005)
        self.assertTrue(condition())

    def test_one_connection_and_cached_snapshot_for_parallel_consumers(self):
        session,socket=self.session()
        rows=session.commands(['get_states'])
        results=[]
        threads=[threading.Thread(target=lambda:results.append(session.commands(['get_states']))) for _ in range(12)]
        for thread in threads:thread.start()
        for thread in threads:thread.join()
        self.assertEqual(len(results),12)
        self.assertEqual(session.connections,1)
        self.assertEqual(sum(row['type']=='get_states' for row in socket.sent),1)
        rows[0][0]['state']='changed by consumer'
        self.assertEqual(session.commands(['get_states'])[0][0]['state'],'1')

    def test_push_update_and_removal_and_filtered_notifications(self):
        session,socket=self.session();session.commands(['get_states'])
        baseline=session.updates(0,[],timeout=0)
        socket.event('8');self.wait(lambda:session.states['sensor.test']['state']=='8')
        result=session.updates(baseline['cursor'],['sensor.test'],timeout=0)
        self.assertEqual(result['changed'],['sensor.test'])
        self.assertNotIn('private',json.dumps(result))
        self.assertNotIn('test-secret',json.dumps(result))
        self.assertEqual(session.updates(baseline['cursor'],['sensor.other'],timeout=0)['changed'],[])
        socket.event(None);self.wait(lambda:'sensor.test' not in session.states)
        self.assertEqual(session.commands(['get_states']),[[]])

    def test_offline_actions_are_not_queued(self):
        session,socket=self.session(Socket('STARTING'))
        with self.assertRaises(HAUnavailable):
            session.commands([{'type':'call_service','domain':'switch','service':'turn_on'}])
        self.assertFalse(any(row['type']=='call_service' for row in socket.sent))
        self.assertFalse(session.ready)

    def test_rpc_multiplex_and_single_send(self):
        session,socket=self.session();session.commands(['get_states'])
        self.assertEqual(session.commands(['config/entity_registry/list',{'type':'call_service','domain':'switch','service':'turn_on'}]),[None,None])
        self.assertEqual(sum(row['type']=='call_service' for row in socket.sent),1)

    def test_disconnect_clears_states_and_fails_pending_request(self):
        session,socket=self.session();session.commands(['get_states'])
        socket.messages.put(None)
        self.wait(lambda:not session.ready)
        self.assertEqual(session.states,{})
        with self.assertRaises(HAUnavailable):session.commands([{'type':'call_service'}])

    def test_journal_overflow_forces_refresh(self):
        session,socket=self.session();session.commands(['get_states'])
        with session.cv:
            for index in range(1100):session._notify('sensor.other')
        self.assertTrue(session.updates(1,['sensor.test'],timeout=0)['reset'])

    def test_hot_state_reads_do_not_copy_unrequested_entities_or_attributes(self):
        session,socket=self.session();session.commands(['get_states'])
        class NeverCopy:
            def __deepcopy__(self,memo):raise AssertionError('unrequested value copied')
        with session.cv:
            session.states['sensor.other']={'attributes':{'large':NeverCopy()}}
            session.states['sensor.test']['attributes']['large']=NeverCopy()
        rows=session.commands(['get_states'],selected={'sensor.test':{'private'}})[0]
        self.assertEqual(len(rows),1)
        self.assertEqual(rows[0]['attributes'],{'private':'server only'})

    def test_rejected_command_hides_payload(self):
        with self.assertRaises(HAUnavailable) as result:
            SharedHA._result({'success':False,'error':{'message':'test-secret'}})
        self.assertNotIn('test-secret',str(result.exception))

    def test_out_of_order_rpc_results_are_delivered_to_their_caller(self):
        session,socket=self.session();session.commands(['get_states'])
        original=socket.send
        def delayed(value):
            data=json.loads(value)
            if data['type']=='call_service':socket.sent.append(data)
            else:original(value)
        socket.send=delayed
        results={}
        def call(label):results[label]=session.commands([{'type':'call_service','label':label}])[0]
        first=threading.Thread(target=call,args=('first',));second=threading.Thread(target=call,args=('second',))
        first.start();second.start();self.wait(lambda:sum(row['type']=='call_service' for row in socket.sent)==2)
        for row in reversed([row for row in socket.sent if row['type']=='call_service']):socket.messages.put({'type':'result','id':row['id'],'success':True,'result':row['label']})
        first.join(timeout=2);second.join(timeout=2)
        self.assertEqual(results,{'first':'first','second':'second'})

    def test_timed_out_action_is_not_replayed(self):
        session,socket=self.session();session.commands(['get_states'])
        original=socket.send
        def delayed(value):
            data=json.loads(value)
            if data['type']=='call_service':socket.sent.append(data)
            else:original(value)
        socket.send=delayed
        with self.assertRaises(HAUnavailable):session.commands([{'type':'call_service'}],timeout=.02)
        self.assertEqual(sum(row['type']=='call_service' for row in socket.sent),1)
        self.assertEqual(session.commands(['get_states'])[0][0]['state'],'1')

    def test_reconnect_resynchronizes_without_replaying_actions(self):
        sockets=[Socket(),Socket()]
        session=SharedHA(connect=lambda *args,**kwargs:sockets.pop(0),token=lambda:'test-secret')
        self.addCleanup(session.stop)
        self.assertEqual(session.commands(['get_states'])[0][0]['state'],'1')
        connection=session.socket
        session.commands([{'type':'call_service'}])
        connection.messages.put(None)
        self.wait(lambda:session.connections==2 and session.ready)
        self.assertEqual(sum(row['type']=='call_service' for row in connection.sent),1)
        self.assertFalse(any(row['type']=='call_service' for row in session.socket.sent))
        self.assertEqual(session.commands(['get_states'])[0][0]['state'],'1')

    def test_runtime_events_share_connection_and_do_not_leak_into_state_updates(self):
        connection=Socket()
        events=queue.Queue()
        session=SharedHA(connect=lambda *args,**kwargs:connection,token=lambda:'test-secret',event_handlers={'ugso_grafik_runtime_command':events.put_nowait})
        self.addCleanup(session.stop)
        session.commands(['get_states'])
        baseline=session.updates(0,[],timeout=0)
        event={'event_type':'ugso_grafik_runtime_command','data':{'message':'private message'}}
        connection.messages.put({'type':'event','event':event})
        self.assertEqual(events.get(timeout=2),event)
        self.assertEqual(session.connections,1)
        self.assertEqual(sum(row.get('event_type')=='ugso_grafik_runtime_command' for row in connection.sent),1)
        self.assertEqual(session.updates(baseline['cursor'],[],timeout=0)['cursor'],baseline['cursor'])
        self.assertEqual(session.commands(['get_states'])[0][0]['state'],'1')


if __name__=='__main__':unittest.main()
