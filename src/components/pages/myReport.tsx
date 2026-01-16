import { useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useReportStore } from "@/store/reportStore";
import MonthlyReportExport from "../layouts/monthlyReport";
import { Button } from "../ui/button";
import { toast } from "sonner";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Loader2 } from "lucide-react";

export function MyReport({ month }: { month?: string }) {
  const navigate = useNavigate();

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
        navigate("/");
      }
    }
  }, [userId, setUserId]);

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

  const containerRef = useRef<HTMLDivElement | null>(null);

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
      <div className="flex flex-col w-full items-center min-h-screen print:bg-white text-foreground p-8 print:p-0 print:block">
        <div className="w-full max-w-5xl mb-6 flex justify-between items-center print:hidden">
          <div className="flex gap-4">
            <Button variant={"outline"} onClick={() => navigate("/")}>
              Home
            </Button>
          </div>
          <Button variant={"outline"} onClick={handlePrint}>
            Print {displayMonth} Report
          </Button>
        </div>

        <div
          ref={containerRef}
          className="print-reset w-full print:bg-white print:text-black max-w-5xl print:w-full print:max-w-none"
        >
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
      </div>
    </>
  );
}
