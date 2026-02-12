// ============================================================
// Batches Page - Card grid with add/edit batch dialog
// ============================================================

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Users, Clock, MapPin, ChevronRight, X } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { getBatches, getTeachers, addBatch, updateBatch } from "@/lib/store";
import { getSubjectColor, getSubjectBgColor, cn } from "@/lib/utils";
import type { Batch, Teacher, ScheduleSlot, DayOfWeek } from "@/lib/types";

const DAYS: DayOfWeek[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const SUBJECTS = ["Mathematics", "Physics", "Chemistry", "Biology", "English", "Computer Science"];
const LEVELS = ["Class 10", "Class 11", "Class 12", "JEE Mains", "JEE Advanced", "NEET", "All Levels"];

export default function BatchesPage() {
    const navigate = useNavigate();
    const [batches, setBatches] = useState<Batch[]>([]);
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingBatch, setEditingBatch] = useState<Batch | null>(null);

    const [form, setForm] = useState({
        name: "", subject: "Mathematics", level: "Class 10",
        teacherId: "", room: "", maxCapacity: 30, feeAmount: 3000,
        schedule: [] as ScheduleSlot[],
    });
    const [scheduleDay, setScheduleDay] = useState<DayOfWeek>("Monday");
    const [scheduleStart, setScheduleStart] = useState("09:00");
    const [scheduleEnd, setScheduleEnd] = useState("10:30");

    const refresh = () => {
        setBatches(getBatches());
        setTeachers(getTeachers());
    };

    useEffect(() => { refresh(); }, []);

    const openAddDialog = () => {
        setEditingBatch(null);
        setForm({ name: "", subject: "Mathematics", level: "Class 10", teacherId: teachers[0]?.id || "", room: "", maxCapacity: 30, feeAmount: 3000, schedule: [] });
        setDialogOpen(true);
    };

    const openEditDialog = (batch: Batch) => {
        setEditingBatch(batch);
        setForm({
            name: batch.name, subject: batch.subject, level: batch.level,
            teacherId: batch.teacherId, room: batch.room || "", maxCapacity: batch.maxCapacity,
            feeAmount: batch.feeAmount, schedule: [...batch.schedule],
        });
        setDialogOpen(true);
    };

    const addScheduleSlot = () => {
        if (form.schedule.some((s) => s.day === scheduleDay && s.startTime === scheduleStart)) {
            toast.error("This time slot already exists");
            return;
        }
        setForm({
            ...form,
            schedule: [...form.schedule, { day: scheduleDay, startTime: scheduleStart, endTime: scheduleEnd }],
        });
    };

    const removeScheduleSlot = (index: number) => {
        setForm({ ...form, schedule: form.schedule.filter((_, i) => i !== index) });
    };

    const handleSave = () => {
        if (!form.name.trim()) { toast.error("Batch name is required"); return; }
        if (form.schedule.length === 0) { toast.error("Add at least one schedule slot"); return; }

        const teacher = teachers.find((t) => t.id === form.teacherId);
        const data = {
            ...form,
            teacherName: teacher?.name || "TBD",
        };

        if (editingBatch) {
            updateBatch(editingBatch.id, data);
            toast.success("Batch updated");
        } else {
            addBatch(data);
            toast.success("Batch created");
        }
        setDialogOpen(false);
        refresh();
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Batches</h1>
                    <p className="text-muted-foreground">{batches.length} active batches</p>
                </div>
                <Button onClick={openAddDialog}>
                    <Plus className="h-4 w-4 mr-2" /> Add Batch
                </Button>
            </div>

            {/* Batch Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {batches.map((batch) => {
                    const capacityPct = Math.round((batch.studentCount / batch.maxCapacity) * 100);
                    return (
                        <Card
                            key={batch.id}
                            className={`cursor-pointer hover:shadow-md transition-all border-l-4 ${getSubjectColor(batch.subject).replace("bg-", "border-")}`}
                            onClick={() => navigate(`/batches/${batch.id}`)}
                        >
                            <CardContent className="p-5">
                                <div className="flex items-start justify-between mb-3">
                                    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${getSubjectBgColor(batch.subject)}`}>
                                        {batch.subject}
                                    </span>
                                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                </div>
                                <h3 className="font-semibold text-lg mb-1">{batch.name}</h3>
                                <p className="text-sm text-muted-foreground mb-3">{batch.level} · {batch.teacherName}</p>

                                <div className="space-y-2 text-sm">
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Clock className="h-3.5 w-3.5" />
                                        {batch.schedule.map((s) => `${s.day.slice(0, 3)} ${s.startTime}`).join(", ")}
                                    </div>
                                    {batch.room && (
                                        <div className="flex items-center gap-2 text-muted-foreground">
                                            <MapPin className="h-3.5 w-3.5" /> {batch.room}
                                        </div>
                                    )}
                                    <div className="flex items-center gap-2">
                                        <Users className="h-3.5 w-3.5 text-muted-foreground" />
                                        <span>{batch.studentCount}/{batch.maxCapacity} students</span>
                                    </div>
                                </div>

                                {/* Capacity bar */}
                                <div className="mt-3">
                                    <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden">
                                        <div
                                            className={cn("h-full rounded-full transition-all", capacityPct > 90 ? "bg-red-500" : capacityPct > 70 ? "bg-amber-500" : "bg-emerald-500")}
                                            style={{ width: `${Math.min(capacityPct, 100)}%` }}
                                        />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {/* Add/Edit Dialog */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{editingBatch ? "Edit Batch" : "Add New Batch"}</DialogTitle>
                        <DialogDescription>Configure batch details and schedule below.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Batch Name *</Label>
                            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Math-JEE-Morning" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Subject</Label>
                                <Select value={form.subject} onValueChange={(v) => setForm({ ...form, subject: v })}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>{SUBJECTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Level</Label>
                                <Select value={form.level} onValueChange={(v) => setForm({ ...form, level: v })}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>{LEVELS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Teacher</Label>
                                <Select value={form.teacherId} onValueChange={(v) => setForm({ ...form, teacherId: v })}>
                                    <SelectTrigger><SelectValue placeholder="Select teacher" /></SelectTrigger>
                                    <SelectContent>{teachers.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Room</Label>
                                <Input value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} placeholder="Room A1" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Max Capacity</Label>
                                <Input type="number" value={form.maxCapacity} onChange={(e) => setForm({ ...form, maxCapacity: parseInt(e.target.value) || 0 })} />
                            </div>
                            <div className="space-y-2">
                                <Label>Fee Amount (₹/month)</Label>
                                <Input type="number" value={form.feeAmount} onChange={(e) => setForm({ ...form, feeAmount: parseInt(e.target.value) || 0 })} />
                            </div>
                        </div>

                        {/* Schedule builder */}
                        <div className="space-y-2">
                            <Label>Schedule *</Label>
                            <div className="flex gap-2">
                                <Select value={scheduleDay} onValueChange={(v) => setScheduleDay(v as DayOfWeek)}>
                                    <SelectTrigger className="w-[120px]"><SelectValue /></SelectTrigger>
                                    <SelectContent>{DAYS.map((d) => <SelectItem key={d} value={d}>{d.slice(0, 3)}</SelectItem>)}</SelectContent>
                                </Select>
                                <Input type="time" value={scheduleStart} onChange={(e) => setScheduleStart(e.target.value)} className="w-[110px]" />
                                <Input type="time" value={scheduleEnd} onChange={(e) => setScheduleEnd(e.target.value)} className="w-[110px]" />
                                <Button type="button" variant="outline" size="sm" onClick={addScheduleSlot}>Add</Button>
                            </div>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {form.schedule.map((slot, i) => (
                                    <Badge key={i} variant="secondary" className="gap-1">
                                        {slot.day.slice(0, 3)} {slot.startTime}-{slot.endTime}
                                        <button onClick={() => removeScheduleSlot(i)}><X className="h-3 w-3" /></button>
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleSave}>{editingBatch ? "Update" : "Create Batch"}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
