import { useState } from "react";
import { useGetAllHandlers, useCreateHandler, useGetHandlerDeliveryPersonnel,
  useGetUnassignedPersonnel,
  useAssignPersonnelToHandler,
} from "@/api/HandlerApi";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Users, 
  UserPlus, 
  Phone, 
  MapPin, 
  Calendar, 
  Eye, 
  Truck 
} from "lucide-react";
import { DataTableSkeleton } from "@/components/loading";

const HandlersManagement = () => {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedHandler, setSelectedHandler] = useState<string | null>(null);
  const [newHandler, setNewHandler] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    areaName: "",
    streetName: "",
    houseNumber: "",
    password: ""
  });

  const { data: handlers, isLoading: isLoadingHandlers } = useGetAllHandlers();
  const { data: handlerPersonnel, isLoading: isLoadingPersonnel } = useGetHandlerDeliveryPersonnel(selectedHandler || "");
  const createHandlerMutation = useCreateHandler();
  const { data: unassignedPersonnel } = useGetUnassignedPersonnel();
  const assignPersonnel = useAssignPersonnelToHandler();
  const [assignTo, setAssignTo] = useState<Record<string, string>>({});

  const handleCreateHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createHandlerMutation.mutateAsync(newHandler);
      setNewHandler({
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  if (isLoadingHandlers) {
    return <DataTableSkeleton columns={4} rows={3} />;
  }

  return (
    <div className="space-y-6">
      {/* Unassigned riders — the re-linking worklist */}
      {Array.isArray(unassignedPersonnel) && unassignedPersonnel.length > 0 && (
        <div className="rounded-lg border border-ago-sun-tint bg-ago-sun-tint p-4">
          <h3 className="text-sm font-semibold text-ago-sun-deep">
            {unassignedPersonnel.length} delivery rider
            {unassignedPersonnel.length === 1 ? "" : "s"} not linked to a handler
          </h3>
          <p className="text-xs text-ago-sun-deep mt-1 mb-3">
            Riders added before handler links were stored have no handler on record.
            That association was never saved and cannot be recovered, so assign them here —
            until you do, they are missing from handler dashboards and analytics.
          </p>
          <div className="space-y-2">
            {unassignedPersonnel.map((person: any) => (
              <div
                key={person._id}
                className="flex flex-wrap items-center gap-2 bg-white rounded-md px-3 py-2"
              >
                <span className="flex-1 min-w-[10rem] text-sm">
                  <span className="font-medium">{person.name || person.email}</span>
                  {person.areaName && (
                    <span className="text-ago-muted"> · {person.areaName}</span>
                  )}
                </span>
                <select
                  className="text-sm border rounded-md px-2 py-1 bg-white"
                  value={assignTo[person._id] || ""}
                  onChange={(e) =>
                    setAssignTo((prev) => ({ ...prev, [person._id]: e.target.value }))
                  }
                  aria-label={`Handler for ${person.name || person.email}`}
                >
                  <option value="">Choose handler…</option>
                  {(handlers || []).map((h: any) => (
                    <option key={h._id} value={h._id}>
                      {h.name || h.email}
                    </option>
                  ))}
                </select>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!assignTo[person._id] || assignPersonnel.isLoading}
                  onClick={() =>
                    assignPersonnel.mutate({
                      personnelId: person._id,
                      handlerId: assignTo[person._id],
                    })
                  }
                >
                  Assign
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-ago-ink">Handler Management</h2>
          <p className="text-ago-muted">Manage handlers and their delivery personnel</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="border border-ago-green text-ago-green-deep bg-transparent hover:bg-transparent">
              <UserPlus className="w-4 h-4 mr-2" />
              Create Handler
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create Handler</DialogTitle>
              <DialogDescription>
                Add a new handler to manage delivery personnel.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateHandler} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="handler-name">Name</Label>
                  <Input
                    id="handler-name"
                    value={newHandler.name}
                    onChange={(e) => setNewHandler(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="handler-email">Email</Label>
                  <Input
                    id="handler-email"
                    type="email"
                    value={newHandler.email}
                    onChange={(e) => setNewHandler(prev => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="handler-phone">Phone Number</Label>
                <Input
                  id="handler-phone"
                  value={newHandler.phoneNumber}
                  onChange={(e) => setNewHandler(prev => ({ ...prev, phoneNumber: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="handler-area">Area Name</Label>
                <Input
                  id="handler-area"
                  value={newHandler.areaName}
                  onChange={(e) => setNewHandler(prev => ({ ...prev, areaName: e.target.value }))}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="handler-street">Street Name</Label>
                  <Input
                    id="handler-street"
                    value={newHandler.streetName}
                    onChange={(e) => setNewHandler(prev => ({ ...prev, streetName: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="handler-house">House Number</Label>
                  <Input
                    id="handler-house"
                    value={newHandler.houseNumber}
                    onChange={(e) => setNewHandler(prev => ({ ...prev, houseNumber: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="handler-password">Password</Label>
                <Input
                  id="handler-password"
                  type="password"
                  value={newHandler.password}
                  onChange={(e) => setNewHandler(prev => ({ ...prev, password: e.target.value }))}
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
                  disabled={createHandlerMutation.isLoading}
                  className="border border-ago-green text-ago-green-deep bg-transparent hover:bg-transparent"
                >
                  {createHandlerMutation.isLoading ? "Creating..." : "Create"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Handlers List */}
      <Card>
        <CardHeader>
          <CardTitle>All Handlers</CardTitle>
          <CardDescription>
            View and manage all handlers in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {handlers && handlers.length > 0 ? (
            <div className="space-y-4">
              {handlers.map((handler) => (
                <Card key={handler._id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-4">
                        <h3 className="font-semibold text-lg">{handler.name}</h3>
                        <Badge variant="secondary">{handler.areaName}</Badge>
                      </div>
                      <div className="space-y-1 text-sm text-ago-muted">
                        <div className="flex items-center">
                          <Phone className="w-4 h-4 mr-2" />
                          {handler.phoneNumber}
                        </div>
                        <div className="flex items-center">
                          <MapPin className="w-4 h-4 mr-2" />
                          {handler.areaName}
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-2" />
                          Joined {formatDate(handler.createdAt)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <div className="font-heading text-2xl font-semibold tabular-nums text-ago-ink">{handler.deliveryPersonnelCount}</div>
                        <div className="text-xs uppercase text-ago-ink/50">Delivery Personnel</div>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => setSelectedHandler(handler._id)}
                        className="flex items-center"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View Personnel
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-ago-muted mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-ago-ink mb-2">No handlers yet</h3>
              <p className="text-ago-muted mb-4">Create your first handler to start managing delivery personnel.</p>
              <Button 
                onClick={() => setIsCreateDialogOpen(true)}
                className="border border-ago-green text-ago-green-deep bg-transparent hover:bg-transparent"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Create First Handler
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Handler Personnel Details */}
      {selectedHandler && (
        <Card>
          <CardHeader>
            <CardTitle>Delivery Personnel Details</CardTitle>
            <CardDescription>
              View delivery personnel for the selected handler
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingPersonnel ? (
              <DataTableSkeleton columns={3} rows={2} />
            ) : handlerPersonnel?.deliveryPersonnel && handlerPersonnel.deliveryPersonnel.length > 0 ? (
              <div className="space-y-4">
                <div className="mb-4 p-4 bg-ago-sand rounded-lg">
                  <h4 className="font-semibold">Handler: {handlerPersonnel.handler.name}</h4>
                  <p className="text-sm text-ago-muted">{handlerPersonnel.handler.email}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {handlerPersonnel.deliveryPersonnel.map((person) => (
                    <Card key={person._id} className="p-4">
                      <div className="space-y-2">
                        <h5 className="font-semibold">{person.name}</h5>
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
                        <Badge variant="secondary" className="mt-2">Active</Badge>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Truck className="w-12 h-12 text-ago-muted mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-ago-ink mb-2">No delivery personnel</h3>
                <p className="text-ago-muted">This handler doesn't have any delivery personnel yet.</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default HandlersManagement;
