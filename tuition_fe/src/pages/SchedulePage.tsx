// ============================================================
// Schedule Page - Weekly timetable view for all batches
// ============================================================

import React, { useState, useEffect, useMemo } from "react";
import { Clock, MapPin, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getBatches } from "@/lib/store";
import { getSubjectBgColor, cn } from "@/lib/utils";
import type { Batch, DayOfWeek } from "@/lib/types";

const DAYS: DayOfWeek[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// Map to get consistent colors for each batch
const BATCH_COLORS = [
    "border-l-blue-500 bg-blue-50/50",
    "border-l-emerald-500 bg-emerald-50/50",
    "border-l-amber-500 bg-amber-50/50",
    "border-l-purple-500 bg-purple-50/50",
    "border-l-red-500 bg-red-50/50",
    "border-l-cyan-500 bg-cyan-50/50",
    "border-l-pink-500 bg-pink-50/50",
    "border-l-orange-500 bg-orange-50/50",
    "border-l-indigo-500 bg-indigo-50/50",
    "border-l-teal-500 bg-teal-50/50",
    "border-l-lime-500 bg-lime-50/50",
    "border-l-rose-500 bg-rose-50/50",
];

interface ScheduleSlotWithBatch {
    batch: Batch;
    startTime: string;
    endTime: string;
    colorClass: string;
}

export default function SchedulePage() {
    const [batches, setBatches] = useState<Batch[]>([]);
    const todayIndex = new Date().getDay(); // 0 = Sunday
    const todayName = DAYS[(todayIndex + 6) % 7]; // Convert to Monday-based

    useEffect(() => {
        setBatches(getBatches());
    }, []);

    // Build schedule grid
    const scheduleByDay = useMemo(() => {
        const grid: Record<string, ScheduleSlotWithBatch[]> = {};
        DAYS.forEach((day) => { grid[day] = []; });

        batches.forEach((batch, idx) => {
            batch.schedule.forEach((slot) => {
                grid[slot.day].push({
                    batch,
                    startTime: slot.startTime,
                    endTime: slot.endTime,
                    colorClass: BATCH_COLORS[idx % BATCH_COLORS.length],
                });
            });
        });

        // Sort each day by start time
        Object.keys(grid).forEach((day) => {
            grid[day].sort((a, b) => a.startTime.localeCompare(b.startTime));
        });

        return grid;
    }, [batches]);

    // Count total sessions
    const totalSessions = Object.values(scheduleByDay).reduce((sum, day) => sum + day.length, 0);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Weekly Schedule</h1>
                <p className="text-muted-foreground">{batches.length} batches · {totalSessions} sessions/week</p>
            </div>

            {/* Schedule grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {DAYS.map((day) => {
                    const slots = scheduleByDay[day];
                    const isToday = day === todayName;
                    return (
                        <Card
                            key={day}
                            className={cn(
                                "transition-shadow",
                                isToday && "ring-2 ring-primary shadow-md"
                            )}
                        >
                            <CardHeader className="pb-3 py-4">
                                <CardTitle className="flex items-center justify-between text-base">
                                    {day}
                                    {isToday && (
                                        <Badge className="bg-primary text-primary-foreground text-xs">Today</Badge>
                                    )}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2 pt-0">
                                {slots.length === 0 ? (
                                    <p className="text-sm text-muted-foreground text-center py-4">No classes</p>
                                ) : (
                                    slots.map((slot, idx) => (
                                        <div
                                            key={`${slot.batch.id}-${idx}`}
                                            className={`border-l-4 rounded-lg p-3 ${slot.colorClass}`}
                                        >
                                            <div className="flex items-start justify-between">
                                                <h4 className="font-medium text-sm">{slot.batch.name}</h4>
                                                <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-medium ${getSubjectBgColor(slot.batch.subject)}`}>
                                                    {slot.batch.subject.slice(0, 4)}
                                                </span>
                                            </div>
                                            <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                                                <span className="flex items-center gap-1">
                                                    <Clock className="h-3 w-3" /> {slot.startTime} - {slot.endTime}
                                                </span>
                                            </div>
                                            <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                                                {slot.batch.room && (
                                                    <span className="flex items-center gap-1">
                                                        <MapPin className="h-3 w-3" /> {slot.batch.room}
                                                    </span>
                                                )}
                                                <span className="flex items-center gap-1">
                                                    <Users className="h-3 w-3" /> {slot.batch.studentCount}
                                                </span>
                                            </div>
                                            <div className="mt-1 text-xs text-muted-foreground">
                                                {slot.batch.teacherName}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
