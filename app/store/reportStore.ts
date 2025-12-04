import { create } from "zustand";
import { toast } from "sonner";
import type { MonthlyReport, OtherData } from "@/lib/types";
import type { FormSchemaType } from "@/components/layouts/usersOtherInformationForm";
import { client } from "@/lib/hono-client";

interface ReportStore {
    // ---- State ----
    userId: string;
    selectedDate: number | undefined;
    selectedMonth: number; // 1–12
    selectedYear: number;

    isYearView: boolean;

    remark?: string;
    description?: string;

    monthData: MonthlyReport[];
    otherData?: OtherData;

    // ---- Actions ----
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
    // ---- INITIAL STATE ----
    userId: "",

    selectedDate: new Date().getDate(),
    selectedMonth: new Date().getMonth() + 1, // store as 1–12
    selectedYear: new Date().getFullYear(),

    isYearView: false,

    remark: "",
    description: "",

    monthData: [],
    otherData: undefined,

    // ---- SETTERS ----
    setUserId: (id) => set({ userId: id }),

    setSelectedDate: (date, month, year) => {
        const { monthData } = get();

        const match = monthData.find((d) => d.date === date && d.month === month && d.year === year);

        set({
            selectedDate: date,
            selectedMonth: month,
            selectedYear: year,
            remark: match?.remark ?? "",
            description: match?.description ?? "",
        });
    },

    setSelectedMonth: (month) => set({ selectedMonth: month }),

    setIsYearView: (value) =>
        set((prev) => ({
            isYearView: typeof value === "function" ? value(prev.isYearView) : value,
        })),

    // ---- FETCH MONTH REPORT ----
    fetchMonthData: async (date: number, month: number, year: number) => {
        const { userId, selectedDate } = get();
        if (!userId) return;

        try {
            const res = await client.api.monthlyReport[":userId"][":month"][":year"].$get({
                param: {
                    userId,
                    month: month.toString(),
                    year: year.toString(),
                },
            });

            if (!res.ok) throw new Error("Failed to fetch monthly report");

            const data = await res.json();
            const monthData: MonthlyReport[] = data.monthlyReport;

            let updatedDescription = "";
            let updatedRemark = "";

            // If the fetched data corresponds to the currently selected date, update the inputs
            if (selectedDate && month === get().selectedMonth && year === get().selectedYear) {
                const match = monthData.find((d) => d.date === date && d.month === month && d.year === year);
                updatedDescription = match?.description ?? "";
                updatedRemark = match?.remark ?? "";
            }

            set({
                monthData,
                // Only update these if we are looking at the same context to prevent overwriting user input
                // while they might be typing and a background fetch happens (edge case)
                ...(month === get().selectedMonth && year === get().selectedYear
                    ? { description: updatedDescription, remark: updatedRemark }
                    : {}),
            });
        } catch (error) {
            console.error(error);
            // Optional: toast.error("Could not load monthly report");
        }
    },

    // ---- FETCH OTHER USER INFO ----
    fetchOtherData: async () => {
        const { userId } = get();
        if (!userId) return;

        try {
            const res = await client.api.usersOtherInfo[":userId"].$get({
                param: { userId },
            });

            if (!res.ok) {
                toast.error("Failed to get information.");
                return;
            }

            const data = await res.json();

            // If data exists, set it
            if (data.data) {
                set({ otherData: data.data });
                return;
            }

            // If no data exists, initialize it via POST
            if (!data.data) {
                const createRes = await client.api.usersOtherInfo.$post({
                    json: {
                        user_id: userId,
                    },
                });

                if (createRes.ok) {
                    const createData = await createRes.json();
                    if (createData.success && createData.data) {
                        set({ otherData: createData.data as OtherData }); // Cast if necessary depending on strictness
                    }
                }
            }
        } catch (error) {
            console.error(error);
        }
    },

    // ---- REFRESH EVERYTHING ----
    handleDataUpdated: async () => {
        const { fetchMonthData, fetchOtherData, selectedDate, selectedMonth, selectedYear } = get();

        // FIX: Do NOT use `new Date()` here.
        // Use the currently selected state. If the user is editing January,
        // we want to refresh January, not jump to Today.

        const dateToFetch = selectedDate ?? 1; // Fallback to 1st if undefined

        await fetchMonthData(dateToFetch, selectedMonth, selectedYear);
        await fetchOtherData();
    },

    // ---- SUBMIT OTHER USER INFO ----
    submitOtherData: async (values: FormSchemaType) => {
        const { userId, handleDataUpdated } = get();
        try {
            const res = await client.api.usersOtherInfo.$post({
                json: {
                    user_id: userId,
                    heading: values.heading,
                    project_name: values.projectName,
                    user_name: values.employeeName,
                    designation: values.designation,
                    place: values.place,
                    totalCLTaken: values.totalCL,
                    totalLeaveTaken: values.totalLeaves,
                    netWorkingDays: values.netWorkingDays,
                    employeeSignatureLabel: values.employeeSignatureLabel,
                    officerSignatureLabel: values.officerSignatureLabel,
                },
            });

            if (!res.ok) throw new Error("API Error");

            await handleDataUpdated();
            toast.success("User information updated!");
        } catch (error) {
            console.error(error);
            toast.error("Error saving information");
        }
    },
}));
