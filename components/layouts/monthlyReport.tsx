import * as React from "react";
import type { OtherData, MonthlyReport } from "@/lib/types";
import { toast } from "sonner";
import { redirect } from "next/navigation";

interface MPRProps {
    daywiseReport: MonthlyReport[];
    otherInfo?: OtherData;
    month?: string;
    year?: string;
}

export default function MonthlyReportExport({ daywiseReport = [], otherInfo, month, year }: MPRProps) {
    if (daywiseReport.length === 0) {
        toast.error("Data could not be fetched!");
        redirect("/");
    }
    const heading = otherInfo?.heading ?? "MONTHLY REPORT";
    const projectName = otherInfo?.project_name ?? "N/A";
    const employeeName = otherInfo?.user_name ?? "N/A";
    const designation = otherInfo?.designation ?? "N/A";
    const place = otherInfo?.place ?? "N/A";
    const totalCL = otherInfo?.totalCLTaken?.toString() ?? "0";
    const totalLeaves = otherInfo?.totalLeaveTaken?.toString() ?? "0";
    const netWorkingDays = otherInfo?.netWorkingDays?.toString() ?? "0";
    const employeeSignatureLabel = otherInfo?.employeeSignatureLabel ?? "Signature of Employee";
    const officerSignatureLabel = otherInfo?.officerSignatureLabel ?? "Signature of Officer";

    const cellStyle: React.CSSProperties = {
        border: "1px solid #aaa",
        padding: "8px",
        paddingBottom: "4px",
        fontSize: "12px",
    };

    const headerStyle: React.CSSProperties = {
        ...cellStyle,
        fontWeight: "bold",
        textAlign: "center" as const,
    };

    const labelStyle: React.CSSProperties = {
        ...cellStyle,
        fontWeight: "600",
    };

    return (
        <tbody>
            {/* Heading */}
            <tr>
                <td colSpan={6} style={headerStyle}>
                    {heading}
                </td>
            </tr>

            {/* Project Name */}
            <tr>
                <td style={labelStyle} colSpan={6}>
                    Project Name: {projectName}
                </td>
            </tr>

            {/* Name + Designation */}
            <tr>
                <td style={labelStyle}>Name</td>
                <td style={cellStyle} colSpan={3}>
                    {employeeName}
                </td>
                <td style={labelStyle}>Designation</td>
                <td style={cellStyle}>{designation}</td>
            </tr>

            {/* Month + Year + Place */}
            <tr>
                <td style={labelStyle}>Month</td>
                <td style={cellStyle}>{month ?? "N/A"}</td>
                <td style={labelStyle}>Year</td>
                <td style={cellStyle}>{year ?? "N/A"}</td>
                <td style={labelStyle}>Place</td>
                <td style={cellStyle}>{place}</td>
            </tr>

            {/* Table Header */}
            <tr>
                <td style={headerStyle}>Date</td>
                <td style={headerStyle}>Day</td>
                <td colSpan={3} style={headerStyle}>
                    Description
                </td>
                <td style={headerStyle}>Remarks</td>
            </tr>

            {/* Table Rows */}
            {daywiseReport.length > 0 ? (
                daywiseReport.map((day, i) => (
                    <tr key={i}>
                        <td style={{ ...cellStyle, textAlign: "center" }}>
                            {day.date}/{day.month}/{day.year}
                        </td>
                        <td style={{ ...cellStyle, textAlign: "center" }}>
                            {new Intl.DateTimeFormat("en-IN", { weekday: "long" }).format(
                                new Date(day.year, day.month - 1, day.date),
                            )}
                        </td>
                        <td style={cellStyle} colSpan={3}>
                            {day.description ?? ""}
                        </td>
                        <td style={cellStyle}>{day.remark ?? ""}</td>
                    </tr>
                ))
            ) : (
                <tr>
                    <td colSpan={6} style={{ ...cellStyle, textAlign: "center" }}>
                        No day-wise report data available.
                    </td>
                </tr>
            )}

            {/* Totals */}
            <tr>
                <td style={labelStyle}>Total CL Taken</td>
                <td style={cellStyle}>{totalCL}</td>
                <td style={labelStyle}>Total Leave Taken</td>
                <td style={cellStyle}>{totalLeaves}</td>
                <td style={labelStyle}>Net Working Days</td>
                <td style={cellStyle}>{netWorkingDays}</td>
            </tr>

            {/* Signatures */}
            <tr>
                <td colSpan={2} style={cellStyle}>
                    <b>{employeeSignatureLabel}</b>
                    <br />
                    (Signature)
                    <br />
                    <br />
                </td>
                <td colSpan={1} style={cellStyle}></td>
                <td colSpan={1} style={cellStyle}>
                    <b>{officerSignatureLabel} with Seal</b>
                    <br />
                    (Signature)
                    <br />
                    <br />
                </td>
                <td colSpan={2} style={cellStyle}></td>
            </tr>
        </tbody>
    );
}
