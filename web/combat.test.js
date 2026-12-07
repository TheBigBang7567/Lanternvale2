import test from 'node:test';
import assert from 'node:assert/strict';
import { CounterWindow, canParry, judgmentEligible, profiles } from './combat.js';
test('counter belongs to one attacker, expires exactly at deadline, consumes once', () => {
 const w = new CounterWindow(); w.open('enemy', 1); assert.equal(w.consume('other',1.2),false); assert.equal(w.consume('enemy',1.3),true); assert.equal(w.consume('enemy',1.4),false); w.open('enemy',2,1); assert.equal(w.available('enemy',3),false);
});
test('parry rejects rear, late and unblockable attacks',()=>{assert.ok(canParry(1,1.1,1)); assert.equal(canParry(1,1,-1),false);assert.equal(canParry(1,2,-1),false);assert.equal(canParry(1,2,1,false),false);});
test('judgment needs boss vulnerability, power and range',()=>{const p={boss:true,health:20,vulnerableUntil:4,now:3,distance:2,power:50};assert.ok(judgmentEligible(p));for(const change of [{boss:false},{health:26},{health:0},{power:49},{distance:4},{now:4}])assert.equal(judgmentEligible({...p,...change}),false);});
test('five disciplines have bounded unique timing profiles',()=>{assert.equal(Object.keys(profiles).length,5);for(const p of Object.values(profiles)){assert.ok(p.damage>0);assert.ok(p.impacts.every(t=>t>0&&t<p.duration));}assert.equal(profiles.daggers.impacts.length,2);});
