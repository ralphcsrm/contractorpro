const test = require("node:test"),
  assert = require("node:assert/strict"),
  vm = require("node:vm"),
  fs = require("node:fs");
const { params } = require("./router"),
  { normalize } = require("./import");
test("Test subscription with a setup charge", () => {
  const body = params({ id: "abc", email: "sample@example.com" });
  assert.equal(body.mode, "subscription");
  assert.equal(body["subscription_data[trial_period_days]"], "3");
  assert.equal(body["line_items[0][price_data][unit_amount]"], 4900);
  assert.equal(body["line_items[0][price_data][recurring][interval]"], "month");
  assert.equal(body["line_items[1][price_data][unit_amount]"], 100);
  assert.ok(!body["line_items[1][price_data][recurring][interval]"]);
});
test("No direct IPs or credentials in imports", () => {
  for (const url of [
    "127.0.0.1",
    "https://example.com:9090",
    "https://[::1]",
    "http://name:password@example.com",
  ])
    assert.throws(() => normalize(url));
});
test("Each template links to 50 pages and escapes business data", () => {
  const { trades, designs, pages, fullSite } = vm.runInNewContext(
    fs.readFileSync(__dirname + "/sites.js", "utf8") +
      "\n;({trades,designs,pages,fullSite})",
  );
  for (const [trade, , services] of trades) {
    const d = {
      business: "Sam <br>",
      trade,
      services: services || "Repair",
      areas: "Phoenix, Mesa",
      phone: "602 555 0100",
      email: "sample@example.com",
    };
    assert.equal(pages(d).length, 50);
    for (let i = 0; i < designs.length; i++) {
      const h = fullSite(d, i, 0);
      assert.ok(h.includes("Sam &lt;br&gt;"));
      assert.equal(
        new Set([...h.matchAll(/data-page="(\d+)"/g)].map((m) => m[1])).size,
        50,
      );
    }
  }
});
