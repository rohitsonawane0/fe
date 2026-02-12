// ============================================================
// Batch Detail Page - Student roster, schedule, attendance stats
// ============================================================

import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Users, Clock, MapPin, UserPlus, UserMinus } from "lucide-react";
import {
    PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip,
} from "recharts";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
    getBatch, getBatchStudents, getStudents, getAttendance, updateStudent,
} from "@/lib/store";
import { getInitials, getSubjectBgColor, formatCurrency } from "@/lib/utils";
import type { Batch, Student, AttendanceRecord } from "@/lib/types";

export default function BatchDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [batch, setBatch] = useState<Batch | null>(null);
    const [batchStudents, setBatchStudents] = useState<Student[]>([]);
    const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
    const [addStudentOpen, setAddStudentOpen] = useState(false);
    const [availableStudents, setAvailableStudents] = useState<Student[]>([]);

    const refresh = () => {
        if (!id) return;
        const b = getBatch(id);
        if (!b) { navigate("/batches"); return; }
        setBatch(b);
        setBatchStudents(getBatchStudents(id));
        setAttendance(getAttendance({ batchId: id }));
    };

    useEffect(() => { refresh(); }, [id]);

    if (!batch) return null;

    // Attendance pie chart data
    const presentCount = attendance.filter((a) => a.status === "present").length;
    const absentCount = attendance.filter((a) => a.status === "absent").length;
    const leaveCount = attendance.filter((a) => a.status === "leave").length;
    const pieData = [
        { name: "Present", value: presentCount, color: "#10B981" },
        { name: "Absent", value: absentCount, color: "#EF4444" },
        { name: "Leave", value: leaveCount, color: "#F59E0B" },
    ].filter((d) => d.value > 0);

    const openAddStudent = () => {
        const allStudents = getStudents();
        setAvailableStudents(allStudents.filter((s) => !s.batchIds.includes(batch.id)));
        setAddStudentOpen(true);
    };

    const handleAddStudent = (studentId: string) => {
        const student = getStudents().find((s) => s.id === studentId);
        if (student) {
            updateStudent(studentId, { batchIds: [...student.batchIds, batch.id] });
            toast.success(`${student.name} added to batch`);
            refresh();
            setAvailableStudents((prev) => prev.filter((s) => s.id !== studentId));
        }
    };

    const handleRemoveStudent = (studentId: string) => {
        const student = getStudents().find((s) => s.id === studentId);
        if (student) {
            updateStudent(studentId, { batchIds: student.batchIds.filter((bid) => bid !== batch.id) });
            toast.success(`${student.name} removed from batch`);
            refresh();
        }
    };

    return (
        <div className="space-y-6">
            <Button variant="ghost" onClick={() => navigate("/batches")} className="gap-2">
                <ArrowLeft className="h-4 w-4" /> Back to Batches
            </Button>

            {/* Batch Header */}
            <Card>
                <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-sm font-medium ${getSubjectBgColor(batch.subject)}`}>
                                    {batch.subject}
                                </span>
                                <Badge variant="outline">{batch.level}</Badge>
                            </div>
                            <h1 className="text-2xl font-bold">{batch.name}</h1>
                            <p className="text-muted-foreground mt-1">Teacher: {batch.teacherName}</p>
                        </div>
                        <div className="flex gap-4 text-sm">
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Users className="h-4 w-4" /> {batch.studentCount}/{batch.maxCapacity}
                            </div>
                            {batch.room && (
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <MapPin className="h-4 w-4" /> {batch.room}
                                </div>
                            )}
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Clock className="h-4 w-4" /> {batch.schedule.length} sessions/week
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-4">
                        {batch.schedule.map((slot, i) => (
                            <Badge key={i} variant="secondary">
                                {slot.day.slice(0, 3)} {slot.startTime} - {slot.endTime}
                            </Badge>
                        ))}
                    </div>
                    <div className="mt-3 text-sm font-medium">
                        Fee: {formatCurrency(batch.feeAmount)}/month
                    </div>
                </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs defaultValue="students">
                <TabsList>
                    <TabsTrigger value="students">Students ({batchStudents.length})</TabsTrigger>
                    <TabsTrigger value="attendance">Attendance Stats</TabsTrigger>
                </TabsList>

                <TabsContent value="students">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between py-4">
                            <CardTitle className="text-lg">Student Roster</CardTitle>
                            <Button size="sm" onClick={openAddStudent}>
                                <UserPlus className="h-4 w-4 mr-2" /> Add Student
                            </Button>
                        </CardHeader>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Student</TableHead>
                                        <TableHead className="hidden sm:table-cell">Roll No.</TableHead>
                                        <TableHead className="hidden sm:table-cell">Phone</TableHead>
                                        <TableHead className="text-right">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {batchStudents.map((student) => (
                                        <TableRow key={student.id}>
                                            <TableCell>
                                                <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate(`/students/${student.id}`)}>
                                                    <Avatar className="h-8 w-8">
                                                        <AvatarFallback className="bg-primary/10 text-primary text-xs">{getInitials(student.name)}</AvatarFallback>
                                                    </Avatar>
                                                    <span className="font-medium">{student.name}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="hidden sm:table-cell font-mono text-sm">{student.rollNumber}</TableCell>
                                            <TableCell className="hidden sm:table-cell text-sm">{student.phone}</TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleRemoveStudent(student.id)}>
                                                    <UserMinus className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="attendance">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Attendance Overview</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {pieData.length > 0 ? (
                                <div className="h-[300px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie data={pieData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name, percent = 0 }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                                                {pieData.map((entry, index) => (<Cell key={index} fill={entry.color} />))}
                                            </Pie>
                                            <Tooltip />
                                            <Legend />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <p className="text-center text-muted-foreground py-12">No attendance data available.</p>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Add Student Dialog */}
            <Dialog open={addStudentOpen} onOpenChange={setAddStudentOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Student to {batch.name}</DialogTitle>
                        <DialogDescription>Select students to add to this batch.</DialogDescription>
                    </DialogHeader>
                    <div className="max-h-[300px] overflow-y-auto space-y-1">
                        {availableStudents.length === 0 ? (
                            <p className="text-center text-muted-foreground py-8">All students are already in this batch.</p>
                        ) : (
                            availableStudents.map((student) => (
                                <div key={student.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-accent">
                                    <div className="flex items-center gap-3">
                                        <Avatar className="h-8 w-8">
                                            <AvatarFallback className="bg-primary/10 text-primary text-xs">{getInitials(student.name)}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <div className="font-medium text-sm">{student.name}</div>
                                            <div className="text-xs text-muted-foreground">{student.rollNumber}</div>
                                        </div>
                                    </div>
                                    <Button size="sm" variant="outline" onClick={() => handleAddStudent(student.id)}>
                                        <UserPlus className="h-3 w-3 mr-1" /> Add
                                    </Button>
                                </div>
                            ))
                        )}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setAddStudentOpen(false)}>Done</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
