// ============================================================
// Settings Page - Profile, preferences, data management
// ============================================================

import React, { useState } from "react";
import { toast } from "sonner";
import {
    User, Building, Database, RefreshCw, Download, Trash2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
    AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
    AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/contexts/auth-context";
import { resetData } from "@/lib/store";

export default function SettingsPage() {
    const { user } = useAuth();
    const [resetDialogOpen, setResetDialogOpen] = useState(false);

    // Profile form
    const [profile, setProfile] = useState({
        name: user?.name || "",
        email: user?.email || "",
        centerName: "ClassMaster Tuition Centre",
        centerPhone: "+91-98765-43210",
        centerAddress: "12, MG Road, Indore, MP - 452001",
    });

    // Preferences
    const [prefs, setPrefs] = useState({
        emailNotifications: true,
        smsNotifications: false,
        autoAttendanceReminder: true,
        feeReminderDays: "7",
    });

    const handleSaveProfile = () => {
        toast.success("Profile updated successfully");
    };

    const handleResetData = () => {
        resetData();
        toast.success("All data has been reset to defaults");
        setResetDialogOpen(false);
        // Reload to reflect changes
        setTimeout(() => window.location.reload(), 500);
    };

    const handleExportAll = () => {
        const allData = localStorage.getItem("classmaster_data");
        if (allData) {
            const blob = new Blob([allData], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `classmaster-backup-${new Date().toISOString().split("T")[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
            toast.success("Data exported successfully");
        }
    };

    return (
        <div className="space-y-6 max-w-3xl">
            <div>
                <h1 className="text-2xl font-bold">Settings</h1>
                <p className="text-muted-foreground">Manage your account and preferences</p>
            </div>

            {/* Profile */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <User className="h-5 w-5 text-primary" />
                        <CardTitle>Profile</CardTitle>
                    </div>
                    <CardDescription>Your personal and center information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Your Name</Label>
                            <Input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                            <Label>Email</Label>
                            <Input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
                        </div>
                    </div>
                    <Separator />
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <Building className="h-4 w-4 text-muted-foreground" />
                            <h3 className="font-medium">Center Details</h3>
                        </div>
                        <div className="space-y-2">
                            <Label>Center Name</Label>
                            <Input value={profile.centerName} onChange={(e) => setProfile({ ...profile, centerName: e.target.value })} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Phone</Label>
                                <Input value={profile.centerPhone} onChange={(e) => setProfile({ ...profile, centerPhone: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <Label>Address</Label>
                                <Input value={profile.centerAddress} onChange={(e) => setProfile({ ...profile, centerAddress: e.target.value })} />
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <Button onClick={handleSaveProfile}>Save Changes</Button>
                    </div>
                </CardContent>
            </Card>

            {/* Notifications */}
            <Card>
                <CardHeader>
                    <CardTitle>Notification Preferences</CardTitle>
                    <CardDescription>Configure how you receive notifications</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium">Email Notifications</p>
                            <p className="text-sm text-muted-foreground">Receive fee reminders via email</p>
                        </div>
                        <Switch checked={prefs.emailNotifications} onCheckedChange={(v) => setPrefs({ ...prefs, emailNotifications: v })} />
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium">SMS Notifications</p>
                            <p className="text-sm text-muted-foreground">Send SMS reminders to parents</p>
                        </div>
                        <Switch checked={prefs.smsNotifications} onCheckedChange={(v) => setPrefs({ ...prefs, smsNotifications: v })} />
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium">Auto Attendance Reminder</p>
                            <p className="text-sm text-muted-foreground">Daily reminder to mark attendance</p>
                        </div>
                        <Switch checked={prefs.autoAttendanceReminder} onCheckedChange={(v) => setPrefs({ ...prefs, autoAttendanceReminder: v })} />
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium">Fee Reminder Days</p>
                            <p className="text-sm text-muted-foreground">Days before due date to send reminder</p>
                        </div>
                        <Input type="number" value={prefs.feeReminderDays} onChange={(e) => setPrefs({ ...prefs, feeReminderDays: e.target.value })} className="w-20 text-center" />
                    </div>
                </CardContent>
            </Card>

            {/* Data Management */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Database className="h-5 w-5 text-primary" />
                        <CardTitle>Data Management</CardTitle>
                    </div>
                    <CardDescription>Export, import, or reset your data</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium">Export All Data</p>
                            <p className="text-sm text-muted-foreground">Download a JSON backup of all your data</p>
                        </div>
                        <Button variant="outline" onClick={handleExportAll}>
                            <Download className="h-4 w-4 mr-2" /> Export
                        </Button>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium text-destructive">Reset All Data</p>
                            <p className="text-sm text-muted-foreground">Reset to demo data. This action cannot be undone.</p>
                        </div>
                        <Button variant="destructive" onClick={() => setResetDialogOpen(true)}>
                            <RefreshCw className="h-4 w-4 mr-2" /> Reset
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Reset Confirmation */}
            <AlertDialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Reset All Data?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will delete all your current data and replace it with fresh demo data. This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleResetData} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Reset Everything
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
