// Test-only bridge from the design worksheet to the isolated playable example.
// Run from any directory. This check never reads a browser save.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const demo = await import('../play/engine.js')
const E = demo.default ?? globalThis.Enterprise
const fixture = JSON.parse(readFileSync(new URL('./cinderpeak-fixture.json', import.meta.url), 'utf8'))
const { t0, offer, expectedAtSigning: signed, separateTimingCase: timing, separateOrganicCase: organic } = fixture
const base = E.fixture(0)
const entry = E.view(base)
assert.equal(base.cash, t0.revenue)
assert.equal(entry.capacity, t0.baseServiceSlots)
assert.equal(entry.earned, t0.earnedContracts)
assert.equal(entry.rate, t0.ratePerServedContract * t0.earnedContracts)
assert(base.won.includes(t0.signatureOrderWon))
const holders = { Lowchimney: offer.firm, Sootglen: 'sootglen_instruments' }
assert.deepEqual(E.orders.map(o => [o.id, o.count, base.won.includes(o.id) ? 'player' : holders[o.holder]]), t0.orders)
assert.equal(t0.orders.reduce((sum, [, n]) => sum + n, 0), 100)

for (const mode of ['absorb', 'subsidiary']) {
  const q = E.quote(base, mode)
  const expected = signed[mode]
  assert(q.ok)
  assert.deepEqual(q.orders, offer.transfer)
  assert.equal(q.price, offer.assetCost + offer.costPerContract * q.count)
  assert.equal(q.price, offer.price)
  assert.equal(q.payback, expected.simplePaybackMinutes)
  const result = E.act(base, q, 0)
  assert(result.ok)
  const state = result.state
  const v = E.view(state)
  assert.equal(state.cash, signed.both.revenueAfterDebit)
  assert.equal(state.receipts.length, signed.both.deeds)
  assert.equal(state.clues.filter(id => id === 'pressure_log').length, signed.both.evidenceGrants)
  assert.equal(v.owned, signed.both.ownedContracts)
  assert.equal(v.earned, signed.both.earnedContracts)
  assert.equal(v.capacity, t0.baseServiceSlots + expected.extraSlots)
  assert.equal(v.lab, expected.labCertification)
  for (const key of ['served', 'queued', 'rate']) assert.equal(v[key], expected[key])

  // A separate run with the same route earns farm income before and after purchase.
  const minutes = timing.minutesBeforeSigning + timing.minutesAfterSigning
  const purchase = E.act(base, q, timing.minutesBeforeSigning * 60_000)
  assert(purchase.ok)
  const end = E.tick(purchase.state, minutes * 60_000)
  const contractOnly = end.cash - minutes * entry.farmRate
  assert.equal(contractOnly, timing.finalRevenue[mode])
  console.log(mode, {totalRevenueBalance: end.cash, excludingFarm: contractOnly})
}

let competing = base
for (const [index, id] of organic.winOrderIds.entries()) {
  const step = E.act(competing, id, 0)
  assert(step.ok)
  competing = step.state
  assert.equal(E.view(competing).owned, organic.ownedAfterEach[index])
  assert.equal(E.quote(competing, 'absorb').price, organic.revisedAssetAndContractsPrice[index])
  assert.equal(competing.receipts.length, organic.deeds)
}
console.log('Cinderpeak comparison passed for absorption, subsidiary and organic growth.')
