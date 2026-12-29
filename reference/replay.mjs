// Offline reference replay. Only engine inputs are supplied, never the score or target state.
import assert from 'node:assert/strict'
import {newGame, step, diff, lead, impactRadius} from './orbit.mjs'

const idle = Object.freeze({turn:0, aim:null, fire:false, pulse:false})
function steer(state) {
  let first, shortest = Infinity
  for (const rock of state.rocks) {
    const eta = (rock.r - impactRadius) / rock.speed
    if (eta < shortest) { shortest = eta; first = rock }
  }
  if (!first) return idle
  const aim = lead(first)
  return {turn:0, aim, fire:Math.abs(diff(aim, state.ship)) < 0.12, pulse:false}
}

function run(name, controls) {
  const state = newGame(), breaks = {basalt:0, steel:0, prism:0, chip:0}
  const marks = [], impacts = []
  let shots = 0
  while (state.phase === 'playing') {
    assert.ok(state.age < 5000, 'unexpected replay length')
    for (const event of step(state, controls(state))) {
      if (event.kind === 'impact') impacts.push(state.age)
      if (event.kind === 'fire') shots++
      if (event.kind === 'shatter') breaks[event.material]++
      if (event.kind === 'wave') marks.push([state.age, 'ready', state.wave + 1])
      assert.notEqual(event.kind, 'pulse')
    }
    if (state.transition === 102) marks.push([state.age, 'clear', state.wave + 1, state.broken, state.points])
  }
  return {name, phase:state.phase, steps:state.age, points:state.points, hull:state.hull,
    cleared:state.broken, shots, breaks, impacts, marks}
}
const loss = run('idle', () => idle)
const win = run('aimed', steer)
assert.deepEqual(loss.impacts, [403,448,499,637])
assert.deepEqual([loss.phase,loss.steps,loss.hull,loss.points,loss.cleared], ['lost',637,0,0,0])
assert.deepEqual(win.marks, [[868,'clear',1,11,2025],[970,'ready',2],[2010,'clear',2,34,9300],[2112,'ready',3]])
assert.deepEqual(win.breaks, {basalt:28, steel:9, prism:8, chip:16})
assert.deepEqual([win.phase,win.steps,win.hull,win.points,win.cleared], ['won',3148,4,18000,61])
assert.deepEqual(win, run('aimed', steer), 'second replay differs')
console.log(JSON.stringify({rateHz:60, loss, win}, null, 2))
