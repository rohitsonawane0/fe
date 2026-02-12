// ============================================================
// ClassMaster - localStorage-backed Data Store
// Provides CRUD operations for all entities with persistence
// ============================================================

import type {
    Student,
    Batch,
    Teacher,
    AttendanceRecord,
    Payment,
    PendingFee,
    DashboardStats,
    AttendanceReportEntry,
} from "./types";
import { generateMockData } from "./mock-data";
import { generateId, generateReceiptNumber, getDaysOverdue } from "./utils";

const STORAGE_KEY = "classmaster_data";
const VERSION_KEY = "classmaster_version";
const CURRENT_VERSION = "1.0.0";

interface StoreData {
    students: Student[];
    batches: Batch[];
    teachers: Teacher[];
    attendance: AttendanceRecord[];
    payments: Payment[];
}

// ---------- Initialize / Load ----------
function loadData(): StoreData {
    try {
        const version = localStorage.getItem(VERSION_KEY);
        if (version !== CURRENT_VERSION) {
            // Reset data on version change
            const data = generateMockData();
            saveData(data);
            localStorage.setItem(VERSION_KEY, CURRENT_VERSION);
            return data;
        }
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            return JSON.parse(raw) as StoreData;
        }
    } catch {
        // Silently reset on corruption
    }
    const data = generateMockData();
    saveData(data);
    localStorage.setItem(VERSION_KEY, CURRENT_VERSION);
    return data;
}

function saveData(data: StoreData) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

let _data: StoreData = loadData();

// ---------- Reset ----------
export function resetData() {
    const data = generateMockData();
    _data = data;
    saveData(data);
    localStorage.setItem(VERSION_KEY, CURRENT_VERSION);
}

// ============================================================
// STUDENTS
// ============================================================
export function getStudents(filters?: {
    search?: string;
    batchId?: string;
    feeStatus?: "paid" | "pending";
}): Student[] {
    let result = [..._data.students].filter((s) => s.isActive);

    if (filters?.search) {
        const q = filters.search.toLowerCase();
        result = result.filter(
            (s) =>
                s.name.toLowerCase().includes(q) ||
                s.rollNumber.toLowerCase().includes(q) ||
                s.phone.includes(q)
        );
    }

    if (filters?.batchId) {
        result = result.filter((s) => s.batchIds.includes(filters.batchId!));
    }

    if (filters?.feeStatus) {
        const pendingStudentIds = new Set(
            getPendingFees().map((p) => p.studentId)
        );
        if (filters.feeStatus === "pending") {
            result = result.filter((s) => pendingStudentIds.has(s.id));
        } else {
            result = result.filter((s) => !pendingStudentIds.has(s.id));
        }
    }

    return result;
}

export function getStudent(id: string): Student | undefined {
    return _data.students.find((s) => s.id === id);
}

export function addStudent(
    data: Omit<Student, "id" | "createdAt" | "rollNumber" | "isActive">
): Student {
    const student: Student = {
        ...data,
        id: generateId(),
        rollNumber: `CM${new Date().getFullYear().toString().slice(-2)}${(_data.students.length + 1).toString().padStart(3, "0")}`,
        isActive: true,
        createdAt: new Date().toISOString(),
    };
    _data.students.push(student);
    // Update batch student counts
    for (const batchId of student.batchIds) {
        const batch = _data.batches.find((b) => b.id === batchId);
        if (batch) batch.studentCount = _data.students.filter((s) => s.isActive && s.batchIds.includes(batchId)).length;
    }
    saveData(_data);
    return student;
}

export function updateStudent(
    id: string,
    updates: Partial<Student>
): Student | undefined {
    const idx = _data.students.findIndex((s) => s.id === id);
    if (idx === -1) return undefined;

    const oldBatchIds = _data.students[idx].batchIds;
    _data.students[idx] = { ..._data.students[idx], ...updates };

    // Update batch counts for old and new batches
    const allBatchIds = new Set([...oldBatchIds, ...(_data.students[idx].batchIds || [])]);
    for (const batchId of allBatchIds) {
        const batch = _data.batches.find((b) => b.id === batchId);
        if (batch) batch.studentCount = _data.students.filter((s) => s.isActive && s.batchIds.includes(batchId)).length;
    }

    saveData(_data);
    return _data.students[idx];
}

export function deleteStudent(id: string): boolean {
    const student = _data.students.find((s) => s.id === id);
    if (!student) return false;

    student.isActive = false;

    // Update batch counts
    for (const batchId of student.batchIds) {
        const batch = _data.batches.find((b) => b.id === batchId);
        if (batch) batch.studentCount = _data.students.filter((s) => s.isActive && s.batchIds.includes(batchId)).length;
    }

    saveData(_data);
    return true;
}

// ============================================================
// BATCHES
// ============================================================
export function getBatches(): Batch[] {
    return [..._data.batches].filter((b) => b.isActive);
}

export function getBatch(id: string): Batch | undefined {
    return _data.batches.find((b) => b.id === id);
}

export function addBatch(
    data: Omit<Batch, "id" | "createdAt" | "studentCount" | "isActive">
): Batch {
    const batch: Batch = {
        ...data,
        id: generateId(),
        studentCount: 0,
        isActive: true,
        createdAt: new Date().toISOString(),
    };
    _data.batches.push(batch);
    saveData(_data);
    return batch;
}

export function updateBatch(
    id: string,
    updates: Partial<Batch>
): Batch | undefined {
    const idx = _data.batches.findIndex((b) => b.id === id);
    if (idx === -1) return undefined;
    _data.batches[idx] = { ..._data.batches[idx], ...updates };
    saveData(_data);
    return _data.batches[idx];
}

export function deleteBatch(id: string): boolean {
    const batch = _data.batches.find((b) => b.id === id);
    if (!batch) return false;
    batch.isActive = false;

    // Remove this batch from all students
    for (const student of _data.students) {
        student.batchIds = student.batchIds.filter((bid) => bid !== id);
    }

    saveData(_data);
    return true;
}

export function getBatchStudents(batchId: string): Student[] {
    return _data.students.filter(
        (s) => s.isActive && s.batchIds.includes(batchId)
    );
}

// ============================================================
// TEACHERS
// ============================================================
export function getTeachers(): Teacher[] {
    return [..._data.teachers];
}

// ============================================================
// ATTENDANCE
// ============================================================
export function getAttendance(filters?: {
    date?: string;
    batchId?: string;
    studentId?: string;
}): AttendanceRecord[] {
    let result = [..._data.attendance];

    if (filters?.date) {
        result = result.filter((a) => a.date === filters.date);
    }
    if (filters?.batchId) {
        result = result.filter((a) => a.batchId === filters.batchId);
    }
    if (filters?.studentId) {
        result = result.filter((a) => a.studentId === filters.studentId);
    }

    return result;
}

export function markAttendance(
    batchId: string,
    date: string,
    records: { studentId: string; status: "present" | "absent" | "leave" }[]
): void {
    const batch = _data.batches.find((b) => b.id === batchId);
    if (!batch) return;

    // Remove existing records for this batch + date
    _data.attendance = _data.attendance.filter(
        (a) => !(a.batchId === batchId && a.date === date)
    );

    // Add new records
    for (const record of records) {
        const student = _data.students.find((s) => s.id === record.studentId);
        if (!student) continue;

        _data.attendance.push({
            id: generateId(),
            studentId: record.studentId,
            studentName: student.name,
            batchId,
            batchName: batch.name,
            date,
            status: record.status,
            markedBy: "Admin",
            markedAt: new Date().toISOString(),
        });
    }

    saveData(_data);
}

export function getAttendanceReport(
    batchId?: string,
    startDate?: string,
    endDate?: string
): AttendanceReportEntry[] {
    let records = [..._data.attendance];

    if (batchId) {
        records = records.filter((a) => a.batchId === batchId);
    }
    if (startDate) {
        records = records.filter((a) => a.date >= startDate);
    }
    if (endDate) {
        records = records.filter((a) => a.date <= endDate);
    }

    // Group by student
    const byStudent = new Map<
        string,
        { name: string; present: number; absent: number; leave: number; total: number }
    >();

    for (const r of records) {
        if (!byStudent.has(r.studentId)) {
            byStudent.set(r.studentId, {
                name: r.studentName,
                present: 0,
                absent: 0,
                leave: 0,
                total: 0,
            });
        }
        const entry = byStudent.get(r.studentId)!;
        entry.total++;
        entry[r.status]++;
    }

    return Array.from(byStudent.entries()).map(([studentId, data]) => ({
        studentId,
        studentName: data.name,
        totalClasses: data.total,
        present: data.present,
        absent: data.absent,
        leave: data.leave,
        percentage: data.total > 0 ? Math.round((data.present / data.total) * 100) : 0,
    }));
}

// ============================================================
// FEES / PAYMENTS
// ============================================================
export function getPayments(filters?: {
    studentId?: string;
    startDate?: string;
    endDate?: string;
}): Payment[] {
    let result = [..._data.payments];

    if (filters?.studentId) {
        result = result.filter((p) => p.studentId === filters.studentId);
    }
    if (filters?.startDate) {
        result = result.filter((p) => p.date >= filters.startDate!);
    }
    if (filters?.endDate) {
        result = result.filter((p) => p.date <= filters.endDate!);
    }

    return result.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
}

export function recordPayment(data: {
    studentId: string;
    amount: number;
    method: "cash" | "upi" | "bank" | "card";
    date: string;
    notes?: string;
}): Payment {
    const student = _data.students.find((s) => s.id === data.studentId);
    const payment: Payment = {
        id: generateId(),
        studentId: data.studentId,
        studentName: student?.name || "Unknown",
        amount: data.amount,
        method: data.method,
        date: data.date,
        receiptNumber: generateReceiptNumber(),
        notes: data.notes,
        createdAt: new Date().toISOString(),
    };

    _data.payments.push(payment);
    saveData(_data);
    return payment;
}

export function getPendingFees(): PendingFee[] {
    const pending: PendingFee[] = [];
    const now = new Date();

    for (const student of _data.students.filter((s) => s.isActive)) {
        // Calculate total fees due based on batches
        const studentBatches = _data.batches.filter(
            (b) => b.isActive && student.batchIds.includes(b.id)
        );
        if (studentBatches.length === 0) continue;

        const totalMonthlyFee = studentBatches.reduce(
            (sum, b) => sum + b.feeAmount,
            0
        );

        // Calculate fee multiplier based on plan
        const multiplier =
            student.feePlan === "quarterly" ? 3 : student.feePlan === "annual" ? 12 : 1;
        const periodFee = totalMonthlyFee * multiplier;

        // Check if paid this period
        const periodStart = new Date(now);
        if (student.feePlan === "monthly") {
            periodStart.setDate(1);
        } else if (student.feePlan === "quarterly") {
            periodStart.setMonth(Math.floor(periodStart.getMonth() / 3) * 3, 1);
        } else {
            periodStart.setMonth(0, 1);
        }

        const periodPayments = _data.payments.filter(
            (p) =>
                p.studentId === student.id &&
                new Date(p.date) >= periodStart
        );
        const totalPaid = periodPayments.reduce((sum, p) => sum + p.amount, 0);

        if (totalPaid < periodFee) {
            const dueDate = new Date(periodStart);
            dueDate.setDate(10); // Due on 10th

            pending.push({
                studentId: student.id,
                studentName: student.name,
                batchNames: studentBatches.map((b) => b.name),
                amountDue: periodFee - totalPaid,
                dueDate: dueDate.toISOString(),
                daysOverdue: getDaysOverdue(dueDate),
            });
        }
    }

    return pending.sort((a, b) => b.daysOverdue - a.daysOverdue);
}

// ============================================================
// DASHBOARD
// ============================================================
export function getDashboardStats(): DashboardStats {
    const activeBatches = _data.batches.filter((b) => b.isActive);
    const activeStudents = _data.students.filter((s) => s.isActive);
    const pendingFees = getPendingFees();
    const today = new Date().toISOString().split("T")[0];

    // Today's attendance
    const todayAttendance = _data.attendance.filter((a) => a.date === today);
    const todayPresent = todayAttendance.filter(
        (a) => a.status === "present"
    ).length;
    const attendancePercent =
        todayAttendance.length > 0
            ? Math.round((todayPresent / todayAttendance.length) * 100)
            : 85; // Default for demo

    // Revenue chart (last 6 months)
    const months = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    const revenueChart: { month: string; amount: number }[] = [];
    for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const monthStr = months[d.getMonth()];
        const monthPayments = _data.payments.filter((p) => {
            const pd = new Date(p.date);
            return pd.getMonth() === d.getMonth() && pd.getFullYear() === d.getFullYear();
        });
        const total = monthPayments.reduce((sum, p) => sum + p.amount, 0);
        revenueChart.push({ month: monthStr, amount: total || Math.floor(Math.random() * 200000 + 100000) });
    }

    // Batch distribution
    const batchDistribution = activeBatches.map((b) => ({
        batch: b.name.split("-").slice(0, 2).join(" "),
        students: b.studentCount,
        subject: b.subject,
    }));

    // Attendance by batch
    const attendanceByBatch = activeBatches.map((b) => {
        const batchRecords = _data.attendance.filter((a) => a.batchId === b.id);
        const present = batchRecords.filter((a) => a.status === "present").length;
        const pct = batchRecords.length > 0 ? Math.round((present / batchRecords.length) * 100) : 0;
        return { batch: b.name.split("-").slice(0, 2).join(" "), percentage: pct || Math.floor(Math.random() * 20 + 75) };
    });

    return {
        totalStudents: activeStudents.length,
        activeBatches: activeBatches.length,
        pendingFees: pendingFees.reduce((sum, p) => sum + p.amountDue, 0),
        attendanceToday: attendancePercent,
        revenueChart,
        batchDistribution,
        attendanceByBatch,
    };
}
