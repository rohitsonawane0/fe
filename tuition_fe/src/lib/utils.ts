import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function generateId(): string {
    return Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
}

export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

export function formatDate(date: Date | string): string {
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

export function formatPhone(phone: string): string {
    if (phone.startsWith("+91")) return phone;
    return `+91-${phone}`;
}

export function getInitials(name: string): string {
    return name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
}

export function generateReceiptNumber(): string {
    const prefix = "RCP";
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const random = Math.floor(Math.random() * 10000)
        .toString()
        .padStart(4, "0");
    return `${prefix}-${year}${month}-${random}`;
}

export function generateRollNumber(index: number): string {
    return `CM${new Date().getFullYear().toString().slice(-2)}${(index + 1).toString().padStart(3, "0")}`;
}

export function getDaysOverdue(dueDate: Date | string): number {
    const due = typeof dueDate === "string" ? new Date(dueDate) : dueDate;
    const today = new Date();
    const diff = Math.floor(
        (today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24)
    );
    return Math.max(0, diff);
}

export function getSubjectColor(subject: string): string {
    const colors: Record<string, string> = {
        Mathematics: "bg-blue-500",
        Physics: "bg-emerald-500",
        Chemistry: "bg-purple-500",
        Biology: "bg-green-500",
        English: "bg-amber-500",
        "Computer Science": "bg-cyan-500",
    };
    return colors[subject] || "bg-gray-500";
}

export function getSubjectBorderColor(subject: string): string {
    const colors: Record<string, string> = {
        Mathematics: "border-blue-500",
        Physics: "border-emerald-500",
        Chemistry: "border-purple-500",
        Biology: "border-green-500",
        English: "border-amber-500",
        "Computer Science": "border-cyan-500",
    };
    return colors[subject] || "border-gray-500";
}

export function getSubjectBgColor(subject: string): string {
    const colors: Record<string, string> = {
        Mathematics: "bg-blue-50 text-blue-700",
        Physics: "bg-emerald-50 text-emerald-700",
        Chemistry: "bg-purple-50 text-purple-700",
        Biology: "bg-green-50 text-green-700",
        English: "bg-amber-50 text-amber-700",
        "Computer Science": "bg-cyan-50 text-cyan-700",
    };
    return colors[subject] || "bg-gray-50 text-gray-700";
}

export function exportToCSV(data: Record<string, unknown>[], filename: string) {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]);
    const csvContent = [
        headers.join(","),
        ...data.map((row) =>
            headers
                .map((h) => {
                    const val = String(row[h] ?? "");
                    return val.includes(",") ? `"${val}"` : val;
                })
                .join(",")
        ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
}
