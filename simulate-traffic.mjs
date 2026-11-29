import flagsmith from '@flagsmith/flagsmith';

const ENV_KEY = process.env.VITE_FLAGSMITH_ENV_KEY;
if (!ENV_KEY) {
  console.error('Missing VITE_FLAGSMITH_ENV_KEY. Run with: node --env-file=.env simulate-traffic.mjs');
  process.exit(1);
}

const TOTAL_USERS = 160;
const CONVERSION_RATES = {
  all_in_one_studio: 0.22, // ~22% Add to Cart
  guided_wizard: 0.36,     // ~36% Add to Cart
};

const DIALS = ['obsidian', 'ivory', 'navy', 'green'];
const STRAPS = ['tan_leather', 'black_leather', 'steel_mesh'];
const CASES = ['brushed_steel', 'matte_pvd', 'rose_gold'];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const stats = {
  all_in_one_studio: { exposures: 0, conversions: 0 },
  guided_wizard: { exposures: 0, conversions: 0 },
};

console.log(`Simulating ${TOTAL_USERS} visitors...`);

await flagsmith.init({
  environmentID: ENV_KEY,
  identity: `sim_user_0_${Date.now()}`,
  enableEvents: true,
  fetch: globalThis.fetch,
});

for (let i = 1; i <= TOTAL_USERS; i++) {
  const identity = `sim_${Date.now()}_${i}`;
  await flagsmith.identify(identity);

  const expFlag = flagsmith.getExperimentFlag('customizer_flow');
  const flow = expFlag?.value || 'all_in_one_studio';

  if (stats[flow]) stats[flow].exposures++;

  const rate = CONVERSION_RATES[flow] ?? 0.25;
  if (Math.random() < rate) {
    flagsmith.trackEvent('add_to_cart_clicked', {
      metadata: {
        flow,
        dial: pick(DIALS),
        strap: pick(STRAPS),
        caseFinish: pick(CASES),
        simulated: true,
      },
    });
    if (stats[flow]) stats[flow].conversions++;
  }

  // Flush in batches so no events are dropped
  if (i % 25 === 0) {
    await flagsmith.flushEvents();
    console.log(`Processed ${i}/${TOTAL_USERS} visitors...`);
  }
}

await flagsmith.flushEvents();
console.log('\nDone! Summary:', stats);
console.log('Wait ~1 minute, then click Refresh on your Flagsmith Experiment Results page.');
process.exit(0);