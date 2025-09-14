import { useState, Suspense, lazy } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageSkeleton } from "@/components/loading";
import LazyWrapper from "@/components/LazyWrapper";

// Lazy load components
const AnalyticsOverview = lazy(() => import("@/components/handler/AnalyticsOverview"));
const PersonnelManagement = lazy(() => import("@/components/handler/PersonnelManagement"));
const PerformanceAnalytics = lazy(() => import("@/components/handler/PerformanceAnalytics"));

const HandlerDashboard = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Handler Dashboard</h1>
            <p className="text-gray-600 mt-1">Monitor your delivery personnel and track earnings</p>
          </div>
        </div>

        {/* Analytics Overview */}
        <Suspense fallback={<PageSkeleton showHeader={false} showStats={true} showTabs={false} showTable={false} />}>
          <AnalyticsOverview />
        </Suspense>

        {/* Main Content Tabs */}
        <Tabs defaultValue="personnel" className="space-y-6">
          <TabsList>
            <TabsTrigger value="personnel">Delivery Personnel</TabsTrigger>
            <TabsTrigger value="analytics">Performance Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="personnel" className="space-y-6">
            <Suspense fallback={<PageSkeleton showHeader={false} showStats={false} showTabs={false} showTable={true} />}>
              <PersonnelManagement />
            </Suspense>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <Suspense fallback={<PageSkeleton showHeader={false} showStats={false} showTabs={false} showTable={true} />}>
              <PerformanceAnalytics />
            </Suspense>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default HandlerDashboard;
