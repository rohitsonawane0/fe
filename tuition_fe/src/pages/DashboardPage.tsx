// ============================================================
// Dashboard Page - KPI cards, charts, and quick actions
// ============================================================

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Users,
    BookOpen,
    IndianRupee,
    CalendarCheck,
    UserPlus,
    ClipboardCheck,
    CreditCard,
    Clock,
    TrendingUp,
    TrendingDown,
    ArrowUpRight,
} from "lucide-react";
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getDashboardStats } from "@/lib/store";
import { formatCurrency } from "@/lib/utils";
import type { DashboardStats } from "@/lib/types";

const CHART_COLORS = [
    "#2E75B5", "#10B981", "#F59E0B", "#8B5CF6",
    "#EF4444", "#06B6D4", "#EC4899", "#14B8A6",
    "#F97316", "#6366F1", "#84CC16", "#D946EF",
];

export default function DashboardPage() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        setStats(getDashboardStats());
    }, []);

    if (!stats) return null;

    const kpiCards = [
        {
            title: "Total Students",
            value: stats.totalStudents.toString(),
            icon: Users,
            change: "+12%",
            changeType: "up" as const,
            color: "text-blue-600",
            bgColor: "bg-blue-50",
        },
        {
            title: "Active Batches",
            value: stats.activeBatches.toString(),
            icon: BookOpen,
            change: "+2",
            changeType: "up" as const,
            color: "text-emerald-600",
            bgColor: "bg-emerald-50",
        },
        {
            title: "Pending Fees",
            value: formatCurrency(stats.pendingFees),
            icon: IndianRupee,
            change: "-8%",
            changeType: "down" as const,
            color: "text-amber-600",
            bgColor: "bg-amber-50",
        },
        {
            title: "Attendance Today",
            value: `${stats.attendanceToday}%`,
            icon: CalendarCheck,
            change: "+3%",
            changeType: "up" as const,
            color: "text-purple-600",
            bgColor: "bg-purple-50",
        },
    ];

    const quickActions = [
        { label: "Add New Student", icon: UserPlus, path: "/students", color: "bg-blue-500 hover:bg-blue-600" },
        { label: "Mark Attendance", icon: ClipboardCheck, path: "/attendance", color: "bg-emerald-500 hover:bg-emerald-600" },
        { label: "Record Payment", icon: CreditCard, path: "/fees", color: "bg-amber-500 hover:bg-amber-600" },
        { label: "View Schedule", icon: Clock, path: "/schedule", color: "bg-purple-500 hover:bg-purple-600" },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
                <p className="text-muted-foreground">Welcome back! Here's what's happening today.</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {kpiCards.map((card) => (
                    <Card key={card.title} className="overflow-hidden hover:shadow-md transition-shadow">
                        <CardContent className="p-6">
                            <div className="flex items-start justify-between">
                                <div className="space-y-2">
                                    <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                                    <p className="text-2xl font-bold">{card.value}</p>
                                    <div className="flex items-center gap-1">
                                        {card.changeType === "up" ? (
                                            <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                                        ) : (
                                            <TrendingDown className="h-3.5 w-3.5 text-emerald-500" />
                                        )}
                                        <span className="text-xs font-medium text-emerald-600">{card.change}</span>
                                        <span className="text-xs text-muted-foreground">vs last month</span>
                                    </div>
                                </div>
                                <div className={`${card.bgColor} ${card.color} p-3 rounded-xl`}>
                                    <card.icon className="h-5 w-5" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Revenue Trend */}
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg font-semibold">Monthly Revenue</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={stats.revenueChart}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                    <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#888" />
                                    <YAxis tick={{ fontSize: 12 }} stroke="#888" tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                                    <Tooltip
                                        formatter={(value: number | undefined) => [formatCurrency(value ?? 0), "Revenue"]}
                                        contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb" }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="amount"
                                        stroke="#2E75B5"
                                        strokeWidth={3}
                                        dot={{ fill: "#2E75B5", r: 5 }}
                                        activeDot={{ r: 7 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Batch Distribution */}
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg font-semibold">Students by Batch</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={stats.batchDistribution} layout="vertical" margin={{ left: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                                    <XAxis type="number" tick={{ fontSize: 12 }} stroke="#888" />
                                    <YAxis
                                        dataKey="batch"
                                        type="category"
                                        tick={{ fontSize: 11 }}
                                        stroke="#888"
                                        width={100}
                                    />
                                    <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb" }} />
                                    <Bar dataKey="students" radius={[0, 4, 4, 0]} barSize={20}>
                                        {stats.batchDistribution.map((_, index) => (
                                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Attendance by Batch + Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Attendance Chart */}
                <Card className="lg:col-span-2">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-lg font-semibold">Attendance by Batch</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[250px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={stats.attendanceByBatch} layout="vertical" margin={{ left: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12 }} stroke="#888" unit="%" />
                                    <YAxis dataKey="batch" type="category" tick={{ fontSize: 11 }} stroke="#888" width={100} />
                                    <Tooltip
                                        formatter={(value: number | undefined) => [`${value ?? 0}%`, "Attendance"]}
                                        contentStyle={{ borderRadius: "8px", border: "1px solid #e5e7eb" }}
                                    />
                                    <Bar dataKey="percentage" radius={[0, 4, 4, 0]} barSize={18}>
                                        {stats.attendanceByBatch.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={entry.percentage >= 85 ? "#10B981" : entry.percentage >= 70 ? "#F59E0B" : "#EF4444"}
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Actions */}
                <Card>
                    <CardHeader className="pb-3">
                        <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {quickActions.map((action) => (
                            <Button
                                key={action.label}
                                variant="ghost"
                                className="w-full justify-start h-12 px-4 hover:bg-accent group"
                                onClick={() => navigate(action.path)}
                            >
                                <div className={`${action.color} text-white p-2 rounded-lg mr-3 transition-transform group-hover:scale-110`}>
                                    <action.icon className="h-4 w-4" />
                                </div>
                                <span className="font-medium">{action.label}</span>
                                <ArrowUpRight className="h-4 w-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                            </Button>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
