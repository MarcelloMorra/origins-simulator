/*
 * Origins TCG — CALIBRATION layer. The heuristic agent systematically over-rates tempo (Pigs) and under-rates
 * control (Van Helsing) — PROVEN unfixable by 3 measured heuristic experiments (boardValue weights, FK off-prio
 * bonus, hold-plans all made the fit worse). So instead of fixing the agent, we CORRECT its known per-archetype
 * bias against ground truth: the real tournament win-rate per legendary (Christmas Clash). delta = real - sim;
 * a deck's calibrated win-rate = its sim win-rate + its legendary's delta. Like taring a biased sensor.
 *
 * Caveats: corrects the archetype AVERAGE, not per-deck nuance; only legendaries measured in both get a delta
 * (others pass through uncorrected); must be RE-CALIBRATED each tournament (edit data/calibration.json). Usage:
 *   node calibrate.js            → print the correction table
 *   node calibrate.js <legendary> <simWinRate%>   → calibrate one value
 */
const C = require('./data/calibration.json');
const DELTA = {};
for (const L of Object.keys(C.sim)) if (C.real[L] != null) DELTA[L] = C.real[L] - C.sim[L]; // percentage points

// wr01 = a 0..1 win-rate; returns the calibrated 0..1 win-rate (clamped). Unknown legendary → unchanged.
function calibrate(legendName, wr01) { const d = DELTA[legendName]; if (d == null) return wr01; return Math.max(0, Math.min(1, wr01 + d / 100)); }
function hasDelta(legendName) { return DELTA[legendName] != null; }

module.exports = { DELTA, calibrate, hasDelta, source: C.source };

if (require.main === module) {
  const [, , leg, wr] = process.argv;
  if (leg && wr != null) {
    const cal = calibrate(leg, Number(wr) / 100);
    console.log(`${leg}: sim ${Number(wr).toFixed(1)}% → calibrated ${(100 * cal).toFixed(1)}%  (delta ${DELTA[leg] != null ? (DELTA[leg] >= 0 ? '+' : '') + DELTA[leg].toFixed(1) : 'none → raw'})`);
  } else {
    console.log('Calibration (real − sim, percentage points) — ' + C.source + '\n');
    Object.entries(DELTA).sort((a, b) => b[1] - a[1]).forEach(([L, d]) => console.log(`  ${d >= 0 ? '+' : ''}${d.toFixed(1).padStart(5)}  ${L}`));
    console.log('\nLegendaries without a sim measurement → no correction (raw sim passes through).');
  }
}
