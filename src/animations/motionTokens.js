function readToken(name) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (!value) throw new Error(`Missing motion token: ${name}`);
  return value;
}

export function motionDurationMs(name) {
  const match = readToken(name).match(/^(\d*\.?\d+)(ms|s)$/);
  if (!match) throw new Error(`Motion token ${name} must be a CSS time.`);
  const value = Number(match[1]);
  return match[2] === "s" ? value * 1000 : value;
}

export function motionEase() {
  const match = readToken("--ease").match(
    /^cubic-bezier\(\s*([\d.-]+)\s*,\s*([\d.-]+)\s*,\s*([\d.-]+)\s*,\s*([\d.-]+)\s*\)$/
  );
  if (!match) throw new Error("The --ease token must be a cubic-bezier function.");

  const [x1, y1, x2, y2] = match.slice(1).map(Number);
  const curve = (t, first, second) => (
    3 * (1 - t) ** 2 * t * first
    + 3 * (1 - t) * t ** 2 * second
    + t ** 3
  );

  return (progress) => {
    let low = 0;
    let high = 1;
    for (let iteration = 0; iteration < 16; iteration += 1) {
      const midpoint = (low + high) / 2;
      if (curve(midpoint, x1, x2) < progress) low = midpoint;
      else high = midpoint;
    }
    return curve((low + high) / 2, y1, y2);
  };
}
