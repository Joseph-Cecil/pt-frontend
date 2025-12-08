import React, { useState, useEffect } from "react";
import { Settings as SettingsIcon, User, Bell, BookOpen, Palette, Shield } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { getUserSettings, updateUserSettings, resetTutorialProgress, UserSettings } from "@/api/settingsApi";
import { useAuth } from "@/auth/AuthProvider";
import { useTutorial } from "@/contexts/TutorialContext";
import NotificationSettings from "@/components/NotificationSettings";

const SettingsPage: React.FC = () => {
    const [settings, setSettings] = useState<UserSettings | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const { user, token } = useAuth();
    const { resetTutorial, resetAllTutorials } = useTutorial();

    // Load settings
    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        if (!token) return;
        try {
            setLoading(true);
            const data = await getUserSettings(token);
            setSettings(data);
        } catch (error) {
            console.error("Failed to load settings:", error);
            toast.error("Failed to load settings");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateSettings = async (updates: Partial<UserSettings>) => {
        if (!token) return;
        try {
            setSaving(true);
            const updated = await updateUserSettings(token, updates);
            setSettings(updated);
            toast.success("Settings updated successfully");
        } catch (error) {
            console.error("Failed to update settings:", error);
            toast.error("Failed to update settings");
        } finally {
            setSaving(false);
        }
    };

    const handleResetTutorial = async (tutorialId: string) => {
        if (!token) return;
        try {
            await resetTutorialProgress(token, tutorialId);
            resetTutorial(tutorialId);
            toast.success("Tutorial reset successfully");
            await loadSettings();
        } catch (error) {
            console.error("Failed to reset tutorial:", error);
            toast.error("Failed to reset tutorial");
        }
    };

    const handleResetAllTutorials = async () => {
        if (!token) return;
        try {
            await resetTutorialProgress(token);
            resetAllTutorials();
            toast.success("All tutorials reset successfully");
            await loadSettings();
        } catch (error) {
            console.error("Failed to reset tutorials:", error);
            toast.error("Failed to reset tutorials");
        }
    };

    if (loading) {
        return (
            <div className="container max-w-6xl mx-auto py-8 px-4">
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="container max-w-6xl mx-auto py-8 px-4">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                    <SettingsIcon className="w-8 h-8" />
                    Settings
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                    Manage your account settings and preferences
                </p>
            </div>

            {/* Settings Tabs */}
            <Tabs defaultValue="account" className="space-y-6">
                <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5">
                    <TabsTrigger value="account" className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        <span className="hidden sm:inline">Account</span>
                    </TabsTrigger>
                    <TabsTrigger value="notifications" className="flex items-center gap-2">
                        <Bell className="w-4 h-4" />
                        <span className="hidden sm:inline">Notifications</span>
                    </TabsTrigger>
                    <TabsTrigger value="tutorials" className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4" />
                        <span className="hidden sm:inline">Tutorials</span>
                    </TabsTrigger>
                    <TabsTrigger value="appearance" className="flex items-center gap-2">
                        <Palette className="w-4 h-4" />
                        <span className="hidden sm:inline">Appearance</span>
                    </TabsTrigger>
                    <TabsTrigger value="security" className="flex items-center gap-2">
                        <Shield className="w-4 h-4" />
                        <span className="hidden sm:inline">Security</span>
                    </TabsTrigger>
                </TabsList>

                {/* Account Settings */}
                <TabsContent value="account">
                    <Card>
                        <CardHeader>
                            <CardTitle>Account Information</CardTitle>
                            <CardDescription>Update your account details here.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Name</Label>
                                <Input id="name" defaultValue={user?.name || ""} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input id="email" type="email" defaultValue={user?.email || ""} disabled />
                                <p className="text-xs text-gray-500">Email cannot be changed</p>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone Number</Label>
                                <Input id="phone" type="tel" defaultValue={user?.phoneNumber || ""} />
                            </div>
                            <Button className="mt-4">Save Changes</Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Notification Settings */}
                <TabsContent value="notifications">
                    <div className="space-y-6">
                        <NotificationSettings />

                        {settings && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Notification Preferences</CardTitle>
                                    <CardDescription>
                                        Choose which notifications you want to receive
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label>Order Notifications</Label>
                                            <p className="text-sm text-gray-500">Get notified about order updates</p>
                                        </div>
                                        <Switch
                                            checked={settings.notifications.orders}
                                            onCheckedChange={(checked) =>
                                                handleUpdateSettings({
                                                    notifications: { ...settings.notifications, orders: checked },
                                                })
                                            }
                                        />
                                    </div>
                                    <Separator />
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label>Delivery Notifications</Label>
                                            <p className="text-sm text-gray-500">Get notified about delivery status</p>
                                        </div>
                                        <Switch
                                            checked={settings.notifications.delivery}
                                            onCheckedChange={(checked) =>
                                                handleUpdateSettings({
                                                    notifications: { ...settings.notifications, delivery: checked },
                                                })
                                            }
                                        />
                                    </div>
                                    <Separator />
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label>Promotions & Offers</Label>
                                            <p className="text-sm text-gray-500">Receive promotional emails and offers</p>
                                        </div>
                                        <Switch
                                            checked={settings.notifications.promotions}
                                            onCheckedChange={(checked) =>
                                                handleUpdateSettings({
                                                    notifications: { ...settings.notifications, promotions: checked },
                                                })
                                            }
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </TabsContent>

                {/* Tutorial Settings */}
                <TabsContent value="tutorials">
                    <Card>
                        <CardHeader>
                            <CardTitle>Tutorial Settings</CardTitle>
                            <CardDescription>
                                Manage your tutorial preferences and progress
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {settings && (
                                <>
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label>Auto-start Tutorials</Label>
                                            <p className="text-sm text-gray-500">
                                                Automatically show tutorials when visiting new pages
                                            </p>
                                        </div>
                                        <Switch
                                            checked={settings.tutorials.autoStart}
                                            onCheckedChange={(checked) =>
                                                handleUpdateSettings({
                                                    tutorials: { ...settings.tutorials, autoStart: checked },
                                                })
                                            }
                                        />
                                    </div>
                                    <Separator />
                                    <div>
                                        <Label className="text-base">Completed Tutorials</Label>
                                        <p className="text-sm text-gray-500 mb-4">
                                            You've completed {settings.tutorials.completedTutorials.length} tutorial(s)
                                        </p>
                                        {settings.tutorials.completedTutorials.length > 0 ? (
                                            <div className="space-y-2">
                                                {settings.tutorials.completedTutorials.map((tutorialId) => (
                                                    <div
                                                        key={tutorialId}
                                                        className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-md"
                                                    >
                                                        <span className="text-sm font-medium capitalize">
                                                            {tutorialId.replace(/_/g, " ")}
                                                        </span>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => handleResetTutorial(tutorialId)}
                                                        >
                                                            Reset
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <Alert>
                                                <AlertDescription>
                                                    You haven't completed any tutorials yet. Start exploring to see tutorials!
                                                </AlertDescription>
                                            </Alert>
                                        )}
                                    </div>
                                    {settings.tutorials.completedTutorials.length > 0 && (
                                        <>
                                            <Separator />
                                            <div>
                                                <Button variant="destructive" onClick={handleResetAllTutorials}>
                                                    Reset All Tutorials
                                                </Button>
                                                <p className="text-xs text-gray-500 mt-2">
                                                    This will reset all tutorial progress and they will show again
                                                </p>
                                            </div>
                                        </>
                                    )}
                                </>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Appearance Settings */}
                <TabsContent value="appearance">
                    <Card>
                        <CardHeader>
                            <CardTitle>Appearance</CardTitle>
                            <CardDescription>Customize how the app looks</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {settings && (
                                <>
                                    <div className="space-y-2">
                                        <Label>Theme</Label>
                                        <Select
                                            value={settings.theme}
                                            onValueChange={(value: "light" | "dark" | "auto") =>
                                                handleUpdateSettings({ theme: value })
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="light">Light</SelectItem>
                                                <SelectItem value="dark">Dark</SelectItem>
                                                <SelectItem value="auto">System</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <p className="text-xs text-gray-500">
                                            Choose how the app appears to you
                                        </p>
                                    </div>
                                    <Separator />
                                    <div className="space-y-2">
                                        <Label>Language</Label>
                                        <Select
                                            value={settings.language}
                                            onValueChange={(value) => handleUpdateSettings({ language: value })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="en">English</SelectItem>
                                                <SelectItem value="es">Español</SelectItem>
                                                <SelectItem value="tw">Twi</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Security Settings */}
                <TabsContent value="security">
                    <Card>
                        <CardHeader>
                            <CardTitle>Security</CardTitle>
                            <CardDescription>Manage your account security</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div>
                                <Label className="text-base">Change Password</Label>
                                <p className="text-sm text-gray-500 mb-4">
                                    Update your password to keep your account secure
                                </p>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="current-password">Current Password</Label>
                                        <Input id="current-password" type="password" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="new-password">New Password</Label>
                                        <Input id="new-password" type="password" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="confirm-password">Confirm New Password</Label>
                                        <Input id="confirm-password" type="password" />
                                    </div>
                                    <Button>Update Password</Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default SettingsPage;
