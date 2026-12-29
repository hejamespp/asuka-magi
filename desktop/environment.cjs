'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
module.exports = function localProfile(dir, demo = false) {
  const empty = path.join(dir, 'empty');
  fs.mkdirSync(empty, {recursive:true, mode:0o700});
  return {
    AGENT_STANDUP_PROJECTS: path.join(empty,'projects'),
    AGENT_STANDUP_CC_SESSIONS: path.join(empty,'sessions'),
    AGENT_STANDUP_CODEX: demo ? empty : process.env.CODEX_HOME || path.join(os.homedir(),'.codex'),
    AGENT_STANDUP_PREFS: path.join(dir,'prefs.json'),
    AGENT_STANDUP_CHARACTERS: path.join(dir,'characters'),
    AGENT_STANDUP_CLAUDE_DIRS:'off', AGENT_STANDUP_VIBE:'off',
    AGENT_STANDUP_ANTIGRAVITY:'off', AGENT_STANDUP_CURSOR:'off',
    AGENT_STANDUP_COWORK:'off', AGENT_STANDUP_REPLY:'off',
    DO_NOT_TRACK:'1', NO_UPDATE_NOTIFIER:'1'
  };
};
