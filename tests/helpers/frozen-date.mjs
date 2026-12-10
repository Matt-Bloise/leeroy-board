import test from "node:test";
// A test that pins fixture dates must pin the clock too, or it passes only while the machine date sits inside the fixture window.
//   freezeDate(iso)  -> restore(); Date.now() and new Date() with no argument return that instant until restore() is called. Date.parse, Date.UTC and
//                       new Date(x) are untouched. Timers are real, so a frozen clock never stops awaits; it only stops "now" from moving.
// Use it around a block (try/finally) or per file with test.after(restore); each test file is its own process, so a file-level freeze cannot leak.
export function freezeDate(iso) {
  const fixed = Date.parse(iso);
  if (Number.isNaN(fixed)) throw new Error(`freezeDate: ${iso} is not a date`);
  const Real = globalThis.Date;
  class Frozen extends Real {
    constructor(...a) { if (a.length === 0) super(fixed); else super(...a); }
    static now() { return fixed; }
  }
  globalThis.Date = Frozen;
  return () => { if (globalThis.Date === Frozen) globalThis.Date = Real; };
}

// monthTest(name, fn) is test(name, fn) on one frozen instant: for a test that records a calendar month or day and compares it with the code under test, which reads the clock again.
export const monthTest = (name, fn) => test(name, async (t) => { const restore = freezeDate(new Date().toISOString()); try { return await fn(t); } finally { restore(); } });
