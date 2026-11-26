// Finance logic ported from the Figma Make prototype (its src/finance.ts).
// Pure functions + sample data. Later, buckets/activities come from the API.

export const initialBuckets = [
  { id: "emergency", name: "Emergency Fund", type: "savings", balance: 2500, target: 5000, startingBalance: 0, targetDate: "2026-06-30", recurring: 250, transactions: [] },
  { id: "home", name: "Home Down Payment", type: "savings", balance: 4000, target: 10000, startingBalance: 0, targetDate: "2027-12-31", transactions: [] },
  { id: "vacation", name: "Vacation", type: "savings", balance: 750, target: 2000, startingBalance: 0, targetDate: "2026-09-15", transactions: [] },
  { id: "car-loan", name: "Car Loan", type: "payoff", balance: 6800, target: 12000, startingBalance: 12000, targetDate: "2028-04-01", interestRate: 5.4, recurring: 325, transactions: [] },
];

export const initialActivities = [
  { id: "schedule-emergency", name: "Emergency Fund deposit", type: "deposit", amount: 250, date: "2026-06-30", recurrence: "monthly", bucketId: "emergency" },
  { id: "schedule-paycheck", name: "Paycheck", type: "income", amount: 2800, date: "2026-06-05", recurrence: "biweekly" },
  { id: "schedule-rent", name: "Rent", type: "expense", amount: 1450, date: "2026-06-01", recurrence: "monthly" },
];

export const roundMoney = (v) => Math.round((v + Number.EPSILON) * 100) / 100;

export const bucketProgress = (bucket) => {
  if (bucket.type === "savings") {
    return bucket.target > 0 ? Math.max(0, (bucket.balance / bucket.target) * 100) : 0;
  }
  const reference = bucket.startingBalance || bucket.target;
  return reference > 0 ? Math.max(0, ((reference - bucket.balance) / reference) * 100) : 0;
};

export const trackedTotals = (buckets) => {
  const funds = roundMoney(buckets.filter((b) => b.type === "savings").reduce((s, b) => s + b.balance, 0));
  const debts = roundMoney(buckets.filter((b) => b.type === "payoff").reduce((s, b) => s + b.balance, 0));
  return { funds, debts, balance: roundMoney(funds - debts), established: buckets.length > 0 };
};

export const addDuration = (start, value, unit) => {
  const end = new Date(start);
  if (unit === "days") end.setUTCDate(end.getUTCDate() + value);
  if (unit === "weeks") end.setUTCDate(end.getUTCDate() + value * 7);
  if (unit === "months") end.setUTCMonth(end.getUTCMonth() + value);
  if (unit === "years") end.setUTCFullYear(end.getUTCFullYear() + value);
  return end;
};

const iso = (d) => d.toISOString().slice(0, 10);
const utcDate = (v) => new Date(`${v}T00:00:00Z`);
const dayDifference = (a, b) => Math.floor((a.getTime() - b.getTime()) / 86400000);

export const recurrenceOccursOn = (item, dateValue) => {
  const date = utcDate(dateValue);
  const first = utcDate(item.date);
  if (date < first) return false;
  if (item.recurrence === "once") return iso(date) === item.date;
  const days = dayDifference(date, first);
  if (item.recurrence === "weekly") return days % 7 === 0;
  if (item.recurrence === "biweekly") return days % 14 === 0;
  if (item.recurrence === "monthly") {
    const expected = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), first.getUTCDate()));
    if (expected.getUTCMonth() !== date.getUTCMonth()) expected.setUTCDate(0);
    return iso(expected) === iso(date);
  }
  return date.getUTCMonth() === first.getUTCMonth() && date.getUTCDate() === first.getUTCDate();
};

// Only income/expense change Harvest Balance; deposits, withdrawals and
// transfers just move value between tracked buckets.
export const activityEffect = (type, amount) => {
  if (type === "income") return amount;
  if (type === "expense") return -amount;
  return 0;
};

export const calculateProjection = (draft) => {
  const start = utcDate(draft.startDate);
  const end = addDuration(start, draft.durationValue, draft.durationUnit);
  let balance = roundMoney(draft.startingFunds - draft.startingDebts);
  let inflows = 0;
  let outflows = 0;
  const allPoints = [{ date: iso(start), value: balance }];

  for (const cursor = new Date(start); cursor < end; ) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    for (const t of draft.transactions) {
      if (!t.enabled || !recurrenceOccursOn(t, iso(cursor))) continue;
      const effect = activityEffect(t.type, t.amount);
      balance = roundMoney(balance + effect);
      if (effect > 0) inflows = roundMoney(inflows + effect);
      if (effect < 0) outflows = roundMoney(outflows + Math.abs(effect));
    }
    allPoints.push({ date: iso(cursor), value: balance });
  }

  const stride = Math.max(1, Math.ceil(allPoints.length / 48));
  const points = allPoints.filter((_, i) => i % stride === 0 || i === allPoints.length - 1);
  return { points, endDate: iso(end), endingBalance: balance, inflows, outflows };
};

export const importHarvestProjection = (buckets, activities) => {
  const totals = trackedTotals(buckets);
  const today = new Date();
  return {
    name: "My Harvest outlook",
    source: "harvest",
    startDate: iso(new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1))),
    startingFunds: totals.funds,
    startingDebts: totals.debts,
    durationValue: 1,
    durationUnit: "years",
    transactions: activities.map((a) => ({ ...a, id: `projection-${a.id}`, enabled: true })),
  };
};

export const freshProjection = () => ({
  name: "New projection",
  source: "fresh",
  startDate: iso(new Date()),
  startingFunds: 0,
  startingDebts: 0,
  durationValue: 6,
  durationUnit: "months",
  transactions: [],
});

export const uid = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

// Records a deposit/withdrawal/principal payment etc. Throws Error with a
// user-readable message if the amount isn't allowed. Returns the new buckets list.
export const applyBucketActivity = ({ buckets, bucketId, kind, amount, note, date, transactionId, fundingBucketId }) => {
  if (!Number.isFinite(amount) || amount <= 0) throw new Error("Amount must be positive.");
  const target = buckets.find((b) => b.id === bucketId);
  if (!target) throw new Error("Bucket not found.");
  if ((kind === "withdrawal" || kind === "principal-payment") && amount > target.balance) {
    throw new Error("Amount exceeds the recorded balance.");
  }
  const funding = fundingBucketId ? buckets.find((b) => b.id === fundingBucketId) : undefined;
  if (funding && (funding.type !== "savings" || amount > funding.balance)) {
    throw new Error("Tracked funding is insufficient.");
  }

  return buckets.map((bucket) => {
    if (bucket.id === fundingBucketId && kind === "principal-payment") {
      return {
        ...bucket,
        balance: roundMoney(bucket.balance - amount),
        transactions: [
          { id: `${transactionId}-funding`, date, kind: "withdrawal", amount, note: `Principal payment to ${target.name}` },
          ...(bucket.transactions || []),
        ],
      };
    }
    if (bucket.id !== bucketId) return bucket;
    const delta = kind === "deposit" || kind === "debt-increase" ? amount : kind === "interest-fee" ? 0 : -amount;
    return {
      ...bucket,
      balance: roundMoney(Math.max(0, bucket.balance + delta)),
      transactions: [{ id: transactionId, date, kind, amount, note }, ...(bucket.transactions || [])],
    };
  });
};
