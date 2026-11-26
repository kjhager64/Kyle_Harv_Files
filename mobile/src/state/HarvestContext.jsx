// Shared app state (buckets, scheduled activities, projections) + actions.
// Saved on the device with AsyncStorage, like the prototype's localStorage.
// Later this is where the Flask API calls (src/services/*) plug in.
import { createContext, useContext, useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  applyBucketActivity, calculateProjection, freshProjection, importHarvestProjection,
  initialActivities, initialBuckets, uid,
} from "../utils/finance";

const KEYS = { buckets: "harvest-buckets-v2", activities: "harvest-activities-v2", saved: "harvest-projections-v2" };
const today = () => new Date().toISOString().slice(0, 10);

const Ctx = createContext(null);
export const useHarvest = () => useContext(Ctx);

export function HarvestProvider({ children }) {
  const [buckets, setBuckets] = useState(initialBuckets);
  const [activities, setActivities] = useState(initialActivities);
  const [saved, setSaved] = useState([]);
  const [draft, setDraft] = useState(null);
  const [hidden, setHidden] = useState(false);
  const loaded = useRef(false);

  // load once
  useEffect(() => {
    (async () => {
      try {
        const [b, a, s] = await Promise.all(Object.values(KEYS).map((k) => AsyncStorage.getItem(k)));
        if (b) setBuckets(JSON.parse(b));
        if (a) setActivities(JSON.parse(a));
        if (s) setSaved(JSON.parse(s));
      } catch (e) {
        // storage unavailable: just keep the sample data
      }
      loaded.current = true;
    })();
  }, []);

  // save on change (after the first load finished)
  useEffect(() => { if (loaded.current) AsyncStorage.setItem(KEYS.buckets, JSON.stringify(buckets)).catch(() => {}); }, [buckets]);
  useEffect(() => { if (loaded.current) AsyncStorage.setItem(KEYS.activities, JSON.stringify(activities)).catch(() => {}); }, [activities]);
  useEffect(() => { if (loaded.current) AsyncStorage.setItem(KEYS.saved, JSON.stringify(saved)).catch(() => {}); }, [saved]);

  const createBucket = (form) => {
    const reference = Number(form.target);
    setBuckets((cur) => [
      ...cur,
      {
        id: uid("bucket"),
        name: form.name.trim(),
        type: form.type,
        balance: Number(form.balance),
        target: reference,
        startingBalance: form.type === "payoff" ? reference : 0,
        targetDate: form.date || undefined,
        interestRate: form.rate ? Number(form.rate) : undefined,
        recurring: form.recurring ? Number(form.recurring) : undefined,
        transactions: [],
      },
    ]);
  };

  // Returns an error message string, or null on success.
  const recordBucketTransaction = (bucketId, kind, amount, note, fundingBucketId) => {
    try {
      const next = applyBucketActivity({ buckets, bucketId, kind, amount, note, date: today(), transactionId: uid("transaction"), fundingBucketId });
      setBuckets(next);
      return null;
    } catch (e) {
      return e.message;
    }
  };

  const removeBucket = (id) => {
    setBuckets((cur) => cur.filter((b) => b.id !== id));
    setActivities((cur) => cur.map((a) => (a.bucketId === id ? { ...a, bucketId: undefined } : a)));
  };

  const saveActivity = (form, existingId) => {
    const next = {
      id: existingId ?? uid("schedule"),
      name: form.name.trim(),
      type: form.type,
      amount: Number(form.amount),
      date: form.date,
      recurrence: form.recurrence,
      bucketId: form.bucketId || undefined,
      status: "scheduled",
    };
    setActivities((cur) => (existingId ? cur.map((a) => (a.id === existingId ? next : a)) : [...cur, next]));
  };
  const deleteActivity = (id) => setActivities((cur) => cur.filter((a) => a.id !== id));

  const beginProjection = (source) =>
    setDraft(source === "harvest" ? importHarvestProjection(buckets, activities) : freshProjection());
  const saveProjection = () => {
    if (!draft) return;
    setSaved((cur) => [{ id: uid("projection"), createdAt: new Date().toISOString(), draft, result: calculateProjection(draft) }, ...cur]);
  };
  const deleteSaved = (id) => setSaved((cur) => cur.filter((p) => p.id !== id));
  const loadSaved = (p) => setDraft({ ...p.draft, name: `${p.draft.name} (copy)` });

  return (
    <Ctx.Provider
      value={{
        buckets, activities, saved, draft, setDraft, hidden, setHidden,
        createBucket, recordBucketTransaction, removeBucket,
        saveActivity, deleteActivity,
        beginProjection, saveProjection, deleteSaved, loadSaved,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
