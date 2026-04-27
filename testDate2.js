import { parseKST } from './lib/dateUtil.js';

const now = new Date().getTime();
const nString = new Date(now).toLocaleString();

const startStr = '2026-04-27 11:00';
const endStr = '2026-04-27 11:30';

const start = parseKST(startStr);
const end = parseKST(endStr);

console.log('--- TEST ---');
console.log('Now:', now, nString, new Date(now).toISOString());
console.log('Start (' + startStr + '):', start, new Date(start).toLocaleString());
console.log('End (' + endStr + '):', end, new Date(end).toLocaleString());

console.log('isEnded (now > end):', now > end);
console.log('isOngoing (now >= start && now <= end):', now >= start && now <= end);
