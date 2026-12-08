/** Run with: npx tsx scripts/test-sitemap-checkout-pause.ts
 *
 * sitemap.ts used to list /parents/shop and /parents/shop/terms
 * unconditionally for every locale - but the shop page itself calls
 * notFound() while checkoutPaused() holds (the owner's current
 * free-only period), so the public sitemap.xml was telling search
 * engines to crawl and index a URL that actually 404s. This confirms
 * the fix: those two paths disappear from the sitemap while paused,
 * and reappear once checkoutPaused() is explicitly lifted.
 */
const originalEnv = process.env.MONEYQUEST_CHECKOUT_PAUSED;
let failures = 0;
function check(label: string, condition: boolean) {
  console.log(`${condition ? "✅" : "❌"} ${label}`);
  if (!condition) failures++;
}

async function run() {
  // Default (unset) must mean paused - checkout-pause.ts's own contract.
  delete process.env.MONEYQUEST_CHECKOUT_PAUSED;
  {
    const { default: sitemap } = await import("../src/app/sitemap");
    const entries = sitemap();
    check("Default (unset) env: no /parents/shop entries in the sitemap", !entries.some((e) => e.url.includes("/parents/shop")));
  }

  process.env.MONEYQUEST_CHECKOUT_PAUSED = "true";
  {
    const { default: sitemap } = await import("../src/app/sitemap");
    const entries = sitemap();
    check('Explicitly "true": no /parents/shop entries in the sitemap', !entries.some((e) => e.url.includes("/parents/shop")));
    check("Other static pages are still present while paused (nothing else was dropped)", entries.some((e) => e.url.endsWith("/learn")));
  }

  process.env.MONEYQUEST_CHECKOUT_PAUSED = "false";
  {
    const { default: sitemap } = await import("../src/app/sitemap");
    const entries = sitemap();
    check('Explicitly "false" (purchases resumed): /parents/shop IS listed again', entries.some((e) => e.url.endsWith("/parents/shop")));
    check('Explicitly "false": /parents/shop/terms IS listed again', entries.some((e) => e.url.endsWith("/parents/shop/terms")));
  }

  if (originalEnv === undefined) delete process.env.MONEYQUEST_CHECKOUT_PAUSED;
  else process.env.MONEYQUEST_CHECKOUT_PAUSED = originalEnv;

  console.log(failures === 0 ? "\n✅ All sitemap checkout-pause checks passed." : `\n❌ ${failures} check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}

void run();
