// ============================================================
// Student Detail Page - Profile, batches, attendance, fees
// ============================================================

import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    ArrowLeft, Phone, Mail, MapPin, User, Calendar, IndianRupee, BookOpen,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getStudent, getBatches, getAttendance, getPayments, getPendingFees } from "@/lib/store";
import { getInitials, formatCurrency, formatDate, getSubjectBgColor } from "@/lib/utils";
import type { Student, Batch, AttendanceRecord, Payment } from "@/lib/types";

export default function StudentDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [student, setStudent] = useState<Student | null>(null);
    const [studentBatches, setStudentBatches] = useState<Batch[]>([]);
    const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [isPending, setIsPending] = useState(false);

    useEffect(() => {
        if (!id) return;
        const s = getStudent(id);
        if (!s) { navigate("/students"); return; }
        setStudent(s);

        const allBatches = getBatches();
        setStudentBatches(allBatches.filter((b) => s.batchIds.includes(b.id)));

        const att = getAttendance({ studentId: id });
        setAttendance(att.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));

        setPayments(getPayments({ studentId: id }));

        const pending = getPendingFees();
        setIsPending(pending.some((p) => p.studentId === id));
    }, [id, navigate]);

    if (!student) return null;

    // Attendance stats
    const totalClasses = attendance.length;
    const presentCount = attendance.filter((a) => a.status === "present").length;
    const absentCount = attendance.filter((a) => a.status === "absent").length;
    const leaveCount = attendance.filter((a) => a.status === "leave").length;
    const attendancePct = totalClasses > 0 ? Math.round((presentCount / totalClasses) * 100) : 0;

    // Last 30 days attendance calendar
    const today = new Date();
    const last30Days: { date: string; status?: string; day: number; month: string }[] = [];
    for (let i = 29; i >= 0; i--) {
        const d = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
        const dateStr = d.toISOString().split("T")[0];
        const record = attendance.find((a) => a.date === dateStr);
        last30Days.push({
            date: dateStr,
            status: record?.status,
            day: d.getDate(),
            month: d.toLocaleString("en-IN", { month: "short" }),
        });
    }

    return (
        <div className="space-y-6">
            {/* Back button */}
            <Button variant="ghost" onClick={() => navigate("/students")} className="gap-2">
                <ArrowLeft className="h-4 w-4" /> Back to Students
            </Button>

            {/* Profile Card */}
            <Card>
                <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row items-start gap-6">
                        <Avatar className="h-20 w-20">
                            <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
                                {getInitials(student.name)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-3">
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl font-bold">{student.name}</h1>
                                <Badge variant={isPending ? "warning" : "success"}>
                                    {isPending ? "Fee Pending" : "Fees Paid"}
                                </Badge>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <User className="h-4 w-4" /> Roll: {student.rollNumber}
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Phone className="h-4 w-4" /> {student.phone}
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Mail className="h-4 w-4" /> {student.email}
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Calendar className="h-4 w-4" /> Joined {formatDate(student.joinedDate)}
                                </div>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <MapPin className="h-4 w-4" /> {student.address}
                            </div>
                            <div className="text-sm text-muted-foreground">
                                <strong>Parent:</strong> {student.parentName} ({student.parentPhone})
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Stats cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-primary">{studentBatches.length}</div>
                        <div className="text-sm text-muted-foreground">Batches</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-emerald-600">{attendancePct}%</div>
                        <div className="text-sm text-muted-foreground">Attendance</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold text-amber-600">{payments.length}</div>
                        <div className="text-sm text-muted-foreground">Payments</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-4 text-center">
                        <div className="text-2xl font-bold capitalize">{student.feePlan}</div>
                        <div className="text-sm text-muted-foreground">Fee Plan</div>
                    </CardContent>
                </Card>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="batches">
                <TabsList>
                    <TabsTrigger value="batches">Batches ({studentBatches.length})</TabsTrigger>
                    <TabsTrigger value="attendance">Attendance</TabsTrigger>
                    <TabsTrigger value="fees">Fee History</TabsTrigger>
                </TabsList>

                {/* Batches Tab */}
                <TabsContent value="batches">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {studentBatches.map((batch) => (
                            <Card key={batch.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/batches/${batch.id}`)}>
                                <CardContent className="p-4">
                                    <div className="flex items-start justify-between mb-2">
                                        <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${getSubjectBgColor(batch.subject)}`}>
                                            {batch.subject}
                                        </span>
                                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                                    </div>
                                    <h3 className="font-semibold">{batch.name}</h3>
                                    <p className="text-sm text-muted-foreground">{batch.level} · {batch.teacherName}</p>
                                    <div className="text-sm mt-2">
                                        {batch.schedule.map((s) => `${s.day.slice(0, 3)} ${s.startTime}`).join(", ")}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>

                {/* Attendance Tab */}
                <TabsContent value="attendance">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Last 30 Days</CardTitle>
                            <div className="flex gap-4 text-sm">
                                <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-sm bg-emerald-500" /> Present ({presentCount})</span>
                                <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-sm bg-red-500" /> Absent ({absentCount})</span>
                                <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-sm bg-amber-500" /> Leave ({leaveCount})</span>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-7 sm:grid-cols-10 gap-2">
                                {last30Days.map((day) => (
                                    <div
                                        key={day.date}
                                        className={`flex flex-col items-center justify-center rounded-lg p-2 text-xs ${day.status === "present"
                                                ? "bg-emerald-100 text-emerald-700"
                                                : day.status === "absent"
                                                    ? "bg-red-100 text-red-700"
                                                    : day.status === "leave"
                                                        ? "bg-amber-100 text-amber-700"
                                                        : "bg-gray-50 text-gray-400"
                                            }`}
                                        title={`${day.date}: ${day.status || "No class"}`}
                                    >
                                        <span className="font-semibold">{day.day}</span>
                                        <span className="text-[10px]">{day.month}</span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Fees Tab */}
                <TabsContent value="fees">
                    <Card>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Method</TableHead>
                                        <TableHead>Receipt</TableHead>
                                        <TableHead>Notes</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {payments.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                                No payment records found.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        payments.map((payment) => (
                                            <TableRow key={payment.id}>
                                                <TableCell>{formatDate(payment.date)}</TableCell>
                                                <TableCell className="font-medium">{formatCurrency(payment.amount)}</TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className="capitalize">{payment.method}</Badge>
                                                </TableCell>
                                                <TableCell className="font-mono text-sm">{payment.receiptNumber}</TableCell>
                                                <TableCell className="text-muted-foreground">{payment.notes || "—"}</TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
