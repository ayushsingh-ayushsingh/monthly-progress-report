import { MyReport } from "@/components/pages/myReport";

export default function MyReportPage({ month }: { month?: string }) {
    return <MyReport month={month} />;
}
