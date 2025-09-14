import { useState } from "react";
import { useGetMyDeliveryPersonnel, useGetHandlerAnalytics, useCreateDeliveryPersonnel } from "@/api/HandlerApi";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  Package, 
  Plus, 
  Eye,
  Phone,
  MapPin,
  Calendar,
  BarChart3,
  UserPlus
} from "lucide-react";
import { format } from "date-fns";

const HandlerDashboard = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("week");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newPersonnel, setNewPersonnel] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    areaName: "",
    streetName: "",
    houseNumber: "",
    password: ""
  });

  const { data: deliveryPersonnel, isLoading: isLoadingPersonnel } = useGetMyDeliveryPersonnel();
  const { data: analytics, isLoading: isLoadingAnalytics } = useGetHandlerAnalytics(selectedPeriod);
  const createPersonnelMutation = useCreateDeliveryPersonnel();

  const handleCreatePersonnel = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPersonnelMutation.mutateAsync(newPersonnel);
      setNewPersonnel({
        name: "",
        email: "",
        phoneNumber: "",
        areaName: "",
        streetName: "",
        houseNumber: "",
        password: ""
      });
      setIsCreateDialogOpen(false);
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS'
    }).format(amount);
  };

  const formatDate = (dateString: string | undefined | null) => {
    if (!dateString) {
      return 'Unknown';
    }
    
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Invalid date';
    }
    
    return format(date, 'MMM dd, yyyy');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Handler Dashboard</h1>
            <p className="text-gray-600 mt-1">Monitor your delivery personnel and track earnings</p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-orange-500 hover:bg-orange-600">
                <UserPlus className="w-4 h-4 mr-2" />
                Add Delivery Personnel
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Create Delivery Personnel</DialogTitle>
                <DialogDescription>
                  Add a new delivery personnel to your team.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreatePersonnel} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      value={newPersonnel.name}
                      onChange={(e) => setNewPersonnel(prev => ({ ...prev, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={newPersonnel.email}
                      onChange={(e) => setNewPersonnel(prev => ({ ...prev, email: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="phoneNumber">Phone Number</Label>
                  <Input
                    id="phoneNumber"
                    value={newPersonnel.phoneNumber}
                    onChange={(e) => setNewPersonnel(prev => ({ ...prev, phoneNumber: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="areaName">Area Name</Label>
                  <Input
                    id="areaName"
                    value={newPersonnel.areaName}
                    onChange={(e) => setNewPersonnel(prev => ({ ...prev, areaName: e.target.value }))}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="streetName">Street Name</Label>
                    <Input
                      id="streetName"
                      value={newPersonnel.streetName}
                      onChange={(e) => setNewPersonnel(prev => ({ ...prev, streetName: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="houseNumber">House Number</Label>
                    <Input
                      id="houseNumber"
                      value={newPersonnel.houseNumber}
                      onChange={(e) => setNewPersonnel(prev => ({ ...prev, houseNumber: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={newPersonnel.password}
                    onChange={(e) => setNewPersonnel(prev => ({ ...prev, password: e.target.value }))}
                    required
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsCreateDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createPersonnelMutation.isLoading}
                    className="bg-orange-500 hover:bg-orange-600"
                  >
                    {createPersonnelMutation.isLoading ? "Creating..." : "Create"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Analytics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoadingAnalytics ? "..." : formatCurrency(analytics?.totalSales || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                {selectedPeriod} period
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Handler Earnings</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {isLoadingAnalytics ? "..." : formatCurrency(analytics?.handlerEarnings || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Your commission
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Delivery Personnel</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoadingPersonnel ? "..." : deliveryPersonnel?.length || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Active team members
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoadingAnalytics ? "..." : analytics?.totalOrders || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                {analytics?.totalStaticOrders || 0} static orders
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Period Selector */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Analytics
            </CardTitle>
            <CardDescription>
              Select a time period to view detailed analytics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Main Content Tabs */}
        <Tabs defaultValue="personnel" className="space-y-6">
          <TabsList>
            <TabsTrigger value="personnel">Delivery Personnel</TabsTrigger>
            <TabsTrigger value="analytics">Performance Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="personnel" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Delivery Personnel</CardTitle>
                <CardDescription>
                  Manage and monitor your delivery team
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingPersonnel ? (
                  <div className="text-center py-8">Loading...</div>
                ) : deliveryPersonnel && deliveryPersonnel.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {deliveryPersonnel.map((person) => (
                      <Card key={person._id} className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <h3 className="font-semibold">{person.name}</h3>
                            <div className="space-y-1 text-sm text-gray-600">
                              <div className="flex items-center">
                                <Phone className="w-4 h-4 mr-2" />
                                {person.phoneNumber}
                              </div>
                              <div className="flex items-center">
                                <MapPin className="w-4 h-4 mr-2" />
                                {person.areaName}
                              </div>
                              <div className="flex items-center">
                                <Calendar className="w-4 h-4 mr-2" />
                                Joined {formatDate(person.createdAt)}
                              </div>
                            </div>
                          </div>
                          <Badge variant="secondary">Active</Badge>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No delivery personnel yet</h3>
                    <p className="text-gray-600 mb-4">Start building your team by adding delivery personnel.</p>
                    <Button 
                      onClick={() => setIsCreateDialogOpen(true)}
                      className="bg-orange-500 hover:bg-orange-600"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add First Personnel
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance Analytics</CardTitle>
                <CardDescription>
                  Detailed performance metrics for your delivery personnel
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingAnalytics ? (
                  <div className="text-center py-8">Loading analytics...</div>
                ) : analytics?.personnelPerformance && analytics.personnelPerformance.length > 0 ? (
                  <div className="space-y-4">
                    {analytics.personnelPerformance.map((person) => (
                      <Card key={person._id} className="p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="font-semibold text-lg">{person.name}</h3>
                            <p className="text-sm text-gray-600">{person.email}</p>
                          </div>
                          <Badge variant="outline">{person.areaName}</Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="text-center">
                            <div className="text-2xl font-bold text-blue-600">{person.ordersCount}</div>
                            <div className="text-sm text-gray-600">Orders</div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-green-600">{person.staticOrdersCount}</div>
                            <div className="text-sm text-gray-600">Static Orders</div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-purple-600">{person.mobileMoneyRequestsCount}</div>
                            <div className="text-sm text-gray-600">Mobile Money</div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-orange-600">{formatCurrency(person.earnings)}</div>
                            <div className="text-sm text-gray-600">Earnings</div>
                          </div>
                        </div>
                        
                        <div className="mt-4 pt-4 border-t">
                          <div className="flex justify-between text-sm">
                            <span>Total Sales:</span>
                            <span className="font-semibold">{formatCurrency(person.totalSales)}</span>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No performance data</h3>
                    <p className="text-gray-600">Analytics will appear once your delivery personnel start completing orders.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default HandlerDashboard;
