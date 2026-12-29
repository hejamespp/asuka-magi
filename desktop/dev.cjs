'use strict';
// Local web development and isolated fixture testing only.
const path = require('node:path');
const dir = process.env.MAGI_PROFILE || path.resolve(__dirname,'../build/dev-profile');
Object.assign(process.env, require('./environment.cjs')(dir, process.env.MAGI_DEMO==='1'));
require('../core/server.js').start(Number(process.env.PORT || 14749));
