// ============================================================
// Students Page - Student list with search, filters, CRUD
// ============================================================

import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
    Search, Plus, Eye, Pencil, Trash2, X, Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
    AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
    AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
    getStudents, getBatches, addStudent, updateStudent, deleteStudent, getPendingFees,
} from "@/lib/store";
import { getInitials, getSubjectBgColor } from "@/lib/utils";
import type { Student, Batch } from "@/lib/types";

export default function StudentsPage() {
    const navigate = useNavigate();
    const [students, setStudents] = useState<Student[]>([]);
    const [batches, setBatches] = useState<Batch[]>([]);
    const [search, setSearch] = useState("");
    const [batchFilter, setBatchFilter] = useState("all");
    const [feeFilter, setFeeFilter] = useState<"all" | "paid" | "pending">("all");
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingStudent, setEditingStudent] = useState<Student | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [pendingStudentIds, setPendingStudentIds] = useState<Set<string>>(new Set());

    // Form state
    const [form, setForm] = useState({
        name: "", email: "", phone: "", parentName: "", parentPhone: "",
        address: "", batchIds: [] as string[], feePlan: "monthly" as "monthly" | "quarterly" | "annual",
    });

    const refreshData = () => {
        const s = getStudents();
        setStudents(s);
        setBatches(getBatches());
        const pending = getPendingFees();
        setPendingStudentIds(new Set(pending.map((p) => p.studentId)));
    };

    useEffect(() => { refreshData(); }, []);

    const filteredStudents = useMemo(() => {
        let result = [...students];
        if (search) {
            const q = search.toLowerCase();
            result = result.filter(
                (s) => s.name.toLowerCase().includes(q) || s.rollNumber.toLowerCase().includes(q) || s.phone.includes(q)
            );
        }
        if (batchFilter && batchFilter !== "all") {
            result = result.filter((s) => s.batchIds.includes(batchFilter));
        }
        if (feeFilter !== "all") {
            if (feeFilter === "pending") {
                result = result.filter((s) => pendingStudentIds.has(s.id));
            } else {
                result = result.filter((s) => !pendingStudentIds.has(s.id));
            }
        }
        return result;
    }, [students, search, batchFilter, feeFilter, pendingStudentIds]);

    const openAddDialog = () => {
        setEditingStudent(null);
        setForm({ name: "", email: "", phone: "", parentName: "", parentPhone: "", address: "", batchIds: [], feePlan: "monthly" });
        setDialogOpen(true);
    };

    const openEditDialog = (student: Student) => {
        setEditingStudent(student);
        setForm({
            name: student.name, email: student.email, phone: student.phone,
            parentName: student.parentName, parentPhone: student.parentPhone,
            address: student.address, batchIds: [...student.batchIds], feePlan: student.feePlan,
        });
        setDialogOpen(true);
    };

    const handleSave = () => {
        if (!form.name.trim()) { toast.error("Name is required"); return; }
        if (!form.phone.trim()) { toast.error("Phone is required"); return; }

        if (editingStudent) {
            updateStudent(editingStudent.id, form);
            toast.success("Student updated successfully");
        } else {
            addStudent({ ...form, joinedDate: new Date().toISOString() });
            toast.success("Student added successfully");
        }
        setDialogOpen(false);
        refreshData();
    };

    const handleDelete = () => {
        if (deleteId) {
            deleteStudent(deleteId);
            toast.success("Student deleted");
            setDeleteId(null);
            refreshData();
        }
    };

    const toggleBatch = (batchId: string) => {
        setForm((prev) => ({
            ...prev,
            batchIds: prev.batchIds.includes(batchId)
                ? prev.batchIds.filter((id) => id !== batchId)
                : [...prev.batchIds, batchId],
        }));
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Students</h1>
                    <p className="text-muted-foreground">{students.length} total students enrolled</p>
                </div>
                <Button onClick={openAddDialog}>
                    <Plus className="h-4 w-4 mr-2" /> Add Student
                </Button>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input placeholder="Search by name, roll number, or phone..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
                        </div>
                        <Select value={batchFilter} onValueChange={setBatchFilter}>
                            <SelectTrigger className="w-full sm:w-[180px]">
                                <SelectValue placeholder="All Batches" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Batches</SelectItem>
                                {batches.map((b) => (
                                    <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select value={feeFilter} onValueChange={(v) => setFeeFilter(v as "all" | "paid" | "pending")}>
                            <SelectTrigger className="w-full sm:w-[150px]">
                                <SelectValue placeholder="Fee Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="paid">Paid</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Table */}
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Student</TableHead>
                                <TableHead className="hidden md:table-cell">Roll No.</TableHead>
                                <TableHead className="hidden lg:table-cell">Batches</TableHead>
                                <TableHead className="hidden sm:table-cell">Phone</TableHead>
                                <TableHead>Fee Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredStudents.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                                        No students found. Try adjusting your filters.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredStudents.map((student) => {
                                    const studentBatches = batches.filter((b) => student.batchIds.includes(b.id));
                                    const isPending = pendingStudentIds.has(student.id);
                                    return (
                                        <TableRow key={student.id} className="cursor-pointer" onClick={() => navigate(`/students/${student.id}`)}>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="h-9 w-9">
                                                        <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                                                            {getInitials(student.name)}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <div className="font-medium">{student.name}</div>
                                                        <div className="text-xs text-muted-foreground md:hidden">{student.rollNumber}</div>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="hidden md:table-cell font-mono text-sm">{student.rollNumber}</TableCell>
                                            <TableCell className="hidden lg:table-cell">
                                                <div className="flex flex-wrap gap-1">
                                                    {studentBatches.slice(0, 2).map((b) => (
                                                        <span key={b.id} className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${getSubjectBgColor(b.subject)}`}>
                                                            {b.subject.slice(0, 4)}
                                                        </span>
                                                    ))}
                                                    {studentBatches.length > 2 && (
                                                        <span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                                                            +{studentBatches.length - 2}
                                                        </span>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="hidden sm:table-cell text-sm">{student.phone}</TableCell>
                                            <TableCell>
                                                <Badge variant={isPending ? "warning" : "success"}>
                                                    {isPending ? "Pending" : "Paid"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate(`/students/${student.id}`)}>
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEditDialog(student)}>
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setDeleteId(student.id)}>
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Add/Edit Dialog */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{editingStudent ? "Edit Student" : "Add New Student"}</DialogTitle>
                        <DialogDescription>
                            {editingStudent ? "Update student information below." : "Fill in the student details below."}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Full Name *</Label>
                                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Aarav Sharma" />
                            </div>
                            <div className="space-y-2">
                                <Label>Email</Label>
                                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="aarav@gmail.com" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Phone *</Label>
                                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91-9876543210" />
                            </div>
                            <div className="space-y-2">
                                <Label>Fee Plan</Label>
                                <Select value={form.feePlan} onValueChange={(v) => setForm({ ...form, feePlan: v as "monthly" | "quarterly" | "annual" })}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="monthly">Monthly</SelectItem>
                                        <SelectItem value="quarterly">Quarterly</SelectItem>
                                        <SelectItem value="annual">Annual</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Parent Name</Label>
                                <Input value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} placeholder="Rajesh Sharma" />
                            </div>
                            <div className="space-y-2">
                                <Label>Parent Phone</Label>
                                <Input value={form.parentPhone} onChange={(e) => setForm({ ...form, parentPhone: e.target.value })} placeholder="+91-9876543211" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Address</Label>
                            <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="12, MG Road, Indore" />
                        </div>
                        <div className="space-y-2">
                            <Label>Assign Batches</Label>
                            <div className="flex flex-wrap gap-2 p-3 border rounded-md min-h-[44px]">
                                {batches.map((batch) => {
                                    const selected = form.batchIds.includes(batch.id);
                                    return (
                                        <button
                                            key={batch.id}
                                            type="button"
                                            onClick={() => toggleBatch(batch.id)}
                                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-colors ${selected
                                                    ? "bg-primary text-primary-foreground"
                                                    : "bg-muted text-muted-foreground hover:bg-accent"
                                                }`}
                                        >
                                            {batch.name}
                                            {selected && <X className="h-3 w-3" />}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleSave}>{editingStudent ? "Update" : "Add Student"}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Student?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will remove the student from all batches. This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
