"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useReportStore } from "@/app/store/reportStore";
import MonthlyReportExport from "../layouts/monthlyReport";
import { Button } from "../ui/button";
import { toast } from "sonner";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Loader2 } from "lucide-react";

export function MyReport({ month }: { month?: string }) {
    const router = useRouter();

    // Store access
    const {
        userId,
        setUserId,
        selectedMonth,
        selectedYear,
        setSelectedMonth,
        monthData,
        otherData,
        fetchMonthData,
        fetchOtherData,
    } = useReportStore();

    // ---------------------------------------------------------
    // 1. Initialize User (Handle Page Refresh)
    // ---------------------------------------------------------
    useEffect(() => {
        if (!userId) {
            const storedUserId = localStorage.getItem("userId");
            if (storedUserId) {
                setUserId(storedUserId);
            } else {
                toast.error("User session not found. Redirecting...");
                router.push("/");
            }
        }
    }, [userId, setUserId, router]);

    // ---------------------------------------------------------
    // 2. Parse URL Month Param ("May" -> 5)
    // ---------------------------------------------------------
    useEffect(() => {
        if (!month) return;

        // Decode URI (e.g., "January%20" -> "January")
        const rawMonth = Array.isArray(month) ? month[0] : month;
        const monthString = decodeURIComponent(rawMonth);

        const parsedDate = new Date(`${monthString} 1, ${selectedYear}`);

        if (!isNaN(parsedDate.getTime())) {
            const monthNumber = parsedDate.getMonth() + 1; // 1-12
            if (selectedMonth !== monthNumber) {
                setSelectedMonth(monthNumber);
            }
        }
    }, [month, selectedYear, selectedMonth, setSelectedMonth]);

    // ---------------------------------------------------------
    // 3. Fetch Data
    // ---------------------------------------------------------
    useEffect(() => {
        if (!userId) return;
        fetchMonthData(1, selectedMonth, selectedYear);
        fetchOtherData();
    }, [userId, selectedMonth, selectedYear, fetchMonthData, fetchOtherData]);

    // ---------------------------------------------------------
    // 4. Print Handler & Helpers
    // ---------------------------------------------------------
    const handlePrint = () => {
        window.print();
    };

    // Robust Month Name Logic: Use URL param if valid, otherwise derive from Store
    const displayMonth = useMemo(() => {
        if (month) return decodeURIComponent(month);
        // Fallback: Convert store number (1-12) to Name
        const date = new Date();
        date.setMonth(selectedMonth - 1);
        return date.toLocaleString("default", { month: "long" });
    }, [month, selectedMonth]);

    const displayYear = selectedYear.toString();

    // Loading State
    if (!userId)
        return (
            <div className="flex w-screen h-screen items-center justify-center">
                <Loader2 className="animate-spin" />
            </div>
        );

    return (
        <>
            <div className="flex flex-col w-full items-center min-h-screen bg-background text-foreground p-8 print:p-0 print:block">
                <div className="w-full max-w-5xl mb-6 flex justify-between items-center print:hidden">
                    <div className="flex gap-4">
                        <Button variant="outline" onClick={() => router.push("/")}>
                            Home
                        </Button>
                    </div>
                    <Button onClick={handlePrint}>Print {displayMonth} Report</Button>
                </div>

                <div className="print-reset w-full max-w-5xl border bg-card/60 text-card-foreground print:w-full print:max-w-none">
                    <ScrollArea className="w-full">
                        <table className="w-full border-collapse text-sm print:text-black">
                            <MonthlyReportExport
                                daywiseReport={monthData}
                                otherInfo={otherData}
                                month={displayMonth}
                                year={displayYear}
                            />
                        </table>
                        <ScrollBar orientation="horizontal" className="print:hidden" />
                    </ScrollArea>
                </div>

                {/* Footer (Hidden on print) */}
                <div className="my-8 text-sm text-muted-foreground print:hidden">
                    Preview Mode - Click 'Print' to save as PDF -{" "}
                    <span className="font-bold text-foreground/70">Use Light Mode for better results.</span>
                </div>
            </div>
        </>
    );
}
