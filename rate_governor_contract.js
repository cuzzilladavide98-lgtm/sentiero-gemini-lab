#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert');
const s=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
assert(s.includes("const AI_RATE_LS='sentiero-gemini-lab-rate-v1'"),'namespaced rate state missing');
assert(s.includes('function _aiRatePut(model,kind,resp,data)'),'rate cooldown writer missing');
assert(s.includes('function _aiRateChainState(chain)'),'rate chain gate missing');
assert(s.includes("salti.push(model+':429')"),'429 model skip trace missing');
const p=s.indexOf('if(r.status===429){');
const q=s.indexOf('if(r.status>=500)',p);
const block=s.slice(p,q);
assert(!/attempt<1/.test(block),'429 still retries same model immediately');
assert(block.includes('if(mi<chain.length-1) break'),'429 must fall through only to a different model');
assert(s.includes('if(_bancoStopQuota(righe,box,note)) return;'),'voice bench does not stop on exhausted chain');
assert(s.includes("zero chiamate inutili"),'bench quota UX missing');
assert(s.includes("'pausa:'"),'cooldown-only diagnostics must be distinguished from real failures');
assert(s.includes("match(/:429/g)"),'diagnostics must count 429 attempts hidden inside successful/fallback traces');
console.log('PASS: 429 uses per-model cooldown, no same-model hammering, and benches stop without useless calls');
