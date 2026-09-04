// index.js — mudra-bridge-core: gesture vocabulary + voice synonyms for
// the Mudra vessel bridge. 4 preset mappings: default, salmon-gillnet,
// trolling, longline. 11 gestures × 4 categories.
//
// Use this in browser, Node.js, or a Web Worker. The full bridge
// (BLE, OpenCV, NMEA) lives in the Python package mudra-vessel-bridge.

const GESTURES = [
  { name: 'pinch_index', label: 'Index pinch', category: 'navigation' },
  { name: 'pinch_middle', label: 'Middle pinch', category: 'navigation' },
  { name: 'pinch_ring', label: 'Ring pinch', category: 'deck' },
  { name: 'pinch_pinky', label: 'Pinky pinch', category: 'deck' },
  { name: 'flick_right', label: 'Flick right', category: 'engine' },
  { name: 'flick_left', label: 'Flick left', category: 'engine' },
  { name: 'flick_up', label: 'Flick up', category: 'engine' },
  { name: 'flick_down', label: 'Flick down', category: 'engine' },
  { name: 'squeeze', label: 'Squeeze (whole hand)', category: 'safety' },
  { name: 'tap_thumb', label: 'Thumb tap', category: 'deck' },
  { name: 'swipe_out', label: 'Swipe outward', category: 'safety' },
];

const DEFAULT_MAPPING = {
  pinch_index:  { action: 'turn_port',  params: { delta_deg: 10 }, voice_ack: 'Turn port 10 degrees' },
  pinch_middle: { action: 'turn_stbd',  params: { delta_deg: 10 }, voice_ack: 'Turn starboard 10 degrees' },
  pinch_ring:   { action: 'pay_out',    params: { delta_m: 5 },    voice_ack: 'Pay out 5 meters' },
  pinch_pinky:  { action: 'haul_in',    params: { delta_m: 5 },    voice_ack: 'Haul in 5 meters' },
  flick_right:  { action: 'rpm_up',      params: { delta_rpm: 50 }, voice_ack: 'RPM plus 50' },
  flick_left:   { action: 'rpm_down',    params: { delta_rpm: 50 }, voice_ack: 'RPM minus 50' },
  flick_up:     { action: 'all_stop',    params: {},               voice_ack: 'All stop' },
  flick_down:   { action: 'full_ahead',  params: {},               voice_ack: 'Full ahead' },
  squeeze:      { action: 'emergency',   params: {},               voice_ack: 'EMERGENCY STOP' },
  tap_thumb:    { action: 'haul_back',   params: {},               voice_ack: 'Haul back complete' },
  swipe_out:    { action: 'drop_hooks',  params: {},               voice_ack: 'Drop hooks' },
};

const SALMON_GILLNET_MAPPING = {
  ...DEFAULT_MAPPING,
  pinch_index: { action: 'turn_port', params: { delta_deg: 5 }, voice_ack: 'Turn port 5 degrees' },
  pinch_middle: { action: 'turn_stbd', params: { delta_deg: 5 }, voice_ack: 'Turn starboard 5 degrees' },
  tap_thumb: { action: 'mark_set', params: { net_id: 'auto' }, voice_ack: 'Net set marked' },
};

const TROLLING_MAPPING = {
  ...DEFAULT_MAPPING,
  pinch_index: { action: 'turn_port', params: { delta_deg: 2 }, voice_ack: 'Turn port 2 degrees' },
  pinch_middle: { action: 'turn_stbd', params: { delta_deg: 2 }, voice_ack: 'Turn starboard 2 degrees' },
  flick_right: { action: 'rpm_up', params: { delta_rpm: 25 }, voice_ack: 'RPM plus 25' },
  flick_left: { action: 'rpm_down', params: { delta_rpm: 25 }, voice_ack: 'RPM minus 25' },
};

const LONGLINE_MAPPING = {
  ...DEFAULT_MAPPING,
  pinch_index: { action: 'next_basket', params: {}, voice_ack: 'Next basket' },
  pinch_middle: { action: 'prev_basket', params: {}, voice_ack: 'Previous basket' },
  pinch_ring: { action: 'set_hook', params: { hook_num: 'auto' }, voice_ack: 'Hook set' },
  pinch_pinky: { action: 'haul_basket', params: {}, voice_ack: 'Hauling basket' },
};

const PRESETS = {
  default: DEFAULT_MAPPING,
  'salmon-gillnet': SALMON_GILLNET_MAPPING,
  trolling: TROLLING_MAPPING,
  longline: LONGLINE_MAPPING,
};

function getMapping(preset = 'default') {
  if (!PRESETS[preset]) {
    throw new Error(`Unknown preset: ${preset}. Available: ${Object.keys(PRESETS).join(', ')}`);
  }
  return PRESETS[preset];
}

function listPresets() {
  return Object.keys(PRESETS);
}

function getGesture(name) {
  return GESTURES.find(g => g.name === name);
}

function listGestures() {
  return GESTURES;
}

// Voice command synonyms (matches voice_commands.py)
const VOICE_SYNONYMS = {
  'turn port': 'turn_port',
  'bear port': 'turn_port',
  'bear off': 'turn_port',
  'port 10': 'turn_port',
  'turn left': 'turn_port',
  'turn to port': 'turn_port',
  'turn starboard': 'turn_stbd',
  'bear starboard': 'turn_stbd',
  'turn right': 'turn_stbd',
  'stbd 10': 'turn_stbd',
  'turn to starboard': 'turn_stbd',
  'all stop': 'all_stop',
  'stop': 'all_stop',
  'kill the engine': 'all_stop',
  'full ahead': 'full_ahead',
  'ahead': 'full_ahead',
  'pay out': 'pay_out',
  'pay out line': 'pay_out',
  'pay out 5 meters': 'pay_out',
  'haul in': 'haul_in',
  'haul in line': 'haul_in',
  'haul': 'haul_in',
  'drop hooks': 'drop_hooks',
  'set': 'drop_hooks',
  'emergency': 'emergency',
  'mayday': 'emergency',
  'kill it': 'emergency',
};

function parseVoiceCommand(text) {
  if (!text) return null;
  const t = String(text).toLowerCase().trim();
  for (const [phrase, action] of Object.entries(VOICE_SYNONYMS)) {
    if (t.includes(phrase)) {
      return { action, matched_phrase: phrase, confidence: phrase.length / t.length };
    }
  }
  return null;
}

module.exports = {
  GESTURES,
  DEFAULT_MAPPING,
  PRESETS,
  VOICE_SYNONYMS,
  getMapping,
  listPresets,
  getGesture,
  listGestures,
  parseVoiceCommand,
};
