export interface OtherData {
    // id: string;
    // user_id: string;
    heading: string;
    project_name: string;
    user_name: string;
    designation: string;
    place: string;
    totalCLTaken: number;
    totalLeaveTaken: number;
    netWorkingDays: number;
    employeeSignatureLabel: string;
    officerSignatureLabel: string;
    // createdAt: string | null;
    // updatedAt: string | null;
}

export interface MonthlyReport {
    // id: string;
    // userId: string;
    description: string | null;
    remark: string | null;
    date: number;
    month: number;
    year: number;
    // createdAt: string | null;
    // updatedAt: string | null;
}
