import io
import subprocess
import time
import unittest
from unittest.mock import Mock, patch
from server import ScriptRuntime


class RuntimeLifecycleTests(unittest.TestCase):
    def wait_for(self, runtime, predicate):
        deadline = time.monotonic() + 8
        while time.monotonic() < deadline:
            with runtime.lock:
                if predicate():
                    return
            time.sleep(0.02)
        self.fail('Worker condition timed out')

    def test_real_worker_stop_cancels_pending_timer_and_restart_runs_once(self):
        runtime = ScriptRuntime()
        key = ('owner', '42')
        try:
            runtime.control(*key, 'start', source='ha.timeout("late",600,()=>ha.log("LATE")); ha.log("old started");', language='javascript')
            self.wait_for(runtime, lambda: any(m['text'] == 'old started' for m in runtime.jobs[key]['messages']))
            old = runtime.jobs[key]['process']
            runtime.control(*key, 'stop')
            self.assertIsNotNone(old.poll())
            runtime.control(*key, 'restart', source='const duration=30+40; await ha.pause(duration); ha.log("new once");', language='javascript')
            self.wait_for(runtime, lambda: any(m['text'] == 'new once' for m in runtime.jobs[key]['messages']))
            time.sleep(0.7)
            texts = [m['text'] for m in runtime.jobs[key]['messages']]
            self.assertNotIn('LATE', texts)
            self.assertEqual(texts.count('new once'), 1)
            self.assertEqual(runtime.jobs[key]['state'], 'running')
        finally:
            runtime.close()

    def test_real_worker_rejects_zero_interval_before_any_callback(self):
        runtime = ScriptRuntime()
        key = ('owner', '42')
        try:
            runtime.control(*key, 'start', source='ha.interval("bad",0,()=>ha.log("must not run"));', language='javascript')
            self.wait_for(runtime, lambda: runtime.jobs[key]['state'] == 'error')
            texts = [m['text'] for m in runtime.jobs[key]['messages']]
            self.assertTrue(any('Invalid timer duration' in m for m in texts))
            self.assertNotIn('must not run', texts)
        finally:
            runtime.close()

    def test_restart_waits_for_forced_exit_before_spawning_replacement(self):
        runtime = ScriptRuntime()
        old = Mock()
        old.poll.return_value = None
        old.wait.side_effect = [subprocess.TimeoutExpired('worker', 2), 0]
        job = {'process': old, 'state': 'running', 'messages': []}
        runtime.jobs[('owner', '42')] = job
        replacement = Mock()
        replacement.poll.return_value = None
        def spawn(*args, **kwargs):
            old.kill.assert_called_once()
            self.assertEqual(old.wait.call_count, 2)
            self.assertEqual(job['state'], 'stopped')
            return replacement
        with patch('server.subprocess.Popen', side_effect=spawn), patch('server.threading.Thread'):
            runtime.control('owner', '42', 'restart', source='ha.log("new");', language='javascript')
        self.assertIs(runtime.jobs[('owner', '42')]['process'], replacement)

    def test_failed_forced_exit_never_starts_an_overlapping_worker(self):
        runtime = ScriptRuntime()
        old = Mock()
        old.poll.return_value = None
        old.wait.side_effect = subprocess.TimeoutExpired('worker', 2)
        runtime.jobs[('owner', '42')] = {'process': old, 'state': 'running', 'messages': []}
        with patch('server.subprocess.Popen') as spawn:
            with self.assertRaises(subprocess.TimeoutExpired):
                runtime.control('owner', '42', 'restart', source='', language='javascript')
            spawn.assert_not_called()

    def test_old_collector_cannot_publish_into_replacement_log(self):
        runtime = ScriptRuntime()
        old = Mock()
        old.stdout = io.StringIO('{"type":"log","text":"late"}\n')
        old.wait.return_value = 0
        previous = {'process': old, 'state': 'running', 'messages': []}
        current = {'process': None, 'state': 'running', 'messages': []}
        runtime.jobs[('owner', '42')] = current
        runtime.collect(('owner', '42'), previous)
        self.assertEqual(current['messages'], [])
        self.assertEqual(previous['messages'], [])
        self.assertEqual(current['state'], 'running')

    def test_stop_keeps_other_project_and_process_untouched(self):
        runtime = ScriptRuntime()
        for key in ['one', 'two']:
            runtime.jobs[('owner', key)] = {'process': Mock(poll=Mock(return_value=None)), 'state': 'running', 'messages': []}
        runtime.control('owner', 'one', 'stop')
        self.assertEqual(runtime.jobs[('owner', 'one')]['state'], 'stopped')
        runtime.jobs[('owner', 'two')]['process'].terminate.assert_not_called()
        self.assertEqual(runtime.jobs[('owner', 'two')]['state'], 'running')
