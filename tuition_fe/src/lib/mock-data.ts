// ============================================================
// ClassMaster - Mock Data Generator
// Generates ~50 students, ~12 batches, teachers, attendance & payments
// All data uses realistic Indian names and ₹ currency
// ============================================================

import type {
    Student,
    Batch,
    Teacher,
    AttendanceRecord,
    Payment,
    ScheduleSlot,
    DayOfWeek,
    FeePlan,
    PaymentMethod,
} from "./types";
import { generateId, generateRollNumber, generateReceiptNumber } from "./utils";

// ---------- Name pools ----------
const firstNames = [
    "Aarav", "Ananya", "Rohan", "Priya", "Vihaan", "Isha", "Arjun", "Diya",
    "Aditya", "Kavya", "Sai", "Meera", "Krishna", "Neha", "Rahul", "Pooja",
    "Vikram", "Riya", "Arnav", "Tanvi", "Dev", "Shruti", "Karan", "Anushka",
    "Yash", "Nisha", "Abhishek", "Sakshi", "Manish", "Divya", "Nikhil", "Sneha",
    "Rajesh", "Preeti", "Amit", "Swati", "Suresh", "Anjali", "Deepak", "Pallavi",
    "Vivek", "Megha", "Gaurav", "Kritika", "Harsh", "Simran", "Tushar", "Bhavna",
    "Akash", "Komal",
];

const lastNames = [
    "Sharma", "Patel", "Singh", "Kumar", "Gupta", "Reddy", "Joshi", "Verma",
    "Mehta", "Nair", "Iyer", "Shah", "Rao", "Chopra", "Das", "Mishra",
    "Agarwal", "Bhat", "Menon", "Pillai", "Saxena", "Chauhan", "Tiwari", "Yadav",
    "Khanna",
];

const parentFirstNames = [
    "Rajesh", "Sunil", "Manoj", "Ashok", "Anil", "Vinod", "Satish", "Ramesh",
    "Prakash", "Suresh", "Pankaj", "Dinesh", "Naresh", "Girish", "Mahesh",
    "Sunita", "Anita", "Savita", "Rekha", "Seema", "Kavita", "Nirmala", "Padma",
    "Geeta", "Lata",
];

const addresses = [
    "12, MG Road, Indore",
    "45, Nehru Nagar, Bhopal",
    "78, Civil Lines, Jabalpur",
    "23, Saket Colony, Jaipur",
    "56, Anand Vihar, Delhi",
    "89, Koregaon Park, Pune",
    "34, Banjara Hills, Hyderabad",
    "67, Indiranagar, Bangalore",
    "01, Park Street, Kolkata",
    "90, Anna Nagar, Chennai",
    "15, Model Town, Lucknow",
    "42, Sector 17, Chandigarh",
    "73, Aundh, Pune",
    "28, Salt Lake, Kolkata",
    "51, Malviya Nagar, Jaipur",
];

// ---------- Teachers ----------
const teacherData: Omit<Teacher, "id">[] = [
    { name: "Dr. Rajesh Sharma", email: "rajesh.sharma@classmaster.in", phone: "9876543210", subject: "Mathematics", isActive: true },
    { name: "Prof. Sunita Verma", email: "sunita.verma@classmaster.in", phone: "9876543211", subject: "Physics", isActive: true },
    { name: "Mr. Anil Kumar", email: "anil.kumar@classmaster.in", phone: "9876543212", subject: "Chemistry", isActive: true },
    { name: "Dr. Meera Nair", email: "meera.nair@classmaster.in", phone: "9876543213", subject: "Biology", isActive: true },
    { name: "Mrs. Kavita Joshi", email: "kavita.joshi@classmaster.in", phone: "9876543214", subject: "English", isActive: true },
    { name: "Mr. Vikram Singh", email: "vikram.singh@classmaster.in", phone: "9876543215", subject: "Mathematics", isActive: true },
    { name: "Prof. Deepa Iyer", email: "deepa.iyer@classmaster.in", phone: "9876543216", subject: "Physics", isActive: true },
    { name: "Dr. Suresh Patel", email: "suresh.patel@classmaster.in", phone: "9876543217", subject: "Computer Science", isActive: true },
];

// ---------- Batch definitions ----------
interface BatchDef {
    name: string;
    subject: string;
    level: string;
    teacherIndex: number;
    schedule: ScheduleSlot[];
    room: string;
    maxCapacity: number;
    feeAmount: number;
}

const batchDefs: BatchDef[] = [
    {
        name: "Math-Class10-Morning",
        subject: "Mathematics",
        level: "Class 10",
        teacherIndex: 0,
        schedule: [
            { day: "Monday", startTime: "08:00", endTime: "09:30" },
            { day: "Wednesday", startTime: "08:00", endTime: "09:30" },
            { day: "Friday", startTime: "08:00", endTime: "09:30" },
        ],
        room: "Room A1",
        maxCapacity: 30,
        feeAmount: 3000,
    },
    {
        name: "Math-Class12-Morning",
        subject: "Mathematics",
        level: "Class 12",
        teacherIndex: 0,
        schedule: [
            { day: "Tuesday", startTime: "08:00", endTime: "09:30" },
            { day: "Thursday", startTime: "08:00", endTime: "09:30" },
            { day: "Saturday", startTime: "08:00", endTime: "09:30" },
        ],
        room: "Room A2",
        maxCapacity: 25,
        feeAmount: 3500,
    },
    {
        name: "Math-JEE-Evening",
        subject: "Mathematics",
        level: "JEE Mains",
        teacherIndex: 5,
        schedule: [
            { day: "Monday", startTime: "17:00", endTime: "19:00" },
            { day: "Wednesday", startTime: "17:00", endTime: "19:00" },
            { day: "Friday", startTime: "17:00", endTime: "19:00" },
        ],
        room: "Room B1",
        maxCapacity: 35,
        feeAmount: 5000,
    },
    {
        name: "Physics-Class12-Afternoon",
        subject: "Physics",
        level: "Class 12",
        teacherIndex: 1,
        schedule: [
            { day: "Monday", startTime: "14:00", endTime: "15:30" },
            { day: "Wednesday", startTime: "14:00", endTime: "15:30" },
            { day: "Friday", startTime: "14:00", endTime: "15:30" },
        ],
        room: "Room B2",
        maxCapacity: 25,
        feeAmount: 3500,
    },
    {
        name: "Physics-JEE-Evening",
        subject: "Physics",
        level: "JEE Mains",
        teacherIndex: 6,
        schedule: [
            { day: "Tuesday", startTime: "17:00", endTime: "19:00" },
            { day: "Thursday", startTime: "17:00", endTime: "19:00" },
            { day: "Saturday", startTime: "17:00", endTime: "19:00" },
        ],
        room: "Room C1",
        maxCapacity: 30,
        feeAmount: 5000,
    },
    {
        name: "Chemistry-Class12-Morning",
        subject: "Chemistry",
        level: "Class 12",
        teacherIndex: 2,
        schedule: [
            { day: "Tuesday", startTime: "10:00", endTime: "11:30" },
            { day: "Thursday", startTime: "10:00", endTime: "11:30" },
            { day: "Saturday", startTime: "10:00", endTime: "11:30" },
        ],
        room: "Lab 1",
        maxCapacity: 20,
        feeAmount: 4000,
    },
    {
        name: "Chemistry-JEE-Afternoon",
        subject: "Chemistry",
        level: "JEE Mains",
        teacherIndex: 2,
        schedule: [
            { day: "Monday", startTime: "14:00", endTime: "16:00" },
            { day: "Thursday", startTime: "14:00", endTime: "16:00" },
        ],
        room: "Lab 2",
        maxCapacity: 25,
        feeAmount: 4500,
    },
    {
        name: "Biology-NEET-Morning",
        subject: "Biology",
        level: "NEET",
        teacherIndex: 3,
        schedule: [
            { day: "Monday", startTime: "10:00", endTime: "12:00" },
            { day: "Wednesday", startTime: "10:00", endTime: "12:00" },
            { day: "Saturday", startTime: "10:00", endTime: "12:00" },
        ],
        room: "Room D1",
        maxCapacity: 30,
        feeAmount: 4500,
    },
    {
        name: "Biology-Class11-Afternoon",
        subject: "Biology",
        level: "Class 11",
        teacherIndex: 3,
        schedule: [
            { day: "Tuesday", startTime: "14:00", endTime: "15:30" },
            { day: "Friday", startTime: "14:00", endTime: "15:30" },
        ],
        room: "Room D2",
        maxCapacity: 25,
        feeAmount: 3000,
    },
    {
        name: "English-Communication",
        subject: "English",
        level: "All Levels",
        teacherIndex: 4,
        schedule: [
            { day: "Monday", startTime: "16:00", endTime: "17:00" },
            { day: "Wednesday", startTime: "16:00", endTime: "17:00" },
        ],
        room: "Room E1",
        maxCapacity: 40,
        feeAmount: 2000,
    },
    {
        name: "English-Literature",
        subject: "English",
        level: "Class 10-12",
        teacherIndex: 4,
        schedule: [
            { day: "Tuesday", startTime: "16:00", endTime: "17:00" },
            { day: "Thursday", startTime: "16:00", endTime: "17:00" },
        ],
        room: "Room E2",
        maxCapacity: 30,
        feeAmount: 2500,
    },
    {
        name: "CS-Python-Evening",
        subject: "Computer Science",
        level: "Class 11-12",
        teacherIndex: 7,
        schedule: [
            { day: "Wednesday", startTime: "17:00", endTime: "18:30" },
            { day: "Saturday", startTime: "15:00", endTime: "16:30" },
        ],
        room: "Computer Lab",
        maxCapacity: 20,
        feeAmount: 3500,
    },
];

// ---------- Helper functions ----------
function randomFrom<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}

function randomBetween(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(startDays: number, endDays: number): string {
    const now = new Date();
    const day = randomBetween(startDays, endDays);
    const d = new Date(now.getTime() - day * 24 * 60 * 60 * 1000);
    return d.toISOString();
}

function randomPhone(): string {
    return `+91-${randomBetween(70, 99)}${randomBetween(10000000, 99999999)}`;
}

// ---------- Generate all data ----------
export function generateMockData() {
    // Teachers
    const teachers: Teacher[] = teacherData.map((t, i) => ({
        ...t,
        id: `teacher-${i + 1}`,
    }));

    // Batches
    const batches: Batch[] = batchDefs.map((bd, i) => ({
        id: `batch-${i + 1}`,
        name: bd.name,
        subject: bd.subject,
        level: bd.level,
        teacherId: teachers[bd.teacherIndex].id,
        teacherName: teachers[bd.teacherIndex].name,
        schedule: bd.schedule,
        room: bd.room,
        maxCapacity: bd.maxCapacity,
        studentCount: 0,
        feeAmount: bd.feeAmount,
        isActive: true,
        createdAt: randomDate(90, 180),
    }));

    // Students (~50)
    const students: Student[] = [];
    const usedNames = new Set<string>();

    for (let i = 0; i < 50; i++) {
        let name: string;
        do {
            name = `${randomFrom(firstNames)} ${randomFrom(lastNames)}`;
        } while (usedNames.has(name));
        usedNames.add(name);

        // Assign 1-3 random batches
        const numBatches = randomBetween(1, 3);
        const shuffledBatches = [...batches].sort(() => Math.random() - 0.5);
        const assignedBatches = shuffledBatches.slice(0, numBatches);
        const batchIds = assignedBatches.map((b) => b.id);

        const feePlans: FeePlan[] = ["monthly", "quarterly", "annual"];

        const student: Student = {
            id: `student-${i + 1}`,
            name,
            email: `${name.toLowerCase().replace(" ", ".")}@gmail.com`,
            phone: randomPhone(),
            rollNumber: generateRollNumber(i),
            parentName: `${randomFrom(parentFirstNames)} ${name.split(" ")[1]}`,
            parentPhone: randomPhone(),
            address: randomFrom(addresses),
            batchIds,
            feePlan: randomFrom(feePlans),
            joinedDate: randomDate(30, 365),
            isActive: Math.random() > 0.05,
            createdAt: randomDate(30, 365),
        };
        students.push(student);
    }

    // Update batch studentCount
    for (const batch of batches) {
        batch.studentCount = students.filter((s) =>
            s.batchIds.includes(batch.id)
        ).length;
    }

    // Attendance records (last 30 days, for each student's batches)
    const attendance: AttendanceRecord[] = [];
    const today = new Date();
    const days: DayOfWeek[] = [
        "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
    ];

    for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
        const date = new Date(today.getTime() - dayOffset * 24 * 60 * 60 * 1000);
        const dayName = days[date.getDay()];

        for (const batch of batches) {
            const hasClassToday = batch.schedule.some((s) => s.day === dayName);
            if (!hasClassToday) continue;

            const batchStudents = students.filter((s) =>
                s.batchIds.includes(batch.id)
            );

            for (const student of batchStudents) {
                const rand = Math.random();
                const status: "present" | "absent" | "leave" =
                    rand < 0.8 ? "present" : rand < 0.92 ? "absent" : "leave";

                attendance.push({
                    id: generateId(),
                    studentId: student.id,
                    studentName: student.name,
                    batchId: batch.id,
                    batchName: batch.name,
                    date: date.toISOString().split("T")[0],
                    status,
                    markedBy: batch.teacherName,
                    markedAt: date.toISOString(),
                });
            }
        }
    }

    // Payments (generate realistic payment history)
    const payments: Payment[] = [];
    const paymentMethods: PaymentMethod[] = ["cash", "upi", "bank", "card"];

    for (const student of students) {
        // Each student has 1-4 past payments
        const numPayments = randomBetween(1, 4);
        for (let p = 0; p < numPayments; p++) {
            const studentBatch = batches.find((b) =>
                student.batchIds.includes(b.id)
            );
            if (!studentBatch) continue;

            payments.push({
                id: generateId(),
                studentId: student.id,
                studentName: student.name,
                amount: studentBatch.feeAmount * (student.feePlan === "quarterly" ? 3 : student.feePlan === "annual" ? 12 : 1),
                method: randomFrom(paymentMethods),
                date: randomDate(0, 90),
                receiptNumber: generateReceiptNumber(),
                notes: Math.random() > 0.7 ? "Partial payment" : undefined,
                createdAt: randomDate(0, 90),
            });
        }
    }

    return { students, batches, teachers, attendance, payments };
}
