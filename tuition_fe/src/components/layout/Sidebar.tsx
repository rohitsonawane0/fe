// ============================================================
// Sidebar - Collapsible navigation sidebar for ClassMaster
// ============================================================

import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
    LayoutDashboard,
    Users,
    BookOpen,
    CalendarCheck,
    IndianRupee,
    Clock,
    Settings,
    ChevronLeft,
    ChevronRight,
    GraduationCap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";

const navItems = [
    { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { path: "/students", label: "Students", icon: Users },
    { path: "/batches", label: "Batches", icon: BookOpen },
    { path: "/attendance", label: "Attendance", icon: CalendarCheck },
    { path: "/fees", label: "Fees", icon: IndianRupee },
    { path: "/schedule", label: "Schedule", icon: Clock },
    { path: "/settings", label: "Settings", icon: Settings },
];

interface SidebarProps {
    collapsed: boolean;
    onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
    const location = useLocation();

    return (
        <TooltipProvider delayDuration={0}>
            <aside
                className={cn(
                    "fixed left-0 top-0 z-40 flex h-screen flex-col border-r bg-white transition-all duration-300",
                    collapsed ? "w-[68px]" : "w-[240px]"
                )}
            >
                {/* Logo */}
                <div className="flex h-16 items-center border-b px-4">
                    <div className="flex items-center gap-2">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
                            <GraduationCap className="h-5 w-5" />
                        </div>
                        {!collapsed && (
                            <span className="text-lg font-bold text-foreground">
                                ClassMaster
                            </span>
                        )}
                    </div>
                </div>

                {/* Navigation */}
                <ScrollArea className="flex-1 px-3 py-4">
                    <nav className="flex flex-col gap-1">
                        {navItems.map((item) => {
                            const isActive = location.pathname.startsWith(item.path);
                            const link = (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    className={cn(
                                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all hover:bg-accent",
                                        isActive
                                            ? "bg-primary/10 text-primary"
                                            : "text-muted-foreground hover:text-foreground",
                                        collapsed && "justify-center px-2"
                                    )}
                                >
                                    <item.icon className={cn("h-5 w-5 shrink-0", isActive && "text-primary")} />
                                    {!collapsed && <span>{item.label}</span>}
                                </NavLink>
                            );

                            if (collapsed) {
                                return (
                                    <Tooltip key={item.path}>
                                        <TooltipTrigger asChild>{link}</TooltipTrigger>
                                        <TooltipContent side="right">
                                            <p>{item.label}</p>
                                        </TooltipContent>
                                    </Tooltip>
                                );
                            }

                            return link;
                        })}
                    </nav>
                </ScrollArea>

                {/* Collapse toggle */}
                <div className="border-t p-3">
                    <button
                        onClick={onToggle}
                        className="flex w-full items-center justify-center rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
                    >
                        {collapsed ? (
                            <ChevronRight className="h-5 w-5" />
                        ) : (
                            <ChevronLeft className="h-5 w-5" />
                        )}
                    </button>
                </div>
            </aside>
        </TooltipProvider>
    );
}
