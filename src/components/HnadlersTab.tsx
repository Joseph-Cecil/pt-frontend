// components/HandlersTab.tsx
import { useState, memo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Users, 
  UserPlus, 
  Phone, 
  MapPin, 
  Calendar, 
  Eye, 
  Loader2,
  Truck,
  Mail
} from "lucide-react";
import { useGetAllHandlers, useCreateHandler, useGetHandlerDeliveryPersonnel } from "@/api/HandlerApi";
import { m, AnimatePresence } from "framer-motion";

const HandlerCard = memo(({ 
  handler, 
  onViewPersonnel 
}: { 
  handler: any; 
  onViewPersonnel: (id: string) => void;
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <m.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      layout
    >
      <Card className="p-4 hover:shadow-lg transition-all">
        <div className="space-y-3">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3 flex-1">
              <div className="w-12 h-12 rounded-[4px] border border-ago-line bg-ago-sand flex items-center justify-center text-ago-ink font-bold text-lg">
                {handler.name?.charAt(0) || 'H'}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-lg truncate">{handler.name}</h3>
                <Badge variant="secondary" className="mt-1">
                  <MapPin className="w-3 h-3 mr-1" />
                  {handler.areaName}
                </Badge>
              </div>
            </div>
            <div className="text-center border border-ago-line bg-white px-3 py-2 rounded-[4px]">
              <div className="font-heading text-2xl font-semibold tabular-nums text-ago-ink">{handler.deliveryPersonnelCount || 0}</div>
              <div className="text-xs uppercase text-ago-ink/50">Personnel</div>
            </div>
          </div>

          {/* Info */}
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2 text-ago-muted">
              <Phone className="w-4 h-4" />
              <span>{handler.phoneNumber}</span>
            </div>
            <div className="flex items-center gap-2 text-ago-muted">
              <Mail className="w-4 h-4" />
              <span className="truncate">{handler.email}</span>
            </div>
            <div className="flex items-center gap-2 text-ago-muted">
              <Calendar className="w-4 h-4" />
              <span>Joined {formatDate(handler.createdAt)}</span>
            </div>
          </div>

          {/* Action */}
          <Button
            variant="outline"
            className="w-full"
            onClick={() => onViewPersonnel(handler._id)}
          >
            <Eye className="w-4 h-4 mr-2" />
            View Personnel
          </Button>
        </div>
      </Card>
    </m.div>
  );
});
HandlerCard.displayName = "HandlerCard";

const HandlersTab = memo(() => {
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
      console.error("Failed to create handler:", error);
    }
  };

  if (isLoadingHandlers) {
    return (
      <div className="flex justify-center py-12">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-ago-green-deep mx-auto mb-2" />
          <p className="text-sm text-ago-muted">Loading handlers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-ago-ink">Handler Management</h2>
          <p className="text-sm text-ago-muted">Manage handlers and their delivery personnel</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="border border-ago-green text-ago-green-deep bg-transparent hover:bg-transparent w-full sm:w-auto">
              <UserPlus className="w-4 h-4 mr-2" />
              Create Handler
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md max-h-[90dvh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Handler</DialogTitle>
              <DialogDescription>
                Add a new handler to manage delivery personnel.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateHandler} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="handler-name">Name *</Label>
                  <Input
                    id="handler-name"
                    value={newHandler.name}
                    onChange={(e) => setNewHandler(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="handler-email">Email *</Label>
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
                <Label htmlFor="handler-phone">Phone Number *</Label>
                <Input
                  id="handler-phone"
                  value={newHandler.phoneNumber}
                  onChange={(e) => setNewHandler(prev => ({ ...prev, phoneNumber: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="handler-area">Area Name *</Label>
                <Input
                  id="handler-area"
                  value={newHandler.areaName}
                  onChange={(e) => setNewHandler(prev => ({ ...prev, areaName: e.target.value }))}
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="handler-street">Street Name *</Label>
                  <Input
                    id="handler-street"
                    value={newHandler.streetName}
                    onChange={(e) => setNewHandler(prev => ({ ...prev, streetName: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="handler-house">House Number *</Label>
                  <Input
                    id="handler-house"
                    value={newHandler.houseNumber}
                    onChange={(e) => setNewHandler(prev => ({ ...prev, houseNumber: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="handler-password">Password *</Label>
                <Input
                  id="handler-password"
                  type="password"
                  value={newHandler.password}
                  onChange={(e) => setNewHandler(prev => ({ ...prev, password: e.target.value }))}
                  required
                />
              </div>
              <div className="flex justify-end space-x-2 pt-4">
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
                  {createHandlerMutation.isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create"
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Handlers List */}
      <Card>
        <CardHeader>
          <CardTitle>All Handlers ({handlers?.length || 0})</CardTitle>
          <CardDescription>
            View and manage all handlers in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {handlers && handlers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence mode="popLayout">
                {handlers.map((handler: any) => (
                  <HandlerCard
                    key={handler._id}
                    handler={handler}
                    onViewPersonnel={setSelectedHandler}
                  />
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="text-center py-12">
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
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Delivery Personnel Details</CardTitle>
              <CardDescription>
                View delivery personnel for the selected handler
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => setSelectedHandler(null)}>
              Close
            </Button>
          </CardHeader>
          <CardContent>
            {isLoadingPersonnel ? (
              <div className="text-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-ago-green-deep mx-auto mb-2" />
                <p className="text-sm text-ago-muted">Loading personnel...</p>
              </div>
            ) : handlerPersonnel?.deliveryPersonnel && handlerPersonnel.deliveryPersonnel.length > 0 ? (
              <div className="space-y-4">
                <div className="p-4 rounded-[4px] border border-ago-line bg-ago-sand">
                  <h4 className="font-semibold text-ago-ink">
                    {handlerPersonnel.handler.name}
                  </h4>
                  <p className="text-sm text-ago-ink/60">{handlerPersonnel.handler.email}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {handlerPersonnel.deliveryPersonnel.map((person: any) => (
                    <Card key={person._id} className="p-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-[4px] border border-ago-line bg-ago-sand flex items-center justify-center text-ago-ink font-bold">
                            {person.name?.charAt(0) || 'D'}
                          </div>
                          <h5 className="font-semibold">{person.name}</h5>
                        </div>
                        <div className="space-y-1 text-sm text-ago-muted">
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4" />
                            <span>{person.phoneNumber}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4" />
                            <span>{person.areaName}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            <span className="text-xs">
                              Joined {new Date(person.createdAt).toLocaleDateString('en-GB', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                        </div>
                        <Badge variant="secondary" className="mt-2">
                          <Truck className="w-3 h-3 mr-1" />
                          Active
                        </Badge>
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
});

HandlersTab.displayName = "HandlersTab";
export default HandlersTab;