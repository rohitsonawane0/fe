// ============================================================
// Attendance Page - Mark attendance + Reports with CSV export
// ============================================================

import React, { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import {
    CheckCircle, XCircle, Clock, Download, Save, Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
    getBatches, getBatchStudents, getAttendance, markAttendance, getAttendanceReport,
} from "@/lib/store";
import { getInitials, exportToCSV } from "@/lib/utils";
import type { Batch, Student, AttendanceStatus, AttendanceReportEntry } from "@/lib/types";

export default function AttendancePage() {
    const [batches, setBatches] = useState<Batch[]>([]);
    const [selectedBatch, setSelectedBatch] = useState("");
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
    const [students, setStudents] = useState<Student[]>([]);
    const [records, setRecords] = useState<Record<string, AttendanceStatus>>({});
    const [saving, setSaving] = useState(false);

    // Report state
    const [reportBatch, setReportBatch] = useState("all");
    const [reportStartDate, setReportStartDate] = useState(() => {
        const d = new Date(); d.setDate(d.getDate() - 30);
        return d.toISOString().split("T")[0];
    });
    const [reportEndDate, setReportEndDate] = useState(new Date().toISOString().split("T")[0]);
    const [report, setReport] = useState<AttendanceReportEntry[]>([]);

    useEffect(() => {
        setBatches(getBatches());
    }, []);

    // Load students when batch/date changes
    useEffect(() => {
        if (!selectedBatch) { setStudents([]); setRecords({}); return; }
        const batchStudents = getBatchStudents(selectedBatch);
        setStudents(batchStudents);

        // Load existing attendance for this date
        const existing = getAttendance({ batchId: selectedBatch, date: selectedDate });
        const initialRecords: Record<string, AttendanceStatus> = {};
        batchStudents.forEach((s) => {
            const record = existing.find((a) => a.studentId === s.id);
            initialRecords[s.id] = record?.status || "present";
        });
        setRecords(initialRecords);
    }, [selectedBatch, selectedDate]);

    const toggleStatus = (studentId: string) => {
        setRecords((prev) => {
            const current = prev[studentId] || "present";
            const next: AttendanceStatus = current === "present" ? "absent" : current === "absent" ? "leave" : "present";
            return { ...prev, [studentId]: next };
        });
    };

    const markAllPresent = () => {
        const updated: Record<string, AttendanceStatus> = {};
        students.forEach((s) => { updated[s.id] = "present"; });
        setRecords(updated);
    };

    const markAllAbsent = () => {
        const updated: Record<string, AttendanceStatus> = {};
        students.forEach((s) => { updated[s.id] = "absent"; });
        setRecords(updated);
    };

    const handleSave = async () => {
        if (!selectedBatch) return;
        setSaving(true);
        try {
            const attendanceRecords = Object.entries(records).map(([studentId, status]) => ({ studentId, status }));
            markAttendance(selectedBatch, selectedDate, attendanceRecords);
            toast.success("Attendance saved successfully!");
        } finally {
            setSaving(false);
        }
    };

    // Load report
    const loadReport = () => {
        const r = getAttendanceReport(
            reportBatch === "all" ? undefined : reportBatch,
            reportStartDate,
            reportEndDate
        );
        setReport(r);
    };

    useEffect(() => { loadReport(); }, [reportBatch, reportStartDate, reportEndDate]);

    const handleExport = () => {
        if (report.length === 0) { toast.error("No data to export"); return; }
        exportToCSV(
            report.map((r) => ({
                "Student Name": r.studentName,
                "Total Classes": r.totalClasses,
                Present: r.present,
                Absent: r.absent,
                Leave: r.leave,
                "Percentage (%)": r.percentage,
            })),
            `attendance-report-${reportStartDate}-to-${reportEndDate}`
        );
        toast.success("CSV exported!");
    };

    const statusConfig = {
        present: { icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200", label: "Present" },
        absent: { icon: XCircle, color: "text-red-600", bg: "bg-red-50 border-red-200", label: "Absent" },
        leave: { icon: Clock, color: "text-amber-600", bg: "bg-amber-50 border-amber-200", label: "Leave" },
    };

    const presentCount = Object.values(records).filter((s) => s === "present").length;
    const absentCount = Object.values(records).filter((s) => s === "absent").length;
    const leaveCount = Object.values(records).filter((s) => s === "leave").length;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Attendance</h1>
                <p className="text-muted-foreground">Mark attendance and view reports</p>
            </div>

            <Tabs defaultValue="mark">
                <TabsList>
                    <TabsTrigger value="mark">Mark Attendance</TabsTrigger>
                    <TabsTrigger value="reports">Reports</TabsTrigger>
                </TabsList>

                {/* Mark Attendance Tab */}
                <TabsContent value="mark" className="space-y-4">
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex flex-col sm:flex-row gap-3">
                                <Select value={selectedBatch} onValueChange={setSelectedBatch}>
                                    <SelectTrigger className="w-full sm:w-[250px]">
                                        <SelectValue placeholder="Select Batch" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {batches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="w-full sm:w-[180px]" />
                                <div className="flex gap-2 ml-auto">
                                    <Button variant="outline" size="sm" onClick={markAllPresent}>All Present</Button>
                                    <Button variant="outline" size="sm" onClick={markAllAbsent}>All Absent</Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {selectedBatch && students.length > 0 && (
                        <>
                            {/* Summary */}
                            <div className="flex gap-4 text-sm">
                                <Badge variant="success" className="gap-1"><CheckCircle className="h-3 w-3" /> {presentCount} Present</Badge>
                                <Badge variant="danger" className="gap-1"><XCircle className="h-3 w-3" /> {absentCount} Absent</Badge>
                                <Badge variant="warning" className="gap-1"><Clock className="h-3 w-3" /> {leaveCount} Leave</Badge>
                            </div>

                            {/* Student list with toggles */}
                            <Card>
                                <CardContent className="p-0">
                                    <div className="divide-y">
                                        {students.map((student) => {
                                            const status = records[student.id] || "present";
                                            const config = statusConfig[status];
                                            const StatusIcon = config.icon;
                                            return (
                                                <div
                                                    key={student.id}
                                                    className="flex items-center justify-between p-4 hover:bg-accent/50 cursor-pointer transition-colors"
                                                    onClick={() => toggleStatus(student.id)}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <Avatar className="h-9 w-9">
                                                            <AvatarFallback className="bg-primary/10 text-primary text-sm">{getInitials(student.name)}</AvatarFallback>
                                                        </Avatar>
                                                        <div>
                                                            <div className="font-medium">{student.name}</div>
                                                            <div className="text-xs text-muted-foreground">{student.rollNumber}</div>
                                                        </div>
                                                    </div>
                                                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${config.bg}`}>
                                                        <StatusIcon className={`h-4 w-4 ${config.color}`} />
                                                        <span className={`text-sm font-medium ${config.color}`}>{config.label}</span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </CardContent>
                            </Card>

                            <div className="flex justify-end">
                                <Button onClick={handleSave} disabled={saving} className="gap-2">
                                    <Save className="h-4 w-4" />
                                    {saving ? "Saving..." : "Save Attendance"}
                                </Button>
                            </div>
                        </>
                    )}

                    {selectedBatch && students.length === 0 && (
                        <Card>
                            <CardContent className="p-12 text-center text-muted-foreground">
                                <Users className="h-12 w-12 mx-auto mb-4 opacity-30" />
                                <p>No students in this batch.</p>
                            </CardContent>
                        </Card>
                    )}

                    {!selectedBatch && (
                        <Card>
                            <CardContent className="p-12 text-center text-muted-foreground">
                                <Users className="h-12 w-12 mx-auto mb-4 opacity-30" />
                                <p>Select a batch to mark attendance.</p>
                            </CardContent>
                        </Card>
                    )}
                </TabsContent>

                {/* Reports Tab */}
                <TabsContent value="reports" className="space-y-4">
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex flex-col sm:flex-row gap-3">
                                <Select value={reportBatch} onValueChange={setReportBatch}>
                                    <SelectTrigger className="w-full sm:w-[250px]">
                                        <SelectValue placeholder="All Batches" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Batches</SelectItem>
                                        {batches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <Input type="date" value={reportStartDate} onChange={(e) => setReportStartDate(e.target.value)} className="w-full sm:w-[160px]" />
                                <Input type="date" value={reportEndDate} onChange={(e) => setReportEndDate(e.target.value)} className="w-full sm:w-[160px]" />
                                <Button variant="outline" className="gap-2 ml-auto" onClick={handleExport}>
                                    <Download className="h-4 w-4" /> Export CSV
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Student</TableHead>
                                        <TableHead className="text-center">Total</TableHead>
                                        <TableHead className="text-center">Present</TableHead>
                                        <TableHead className="text-center">Absent</TableHead>
                                        <TableHead className="text-center">Leave</TableHead>
                                        <TableHead className="text-center">%</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {report.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                                                No attendance data for the selected period.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        report.map((entry) => (
                                            <TableRow key={entry.studentId}>
                                                <TableCell className="font-medium">{entry.studentName}</TableCell>
                                                <TableCell className="text-center">{entry.totalClasses}</TableCell>
                                                <TableCell className="text-center text-emerald-600 font-medium">{entry.present}</TableCell>
                                                <TableCell className="text-center text-red-600 font-medium">{entry.absent}</TableCell>
                                                <TableCell className="text-center text-amber-600 font-medium">{entry.leave}</TableCell>
                                                <TableCell className="text-center">
                                                    <Badge variant={entry.percentage >= 85 ? "success" : entry.percentage >= 70 ? "warning" : "danger"}>
                                                        {entry.percentage}%
                                                    </Badge>
                                                </TableCell>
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
