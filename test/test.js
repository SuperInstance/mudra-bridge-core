const mb = require('../index.js');

console.log('mudra-bridge-core self-test');

// 11 gestures
if (mb.listGestures().length !== 11) throw new Error('expected 11 gestures');
console.log('  gestures:', mb.listGestures().length, '✓');

// 4 presets
if (mb.listPresets().length !== 4) throw new Error('expected 4 presets');
console.log('  presets:', mb.listPresets().join(', '), '✓');

// default mapping has all 11
const def = mb.getMapping('default');
if (Object.keys(def).length !== 11) throw new Error('default mapping should have 11');
console.log('  default mapping keys:', Object.keys(def).length, '✓');

// Voice synonyms
const r1 = mb.parseVoiceCommand('turn port 20 degrees');
if (!r1 || r1.action !== 'turn_port') throw new Error('turn port should match');
console.log('  voice "turn port 20 degrees" ->', r1.action, '(conf', r1.confidence.toFixed(2) + ')', '✓');

const r2 = mb.parseVoiceCommand('turn right 20 degrees');
if (!r2 || r2.action !== 'turn_stbd') throw new Error('turn right should match starboard');
console.log('  voice "turn right 20 degrees" ->', r2.action, '✓');

const r2b = mb.parseVoiceCommand('bear off');
if (!r2b || r2b.action !== 'turn_port') throw new Error('bear off should match turn_port');
console.log('  voice "bear off" ->', r2b.action, '✓');

const r3 = mb.parseVoiceCommand('mayday mayday');
if (!r3 || r3.action !== 'emergency') throw new Error('mayday should match emergency');
console.log('  voice "mayday mayday" ->', r3.action, '✓');

console.log('  ✓ all checks passed');
