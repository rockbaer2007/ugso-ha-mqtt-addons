import {createInterface} from 'node:readline';
import {createHAHub} from './ha-hub.mjs';

const lines = createInterface({input: process.stdin});
const first = await new Promise(resolve => lines.once('line', resolve));
const {config, port, secret} = JSON.parse(first);
const hub = await createHAHub(config, {port, secret,
  report: status => process.stdout.write(JSON.stringify({type: 'status', status}) + '\n')});
process.stdout.write(JSON.stringify({type: 'listening', port: hub.port}) + '\n');
const close = () => hub.close().finally(() => process.exit());
process.once('SIGTERM', close);
process.once('SIGINT', close);
lines.once('close', close);
