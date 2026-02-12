// ============================================================
// ClassMaster - TypeScript Interfaces & Types
// ============================================================

export type DayOfWeek =
    | "Monday"
    | "Tuesday"
    | "Wednesday"
    | "Thursday"
    | "Friday"
    | "Saturday"
    | "Sunday";

export type FeePlan = "monthly" | "quarterly" | "annual";
export type AttendanceStatus = "present" | "absent" | "leave";
export type PaymentMethod = "cash" | "upi" | "bank" | "card";

export interface ScheduleSlot {
    day: DayOfWeek;
    startTime: string; // "HH:MM" format
    endTime: string;
}

export interface Student {
    id: string;
    name: string;
    email: string;
    phone: string;
    rollNumber: string;
    parentName: string;
    parentPhone: string;
    address: string;
    photoUrl?: string;
    batchIds: string[];
    feePlan: FeePlan;
    joinedDate: string;
    isActive: boolean;
    createdAt: string;
}

export interface Batch {
    id: string;
    name: string;
    subject: string;
    level: string;
    teacherId: string;
    teacherName: string;
    schedule: ScheduleSlot[];
    room?: string;
    maxCapacity: number;
    studentCount: number;
    feeAmount: number;
    isActive: boolean;
    createdAt: string;
}

export interface Teacher {
    id: string;
    name: string;
    email: string;
    phone: string;
    subject: string;
    isActive: boolean;
}

export interface AttendanceRecord {
    id: string;
    studentId: string;
    studentName: string;
    batchId: string;
    batchName: string;
    date: string;
    status: AttendanceStatus;
    markedBy: string;
    markedAt: string;
}

export interface Payment {
    id: string;
    studentId: string;
    studentName: string;
    amount: number;
    method: PaymentMethod;
    date: string;
    receiptNumber: string;
    notes?: string;
    createdAt: string;
}

export interface PendingFee {
    studentId: string;
    studentName: string;
    batchNames: string[];
    amountDue: number;
    dueDate: string;
    daysOverdue: number;
}

export interface User {
    id: string;
    name: string;
    email: string;
    role: "admin" | "teacher";
    avatarUrl?: string;
}

export interface DashboardStats {
    totalStudents: number;
    activeBatches: number;
    pendingFees: number;
    attendanceToday: number;
    revenueChart: { month: string; amount: number }[];
    batchDistribution: { batch: string; students: number; subject: string }[];
    attendanceByBatch: { batch: string; percentage: number }[];
}

export interface AttendanceReportEntry {
    studentId: string;
    studentName: string;
    totalClasses: number;
    present: number;
    absent: number;
    leave: number;
    percentage: number;
}
