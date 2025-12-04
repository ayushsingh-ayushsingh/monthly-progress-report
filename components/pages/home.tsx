"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { eachYearOfInterval, endOfYear, startOfYear } from "date-fns";

// UI Components
import { Calendar } from "@/components/ui/calendar";
import { CaptionLabel, MonthGrid } from "@/components/ui/myCalender";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

// Layouts / Forms
import CalenderForm from "@/components/layouts/calendarForm";
import UsersOtherInformation, { type FormSchemaType } from "@/components/layouts/usersOtherInformationForm";

// State & Types
import { useReportStore } from "@/app/store/reportStore";
import type { OtherData } from "@/lib/types";
import { useTheme } from "next-themes";

// -----------------------------
// Type Definitions
// -----------------------------
interface CalenderDialogProps {
    date: Date;
    userId: string;
    description?: string;
    remark?: string;
    onUpdated: () => void;
}

// -----------------------------
// Component: Edit Daily Progress Dialog
// -----------------------------
export function EditDailyProgress({ date, userId, description, remark, onUpdated }: CalenderDialogProps) {
    const dateLabel = date.toLocaleDateString("en-GB"); // DD/MM/YYYY format

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button className="w-full">Edit {dateLabel}</Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-[425px] p-6 rounded-2xl">
                <DialogHeader>
                    <DialogTitle>Edit event - {date.toDateString()}</DialogTitle>
                    <DialogDescription>Make changes to description and more.</DialogDescription>
                </DialogHeader>

                <CalenderForm
                    userId={userId}
                    date={date}
                    description={description || ""}
                    remark={remark || ""}
                    onUpdated={onUpdated}
                />
            </DialogContent>
        </Dialog>
    );
}

// -----------------------------
// Component: Edit Other Info Dialog
// -----------------------------
export function EditOtherInformation({
    userId,
    data,
    submitOtherData,
}: {
    userId: string;
    data: OtherData | undefined;
    submitOtherData: (values: FormSchemaType) => Promise<void>;
}) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button className="w-full" disabled={!data}>
                    Other Info
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-[425px] p-6 rounded-2xl">
                <DialogHeader>
                    <DialogTitle>Edit other information</DialogTitle>
                    <DialogDescription>Make changes to heading, project name, and more.</DialogDescription>
                </DialogHeader>

                {data && <UsersOtherInformation userId={userId} data={data} onSubmit={submitOtherData} />}
            </DialogContent>
        </Dialog>
    );
}

// -----------------------------
// MAIN HOMEPAGE COMPONENT
// -----------------------------
export default function HomePage({ userId }: { userId: string }) {
    const router = useRouter();
    const { setTheme } = useTheme();

    const {
        userId: storeUserId,
        setUserId,

        selectedDate,
        selectedMonth,
        selectedYear,

        isYearView,
        setSelectedDate,
        setSelectedMonth,
        setIsYearView,

        monthData,
        otherData,
        description,
        remark,

        fetchMonthData,
        fetchOtherData,
        handleDataUpdated,
        submitOtherData,
    } = useReportStore();

    // 1. Sync User ID on mount
    useEffect(() => {
        setTheme("system");
        if (userId) setUserId(userId);
    }, [userId, setUserId]);

    // 2. Fetch Other Info (Once per user load)
    useEffect(() => {
        if (storeUserId) fetchOtherData();
    }, [storeUserId, fetchOtherData]);

    // 3. Reactive Data Fetch: Re-fetch when Month/Year changes in the calendar
    useEffect(() => {
        if (storeUserId) {
            // We pass '1' as the date if selectedDate is null, just to satisfy the API param
            fetchMonthData(selectedDate || 1, selectedMonth, selectedYear);
        }
    }, [storeUserId, selectedMonth, selectedYear, fetchMonthData]);

    // Calendar Configuration
    const today = new Date();
    const startDate = new Date(2000, 0); // Jan 2000
    const endDate = new Date(today.getFullYear() + 1, 11); // Dec next year

    const years = useMemo(
        () =>
            eachYearOfInterval({
                start: startOfYear(startDate),
                end: endOfYear(endDate),
            }),
        [],
    );

    // Helper: Current view date object
    const currentViewDate = new Date(selectedYear, selectedMonth - 1, 1);

    // Helper: Selected date object (safe)
    const activeDateObj = selectedDate ? new Date(selectedYear, selectedMonth - 1, selectedDate) : undefined;

    // Helper: Format month name for Button
    const monthName = new Intl.DateTimeFormat("en-US", { month: "long" }).format(currentViewDate);

    const handleReportRedirect = () => {
        router.push(`/my-report/${monthName}`);
    };

    return (
        <div className="min-w-screen min-h-screen flex items-center justify-center p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 max-w-5xl w-full gap-4">
                {/* LEFT SIDE: Calendar & Controls */}
                <div className="w-full flex flex-col gap-4">
                    {/* Calendar Container */}
                    <div className="flex justify-center border rounded-md bg-background py-6 shadow-sm">
                        <Calendar
                            mode="single"
                            // Controlled State
                            month={currentViewDate}
                            selected={activeDateObj}
                            // Handlers
                            onMonthChange={(m) => {
                                // Update BOTH month and year to handle Dec->Jan transitions correctly
                                setSelectedDate(selectedDate || 1, m.getMonth() + 1, m.getFullYear());
                            }}
                            onSelect={(d) => {
                                if (d) {
                                    setSelectedDate(d.getDate(), d.getMonth() + 1, d.getFullYear());
                                }
                            }}
                            // Limits
                            defaultMonth={today}
                            startMonth={startDate}
                            endMonth={endDate}
                            className="overflow-hidden rounded-md p-2"
                            classNames={{
                                month_caption: "ml-2.5 mr-20 justify-start",
                                nav: "flex absolute w-fit right-0 items-center",
                            }}
                            // Custom Header Components
                            components={{
                                CaptionLabel: (props) => (
                                    <CaptionLabel isYearView={isYearView} setIsYearView={setIsYearView} {...props} />
                                ),
                                MonthGrid: (props) => (
                                    <MonthGrid
                                        {...props}
                                        isYearView={isYearView}
                                        setIsYearView={setIsYearView}
                                        startDate={startDate}
                                        endDate={endDate}
                                        years={years}
                                        currentYear={selectedYear}
                                        currentMonth={selectedMonth}
                                        onMonthSelect={(m) => {
                                            // When selecting from Year view, update month & close view
                                            setSelectedDate(selectedDate || 1, m.getMonth() + 1, selectedYear);
                                            setIsYearView(false);
                                        }}
                                    >
                                        {props.children}
                                    </MonthGrid>
                                ),
                            }}
                        />
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-2 w-full">
                        {activeDateObj ? (
                            <EditDailyProgress
                                userId={storeUserId}
                                date={activeDateObj}
                                description={description}
                                remark={remark}
                                onUpdated={handleDataUpdated}
                            />
                        ) : (
                            <Button disabled variant="secondary">
                                Select date
                            </Button>
                        )}

                        <EditOtherInformation userId={storeUserId} data={otherData} submitOtherData={submitOtherData} />
                    </div>

                    {/* Report Generation Button */}
                    <Button
                        className="w-full"
                        variant="outline"
                        disabled={!monthData || monthData.length === 0}
                        onClick={handleReportRedirect}
                    >
                        Get {monthName} Report
                    </Button>
                </div>

                {/* RIGHT SIDE: Details View */}
                <div className="bg-accent/50 rounded-md min-h-[400px] p-6 border w-full md:col-span-2 shadow-sm">
                    {!activeDateObj ? (
                        <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground gap-2">
                            <p>Select a date to view or edit details</p>
                        </div>
                    ) : (
                        <ScrollArea className="h-full pr-4">
                            <div className="space-y-6">
                                {/* Date Header */}
                                <div className="border-b pb-4">
                                    <h2 className="text-xl font-bold tracking-tight">
                                        {activeDateObj.toLocaleDateString("en-US", {
                                            weekday: "long",
                                            day: "numeric",
                                            month: "long",
                                            year: "numeric",
                                        })}
                                    </h2>
                                </div>

                                {/* Description Section */}
                                <div className="space-y-2">
                                    <h3 className="font-semibold text-primary flex items-center gap-2">Description</h3>
                                    <div>
                                        {description || <span className="text-muted-foreground">No description provided.</span>}
                                    </div>
                                </div>

                                {/* Remark Section */}
                                <div className="space-y-2">
                                    <h3 className="font-semibold text-primary flex items-center gap-2">Remark</h3>
                                    <div>{remark || <span className="text-muted-foreground">No remarks.</span>}</div>
                                </div>
                            </div>
                        </ScrollArea>
                    )}
                </div>
            </div>
        </div>
    );
}
