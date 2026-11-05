const assert = require('assert');
const {validateClaudeReport} = require('../packs/claude/hooks/orchestra-review-report');
const {reviewReport} = require('./review-report-fixtures');
const entries = {
  finding: '[MAJOR] app.js:1 - required output is missing for callers',
  claim: 'required output exists -> REFUTED (read app.js:1)',
  check: 'Repository search for live docs stating the skip count -> FAIL as a completeness check (stale docs; reported as MINOR)',
};
function report(kind, verdict = 'APPROVE') {
  return reviewReport(verdict, [
    ['FINDINGS', '- ' + (kind === 'finding' ? entries.finding : '[MINOR] docs/status.md:1 - old skip count remains in active documentation')],
    ['CLAIMS CHECKED', '- ' + (kind === 'claim' ? entries.claim : 'changed code is scoped -> CONFIRMED (read diff)')],
    ['VERIFICATION', '- ' + (kind === 'check' ? entries.check : 'repository search -> PASS (found stale docs; see MINOR finding)')],
    ['NITS', '- Exploratory XML count assertion failed because its node model differs from the baseline and canonical counter; the required canonical count passed. This probe is not pass evidence.'],
  ]);
}
for (const kind of Object.keys(entries)) {
  const result = validateClaudeReport(report(kind));
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.offendingEntry, entries[kind], kind + ' conflict must identify the exact entry');
  assert.deepStrictEqual(validateClaudeReport(report(kind, 'REVISE')), {ok:true, verdict:'REVISE'});
}
assert.deepStrictEqual(validateClaudeReport(report('corrected')), {ok:true, verdict:'APPROVE'});
assert.deepStrictEqual(validateClaudeReport(report('corrected').replace('repository search -> PASS (found stale docs; see MINOR finding)', 'negative fixture rejection -> PASS (broken input was rejected with exit 1 as required)')), {ok:true, verdict:'APPROVE'});
assert.strictEqual(validateClaudeReport(report('finding').replace('[MAJOR]', '[CRITICAL]')).ok, false);
console.log('review calibration: conflict diagnostics and approval boundaries passed');
