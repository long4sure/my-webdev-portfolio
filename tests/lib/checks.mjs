/** Collects the results of one suite. */
export function createChecks() {
  const failures = [];
  let total = 0;

  /**
   * `expected` is a value to compare with, or a function that says if `actual` is right.
   * A failed check is noted and the suite goes on.
   */
  function check(name, actual, expected = true) {
    total++;
    const right =
      typeof expected === "function" ? expected(actual) : JSON.stringify(actual) === JSON.stringify(expected);
    if (right) return;
    const wanted = typeof expected === "function" ? "" : `, expected ${JSON.stringify(expected)}`;
    failures.push(`${name}: got ${JSON.stringify(actual)}${wanted}`);
  }

  return { check, failures, count: () => total };
}
