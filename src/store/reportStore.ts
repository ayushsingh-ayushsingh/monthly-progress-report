import { create } from "zustand";
import { toast } from "sonner";
import type { MonthlyReport, OtherData } from "@/lib/types";
import type { FormSchemaType } from "@/components/layouts/usersOtherInformationForm";

// --------------------
// LocalStorage helpers
// --------------------
const monthKey = (userId: string, year: number, month: number) =>
  `mpr:monthData:${userId}:${year}:${month}`;

const otherKey = (userId: string) => `mpr:otherData:${userId}`;

const monthsIndexKey = (userId: string) => `mpr:monthsIndex:${userId}`;

function getMonthData(
  userId: string,
  year: number,
  month: number,
): MonthlyReport[] {
  try {
    const raw = localStorage.getItem(monthKey(userId, year, month));
    const data: MonthlyReport[] = raw ? JSON.parse(raw) : [];
    // Ensure sorted in increasing order by date
    data.sort((a, b) => a.date - b.date || a.month - b.month || a.year - b.year);
    return data;
  } catch {
    return [];
  }
}

function setMonthData(
  userId: string,
  year: number,
  month: number,
  data: MonthlyReport[],
) {
  // Store sorted data
  const sorted = [...data].sort((a, b) => a.date - b.date || a.month - b.month || a.year - b.year);
  localStorage.setItem(monthKey(userId, year, month), JSON.stringify(sorted));

  // Update months index
  try {
    const idxKey = monthsIndexKey(userId);
    const raw = localStorage.getItem(idxKey);
    const arr: { year: number; month: number }[] = raw ? JSON.parse(raw) : [];

    const exists = arr.find((x) => x.year === year && x.month === month);
    if (!exists) {
      arr.push({ year, month });
      // Keep index sorted newest -> oldest optional, but store increasing chronological order
      arr.sort((a, b) => a.year - b.year || a.month - b.month);
      localStorage.setItem(idxKey, JSON.stringify(arr));
    }
  } catch (e) {
    console.error("Failed to update months index", e);
  }
}

function getMonthsIndex(userId: string) {
  try {
    const raw = localStorage.getItem(monthsIndexKey(userId));
    return raw ? JSON.parse(raw) as { year: number; month: number }[] : [];
  } catch {
    return [];
  }
}

function setMonthsIndex(userId: string, arr: { year: number; month: number }[]) {
  try {
    localStorage.setItem(monthsIndexKey(userId), JSON.stringify(arr));
  } catch (e) {
    console.error(e);
  }
}

function pruneOldMonths(userId: string, monthsToKeep = 12) {
  try {
    const idx = getMonthsIndex(userId);
    if (!idx || idx.length === 0) return;

    // Compute cutoff: keep only last `monthsToKeep` months including current month
    const now = new Date();
    const cutoff = new Date(now.getFullYear(), now.getMonth() - (monthsToKeep - 1), 1);

    const filtered = idx.filter(({ year, month }) => {
      // month is 1-12
      const d = new Date(year, month - 1, 1);
      return d >= cutoff;
    });

    // Determine removed months and delete their keys
    const removed = idx.filter((m) => !filtered.find((f) => f.year === m.year && f.month === m.month));
    for (const r of removed) {
      try {
        localStorage.removeItem(monthKey(userId, r.year, r.month));
      } catch (e) {
        console.error(e);
      }
    }

    // Update index
    setMonthsIndex(userId, filtered);
  } catch (e) {
    console.error("pruneOldMonths failed", e);
  }
}

function getOtherData(userId: string): OtherData | undefined {
  try {
    const raw = localStorage.getItem(otherKey(userId));
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

function setOtherData(userId: string, data: OtherData) {
  localStorage.setItem(otherKey(userId), JSON.stringify(data));
}

// --------------------
// Zustand Store
// --------------------
interface ReportStore {
  userId: string;

  selectedDate?: number;
  selectedMonth: number;
  selectedYear: number;

  isYearView: boolean;

  remark?: string;
  description?: string;

  monthData: MonthlyReport[];
  otherData?: OtherData;
  saveDayEntry: (entry: MonthlyReport) => Promise<void>;

  setUserId: (id: string) => void;
  setSelectedDate: (date: number, month: number, year: number) => void;
  setSelectedMonth: (month: number) => void;
  setIsYearView: React.Dispatch<React.SetStateAction<boolean>>;

  fetchMonthData: (date: number, month: number, year: number) => Promise<void>;
  fetchOtherData: () => Promise<void>;
  handleDataUpdated: () => Promise<void>;
  submitOtherData: (values: FormSchemaType) => Promise<void>;
}

export const useReportStore = create<ReportStore>((set, get) => ({
  // ---- Initial State ----
  userId: "",

  selectedDate: new Date().getDate(),
  selectedMonth: new Date().getMonth() + 1,
  selectedYear: new Date().getFullYear(),

  isYearView: false,

  remark: "",
  description: "",

  monthData: [],
  otherData: undefined,

  // ---- Setters ----
  setUserId: (id) => set({ userId: id }),

  setSelectedDate: (date, month, year) => {
    const { monthData } = get();
    const match = monthData.find(
      (d) => d.date === date && d.month === month && d.year === year,
    );

    set({
      selectedDate: date,
      selectedMonth: month,
      selectedYear: year,
      description: match?.description ?? "",
      remark: match?.remark ?? "",
    });
  },

  setSelectedMonth: (month) => set({ selectedMonth: month }),

  setIsYearView: (value) =>
    set((prev) => ({
      isYearView: typeof value === "function" ? value(prev.isYearView) : value,
    })),

  // ---- Fetch Month Data ----
  fetchMonthData: async (date, month, year) => {
    const { userId, selectedDate, selectedMonth, selectedYear } = get();
    if (!userId) return;

    const monthData = getMonthData(userId, year, month);

    let updatedDescription = "";
    let updatedRemark = "";

    if (selectedDate && month === selectedMonth && year === selectedYear) {
      const match = monthData.find(
        (d) => d.date === date && d.month === month && d.year === year,
      );
      updatedDescription = match?.description ?? "";
      updatedRemark = match?.remark ?? "";
    }

    set({
      monthData,
      ...(month === selectedMonth && year === selectedYear
        ? {
            description: updatedDescription,
            remark: updatedRemark,
          }
        : {}),
    });
  },

  // ---- Save single day entry (persist + update state) ----
  saveDayEntry: async (entry) => {
    const { userId } = get();
    if (!userId) return;

    const { year, month, date } = entry;
    const monthData = getMonthData(userId, year, month);

    const index = monthData.findIndex(
      (d) => d.date === date && d.month === month && d.year === year,
    );

    if (index >= 0) {
      monthData[index] = entry;
    } else {
      monthData.push(entry);
    }

    // Persist via centralized setter (which updates months index and sorting)
    setMonthData(userId, year, month, monthData);

    // Refresh in-memory state for the current month
    const fresh = getMonthData(userId, year, month);
    set({ monthData: fresh });

    // Prune months older than 12 months
    try {
      pruneOldMonths(userId, 12);
    } catch (e) {
      console.error("Failed to prune months", e);
    }
  },

  // ---- Fetch Other Data ----
  fetchOtherData: async () => {
    const { userId } = get();
    if (!userId) return;

    const data = getOtherData(userId);

    if (data) {
      set({ otherData: data });
      return;
    }

    // Initialize empty structure
    const empty: OtherData = {
      heading: "MONTHLY REPORT",
      project_name: "",
      user_name: "",
      designation: "",
      place: "",
      totalCLTaken: 0,
      totalLeaveTaken: 0,
      netWorkingDays: 0,
      employeeSignatureLabel: "Signature of Employee",
      officerSignatureLabel: "Signature of Officer",
    };

    setOtherData(userId, empty);
    set({ otherData: empty });
  },

  // ---- Refresh Everything ----
  handleDataUpdated: async () => {
    const {
      selectedDate,
      selectedMonth,
      selectedYear,
      fetchMonthData,
      fetchOtherData,
    } = get();

    await fetchMonthData(selectedDate ?? 1, selectedMonth, selectedYear);
    await fetchOtherData();
  },

  // ---- Submit Other Info ----
  submitOtherData: async (values) => {
    const { userId, handleDataUpdated } = get();
    if (!userId) return;

    const payload: OtherData = {
      heading: values.heading ?? "MONTHLY REPORT",
      project_name: values.projectName,
      user_name: values.employeeName,
      designation: values.designation,
      place: values.place,
      totalCLTaken: Number(values.totalCL ?? 0),
      totalLeaveTaken: Number(values.totalLeaves ?? 0),
      netWorkingDays: Number(values.netWorkingDays ?? 0),
      employeeSignatureLabel: values.employeeSignatureLabel,
      officerSignatureLabel: values.officerSignatureLabel,
    };

    setOtherData(userId, payload);
    await handleDataUpdated();
    toast.success("User information saved locally!");
  },
}));
