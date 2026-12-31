/** Decimal places of a number as written: 2 for `0.25`, 7 for `1e-7`. */
const decimals = (n: number) => {
  const [digits, exponent = "0"] = String(n).split("e");
  return Math.max(
    0,
    (digits.split(".")[1] ?? "").length - parseInt(exponent, 10),
  );
};

/**
 * `value` with as many decimal places as the most precise of `like`, so
 * `0.1 + 0.2` can come back as `0.3`.
 */
export const roundLike = (value: number, ...like: number[]) =>
  // 100 places are the most `toFixed` takes.
  Number(value.toFixed(Math.min(100, Math.max(...like.map(decimals)))));
