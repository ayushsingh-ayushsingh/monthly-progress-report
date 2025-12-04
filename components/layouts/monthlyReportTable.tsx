import * as React from "react";
import * as XLSX from "xlsx";
import { Button } from "../ui/button";

export interface DaywiseReport {
  date: Date;
  day: string;
  description?: string;
  remark?: string;
}

interface MPRProps {
  heading?: string;
  projectName?: string;
  employeeName?: string;
  designation?: string;
  month?: string;
  year?: string;
  place?: string;
  daywiseReport: DaywiseReport[];
  totalCL?: string;
  totalLeaves?: string;
  netWorkingDays?: string;
  employeeSignatureLabel?: string;
  officerSignatureLabel?: string;
}

export default function MonthlyReportTable({
  heading = "MONTHLY REPORT",
  projectName = "N/A",
  employeeName = "N/A",
  designation = "N/A",
  month = "N/A",
  year = "N/A",
  place = "N/A",
  daywiseReport = [
    {
      date: new Date(),
      day: new Date().toLocaleString("default", { weekday: "short" }),
      description: "N/A",
    },
  ],
  totalCL = "0",
  totalLeaves = "0",
  netWorkingDays = "0",
  employeeSignatureLabel = "Signature of Employee",
  officerSignatureLabel = "Signature of Officer",
}: MPRProps) {
  const tbl = React.useRef<HTMLTableElement | null>(null);

  const cellStyle: React.CSSProperties = {
    border: "1px solid #aaa",
    padding: "8px",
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

  // --- Export Functions ---
  const exportXLSX = React.useCallback(() => {
    if (!tbl.current) return;
    try {
      const wb = XLSX.utils.table_to_book(tbl.current);
      // Ensure the file name uses props data if available
      const fileName = `${month}_${year}_Report.xlsx`;
      XLSX.writeFile(wb, fileName);
    } catch (error) {
      console.error("Error exporting XLSX:", error);
    }
  }, [month, year]);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <table
        ref={tbl}
        className="w-full text-sm font-sans"
        style={{ borderCollapse: "collapse", border: "1px solid #aaa" }}
      >
        <tbody>
          <tr>
            <td colSpan={6} style={headerStyle}>
              {heading}
            </td>
          </tr>

          <tr>
            <td style={labelStyle} colSpan={6}>
              Project Name: {projectName}
            </td>
          </tr>

          <tr>
            <td style={labelStyle} className="p-2">
              Name
            </td>
            <td style={cellStyle} colSpan={3}>
              {employeeName}
            </td>
            <td style={labelStyle} className="p-2">
              Designation
            </td>
            <td style={cellStyle} className="p-2">
              {designation}
            </td>
          </tr>

          <tr>
            <td style={labelStyle} className="p-2">
              Month
            </td>
            <td style={cellStyle} className="p-2">
              {month}
            </td>
            <td style={labelStyle} className="p-2">
              Year
            </td>
            <td style={cellStyle} className="p-2">
              {year}
            </td>
            <td style={labelStyle} className="p-2">
              Place
            </td>
            <td style={cellStyle} colSpan={5} className="p-2">
              {place}
            </td>
          </tr>

          <tr>
            <td style={headerStyle}>Date</td>
            <td style={headerStyle}>Day</td>
            <td colSpan={3} style={headerStyle}>
              Description
            </td>
            <td style={headerStyle}>Remarks</td>
          </tr>

          {daywiseReport.length > 0 ? (
            daywiseReport.map((day, index) => (
              <tr key={index}>
                <td style={{ ...cellStyle, textAlign: "center" }}>
                  {day.date.getDate()}
                </td>
                <td style={{ ...cellStyle, textAlign: "center" }}>{day.day}</td>
                <td style={cellStyle} colSpan={3}>
                  {day.description}
                </td>
                <td style={cellStyle}>{day.remark}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={6} style={{ ...cellStyle, textAlign: "center" }}>
                No day-wise report data available.
              </td>
            </tr>
          )}

          <tr>
            <td style={labelStyle}>Total CL Taken</td>
            <td style={cellStyle}>{totalCL}</td>
            <td style={labelStyle}>Total Leave Taken</td>
            <td style={cellStyle}>{totalLeaves}</td>
            <td style={labelStyle}>Net Working Days</td>
            <td style={cellStyle}>{netWorkingDays}</td>
          </tr>

          <tr>
            <td colSpan={3} style={cellStyle}>
              <b>{employeeSignatureLabel}</b>
              <br />
              (Signature)
            </td>
            <td colSpan={3} style={cellStyle}>
              <b>{officerSignatureLabel} with Seal</b>
              <br />
              (Signature)
            </td>
          </tr>
        </tbody>
      </table>

      <div className="flex gap-2 mt-4">
        <Button
          onClick={exportXLSX}
          className="px-4 py-2 rounded hover:opacity-90"
        >
          Export XLSX
        </Button>
      </div>
    </div>
  );
}
