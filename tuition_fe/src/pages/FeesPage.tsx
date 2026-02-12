// ============================================================
// Fees Page - Record payments, view pending, payment reports
// ============================================================

import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import {
    IndianRupee, Download, Plus, Search, AlertTriangle, CheckCircle2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
    getStudents, getBatches, getPayments, recordPayment, getPendingFees,
} from "@/lib/store";
import {
    formatCurrency, formatDate, exportToCSV, getDaysOverdue,
} from "@/lib/utils";
import type { Student, Payment, PendingFee } from "@/lib/types";

export default function FeesPage() {
    const [students, setStudents] = useState<Student[]>([]);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [pendingFees, setPendingFees] = useState<PendingFee[]>([]);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [search, setSearch] = useState("");

    // Form state
    const [form, setForm] = useState({
        studentId: "", amount: "", method: "cash" as "cash" | "upi" | "bank" | "card", notes: "",
    });

    const refresh = () => {
        setStudents(getStudents());
        setPayments(getPayments());
        setPendingFees(getPendingFees());
    };

    useEffect(() => { refresh(); }, []);

    // Stats
    const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);
    const totalPending = pendingFees.reduce((sum, p) => sum + p.amountDue, 0);
    const overdueCount = pendingFees.filter((p) => getDaysOverdue(p.dueDate) > 0).length;

    const handleRecordPayment = () => {
        if (!form.studentId) { toast.error("Select a student"); return; }
        if (!form.amount || parseFloat(form.amount) <= 0) { toast.error("Enter a valid amount"); return; }

        const student = students.find((s) => s.id === form.studentId);
        recordPayment({
            studentId: form.studentId,
            amount: parseFloat(form.amount),
            method: form.method,
            date: new Date().toISOString(),
            notes: form.notes,
        });

        toast.success("Payment recorded successfully!");
        setDialogOpen(false);
        setForm({ studentId: "", amount: "", method: "cash", notes: "" });
        refresh();
    };

    const filteredPayments = payments.filter((p) =>
        !search || p.studentName.toLowerCase().includes(search.toLowerCase()) || p.receiptNumber.toLowerCase().includes(search.toLowerCase())
    );

    const handleExportPayments = () => {
        exportToCSV(
            filteredPayments.map((p) => ({
                Date: formatDate(p.date),
                Student: p.studentName,
                Amount: p.amount,
                Method: p.method,
                Receipt: p.receiptNumber,
                Notes: p.notes || "",
            })),
            "payment-records"
        );
        toast.success("Payment records exported!");
    };

    const handleExportPending = () => {
        exportToCSV(
            pendingFees.map((p) => ({
                Student: p.studentName,
                "Amount (₹)": p.amountDue,
                "Due Date": formatDate(p.dueDate),
                "Days Overdue": getDaysOverdue(p.dueDate),
            })),
            "pending-fees"
        );
        toast.success("Pending fees exported!");
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Fees Management</h1>
                    <p className="text-muted-foreground">Track payments and manage fee collections</p>
                </div>
                <Button onClick={() => setDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" /> Record Payment
                </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Total Collected</p>
                                <p className="text-2xl font-bold text-emerald-600">{formatCurrency(totalCollected)}</p>
                            </div>
                            <div className="bg-emerald-50 p-3 rounded-xl">
                                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Pending Fees</p>
                                <p className="text-2xl font-bold text-amber-600">{formatCurrency(totalPending)}</p>
                            </div>
                            <div className="bg-amber-50 p-3 rounded-xl">
                                <IndianRupee className="h-5 w-5 text-amber-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Overdue</p>
                                <p className="text-2xl font-bold text-red-600">{overdueCount} students</p>
                            </div>
                            <div className="bg-red-50 p-3 rounded-xl">
                                <AlertTriangle className="h-5 w-5 text-red-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="payments">
                <TabsList>
                    <TabsTrigger value="payments">Payment History ({payments.length})</TabsTrigger>
                    <TabsTrigger value="pending">Pending ({pendingFees.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="payments" className="space-y-4">
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex gap-3">
                                <div className="relative flex-1">
                                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input placeholder="Search by student name or receipt..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
                                </div>
                                <Button variant="outline" onClick={handleExportPayments}><Download className="h-4 w-4 mr-2" /> Export</Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Student</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead className="hidden sm:table-cell">Method</TableHead>
                                        <TableHead className="hidden md:table-cell">Receipt</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredPayments.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">No payments found.</TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredPayments.slice(0, 50).map((payment) => (
                                            <TableRow key={payment.id}>
                                                <TableCell className="text-sm">{formatDate(payment.date)}</TableCell>
                                                <TableCell className="font-medium">{payment.studentName}</TableCell>
                                                <TableCell className="font-medium text-emerald-600">{formatCurrency(payment.amount)}</TableCell>
                                                <TableCell className="hidden sm:table-cell">
                                                    <Badge variant="outline" className="capitalize">{payment.method.replace("_", " ")}</Badge>
                                                </TableCell>
                                                <TableCell className="hidden md:table-cell font-mono text-sm">{payment.receiptNumber}</TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="pending" className="space-y-4">
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex justify-end">
                                <Button variant="outline" onClick={handleExportPending}><Download className="h-4 w-4 mr-2" /> Export Pending</Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Student</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Due Date</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {pendingFees.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={4} className="text-center py-12 text-muted-foreground">No pending fees! 🎉</TableCell>
                                        </TableRow>
                                    ) : (
                                        pendingFees.map((fee) => {
                                            const overdue = getDaysOverdue(fee.dueDate);
                                            return (
                                                <TableRow key={fee.studentId}>
                                                    <TableCell className="font-medium">{fee.studentName}</TableCell>
                                                    <TableCell className="font-medium text-amber-600">{formatCurrency(fee.amountDue)}</TableCell>
                                                    <TableCell>{formatDate(fee.dueDate)}</TableCell>
                                                    <TableCell>
                                                        <Badge variant={overdue > 0 ? "danger" : "warning"}>
                                                            {overdue > 0 ? `${overdue} days overdue` : "Due soon"}
                                                        </Badge>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Record Payment Dialog */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Record Payment</DialogTitle>
                        <DialogDescription>Enter payment details below.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Student *</Label>
                            <Select value={form.studentId} onValueChange={(v) => setForm({ ...form, studentId: v })}>
                                <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                                <SelectContent>
                                    {students.map((s) => <SelectItem key={s.id} value={s.id}>{s.name} ({s.rollNumber})</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Amount (₹) *</Label>
                                <Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="3000" />
                            </div>
                            <div className="space-y-2">
                                <Label>Method</Label>
                                <Select value={form.method} onValueChange={(v) => setForm({ ...form, method: v as typeof form.method })}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="cash">Cash</SelectItem>
                                        <SelectItem value="upi">UPI</SelectItem>
                                        <SelectItem value="bank">Bank Transfer</SelectItem>
                                        <SelectItem value="card">Card</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Notes</Label>
                            <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Monthly fee for January 2025" />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleRecordPayment}>Record Payment</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
