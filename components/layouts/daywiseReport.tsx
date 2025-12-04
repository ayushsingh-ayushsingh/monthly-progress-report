"use client"

import * as React from "react";

export interface DaywiseReport {
  date: string;
  day: string;
  description?: string;
  remark?: string;
}

interface MPRProps {
  daywiseReport: DaywiseReport[];
}

export default function DaywiseReport({
  daywiseReport = [
    {
      date: "N/A",
      day: "N/A",
      description: "N/A",
    },
  ],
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

  return (
    <table
      ref={tbl}
      className="w-full"
      style={{ borderCollapse: "collapse", border: "1px solid #aaa" }}
    >
      <tbody>
        <tr>
          {/* <td style={headerStyle}>Date</td>
          <td style={headerStyle}>Day</td> */}
          <td colSpan={3} style={headerStyle}>
            Description
          </td>
          <td style={headerStyle}>Remarks</td>
        </tr>

        {daywiseReport.length > 0 ? (
          daywiseReport.map((day, index) => (
            <tr key={index}>
              {/* <td style={{ ...cellStyle, textAlign: "center" }}>{day.date}</td>
              <td style={{ ...cellStyle, textAlign: "center" }}>{day.day}</td> */}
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
      </tbody>
    </table>
  );
}
