const DAY_MS = 86400000;
const BRT_OFFSET_MS = 3 * 3600 * 1000;

function toBrtDateStr(ms) {
  return new Date(ms - BRT_OFFSET_MS).toISOString().slice(0, 10);
}

function brtStartUtcIso(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 3, 0, 0, 0)).toISOString();
}

function brtEndUtcIso(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1, 2, 59, 59, 999)).toISOString();
}

export function resolveDateBounds(filters, nowMs = Date.now()) {
  const todayStr = toBrtDateStr(nowMs);
  let fromStr = todayStr;
  let toStr = todayStr;

  if (filters.range === '7d') {
    fromStr = toBrtDateStr(nowMs - 6 * DAY_MS);
  } else if (filters.range === '30d') {
    fromStr = toBrtDateStr(nowMs - 29 * DAY_MS);
  } else if (filters.range === '90d') {
    fromStr = toBrtDateStr(nowMs - 89 * DAY_MS);
  } else if (filters.range === 'custom' && filters.from && filters.to) {
    fromStr = filters.from <= filters.to ? filters.from : filters.to;
    toStr = filters.from <= filters.to ? filters.to : filters.from;
  }

  const startMs = Date.parse(brtStartUtcIso(fromStr));
  const endMs = Date.parse(brtEndUtcIso(toStr));
  const spanDays = Math.min(366, Math.max(1, Math.round((endMs - startMs + 1) / DAY_MS)));
  const clampedStartMs = endMs + 1 - spanDays * DAY_MS;

  const prevEndMs = clampedStartMs - 1;
  const prevStartMs = clampedStartMs - spanDays * DAY_MS;

  const dayKeys = [];
  for (let i = 0; i < spanDays; i++) {
    dayKeys.push(toBrtDateStr(clampedStartMs + i * DAY_MS + 12 * 3600 * 1000));
  }

  return {
    fromDate: toBrtDateStr(clampedStartMs + 12 * 3600 * 1000),
    toDate: toStr,
    startIso: new Date(clampedStartMs).toISOString(),
    endIso: new Date(endMs).toISOString(),
    prevStartIso: new Date(prevStartMs).toISOString(),
    prevEndIso: new Date(prevEndMs).toISOString(),
    dayKeys
  };
}
