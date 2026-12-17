// Price test results: node scripts/ab-stats.mjs   (needs wrangler login; run from repo root)
import { execSync } from 'node:child_process';
const kv = (args) => execSync(`npx wrangler kv ${args} --binding PASSES --remote`, { cwd: 'worker', stdio: ['ignore', 'pipe', 'ignore'] }).toString();
const keys = (prefix) => JSON.parse(kv(`key list --prefix ${prefix}`)).map((k) => k.name.slice(prefix.length));
const paid = new Set(keys('pass:'));
const arms = {};
for (const e of keys('ab:')) {
  const arm = kv(`key get "ab:${e}"`).trim();
  const a = (arms[arm] ??= { shown: 0, paid: 0 });
  a.shown++; if (paid.has(e)) a.paid++;
}
console.log('arm  shown  paid  conv%   revenue/visitor');
for (const [arm, a] of Object.entries(arms)) console.log(`₹${arm}`.padEnd(5), String(a.shown).padStart(5), String(a.paid).padStart(5), (100 * a.paid / a.shown).toFixed(1).padStart(6), ('₹' + (arm * a.paid / a.shown).toFixed(2)).padStart(12));
console.log('Note: a payer may have paid ₹50 after their timer; check Razorpay amounts for exact revenue.');
