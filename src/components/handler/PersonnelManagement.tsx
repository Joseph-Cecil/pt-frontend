import { useState } from "react";
import { useGetMyDeliveryPersonnel, useCreateDeliveryPersonnel } from "@/api/HandlerApi";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Users, 
  Plus, 
  Phone, 
  MapPin, 
  Calendar, 
  UserPlus 
} from "lucide-react";
import { DataTableSkeleton } from "@/components/loading";

const dashboardCard =
  "rounded-[4px] border border-ago-line bg-white";

const PersonnelManagement = () => {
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

  const formatDate = (dateString: string | undefined | null) => {
    if (!dateString) {
      return 'Unknown';
    }
    
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Invalid date';
    }
    
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  if (isLoadingPersonnel) {
    return <DataTableSkeleton columns={3} rows={3} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-ago-ink">Delivery personnel</h2>
          <p className="text-ago-muted">Manage your delivery team</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="border border-ago-green text-ago-green-deep bg-transparent hover:bg-transparent">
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
                  className="border border-ago-green text-ago-green-deep bg-transparent hover:bg-transparent"
                >
                  {createPersonnelMutation.isLoading ? "Creating..." : "Create"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Personnel List */}
      <Card className={dashboardCard}>
        <CardHeader>
          <CardTitle className="text-ago-ink">Your delivery personnel</CardTitle>
          <CardDescription className="text-ago-muted">
            Manage and monitor your delivery team
          </CardDescription>
        </CardHeader>
        <CardContent>
          {deliveryPersonnel && deliveryPersonnel.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {deliveryPersonnel.map((person) => (
                <Card key={person._id} className="p-4 rounded-[4px] border border-ago-line bg-ago-sand">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <h3 className="font-semibold text-ago-ink">{person.name}</h3>
                      <div className="space-y-1 text-sm text-ago-muted">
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
            <div className="text-center py-8 rounded-[4px] border border-dashed border-ago-line bg-ago-sand">
              <Users className="w-12 h-12 text-ago-muted mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-ago-ink mb-2">No delivery personnel yet</h3>
              <p className="text-ago-muted mb-4 text-pretty">Start building your team by adding delivery personnel.</p>
              <Button 
                onClick={() => setIsCreateDialogOpen(true)}
                className="border border-ago-green text-ago-green-deep bg-transparent hover:bg-transparent"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add First Personnel
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PersonnelManagement;
