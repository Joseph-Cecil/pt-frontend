import { Order } from "@/types";
import { Progress } from "./ui/progress";
import { ORDER_STATUS } from "@/config/order-status-config";
import { Check, Clock, MapPin, ChefHat, Package, Truck } from "lucide-react";
import { Badge } from "./ui/badge";

type Props = {
  order: Order;
};

const OrderStatusHeader = ({ order }: Props) => {
  const getExpectedDelivery = () => {
    const created = new Date(order.createdAt);
    created.setMinutes(created.getMinutes() + order.restaurant.estimateDeliveryTime);

    const hours = created.getHours();
    const minutes = created.getMinutes();
    const paddedMinutes = minutes < 10 ? `0${minutes}` : minutes;

    return `${hours}:${paddedMinutes}`;
  };

  const getOrderStatusInfo = () => {
    return ORDER_STATUS.find((o) => o.value === order.status) || ORDER_STATUS[0];
  };

  const statusInfo = getOrderStatusInfo();
  
  // Define the order steps
  const steps = [
    { id: 'placed', label: 'Placed', icon: <Package className="h-4 w-4" /> },
    { id: 'preparing', label: 'Preparing', icon: <ChefHat className="h-4 w-4" /> },
    { id: 'readyForPickup', label: 'Ready', icon: <Package className="h-4 w-4" /> },
    { id: 'outForDelivery', label: 'Delivering', icon: <Truck className="h-4 w-4" /> },
    { id: 'delivered', label: 'Delivered', icon: <Check className="h-4 w-4" /> }
  ];
  
  // Get the current step index
  const currentStepIndex = steps.findIndex(step => step.id === order.status);
  const currentStep = currentStepIndex >= 0 ? currentStepIndex : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
            Order Status
          </h2>
          <div className="flex items-center gap-2 mt-1">
            <Badge 
              className={`
                px-3 py-1 
                ${statusInfo.progressValue >= 100 
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                  : 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400'}
              `}
            >
              {statusInfo.label}
            </Badge>
          </div>
        </div>
        
        <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800/50 px-4 py-2 rounded-lg">
          <Clock className="h-4 w-4 text-gray-500" />
          <div>
            <div className="text-xs text-gray-500 dark:text-gray-400">Expected by</div>
            <div className="font-medium">{getExpectedDelivery()}</div>
          </div>
        </div>
      </div>
      
      {/* Progress bar */}
      <div className="space-y-2">
        <Progress 
          className={`h-2 ${statusInfo.progressValue >= 100 ? 'bg-green-100 dark:bg-green-900/30' : 'bg-orange-100 dark:bg-orange-900/30'}`} 
          value={statusInfo.progressValue} 
          aria-label={`Order status: ${statusInfo.label}`}
        />
        
        {/* Status step indicators */}
        <div className="flex justify-between mt-1">
          {steps.map((step, index) => {
            const isActive = index <= currentStep;
            const isCurrent = index === currentStep;
            
            return (
              <div key={step.id} className="flex flex-col items-center">
                <div 
                  className={`
                    flex items-center justify-center w-8 h-8 rounded-full border-2 transition-colors
                    ${isCurrent 
                      ? 'border-orange-500 bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-600 animate-pulse' 
                      : isActive 
                        ? 'border-green-500 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 dark:border-green-600' 
                        : 'border-gray-300 bg-gray-100 text-gray-400 dark:bg-gray-800 dark:border-gray-700'}
                  `}
                >
                  {step.icon}
                </div>
                <span 
                  className={`
                    text-xs mt-1 hidden sm:block
                    ${isCurrent 
                      ? 'font-medium text-orange-700 dark:text-orange-400' 
                      : isActive 
                        ? 'font-medium text-green-700 dark:text-green-400' 
                        : 'text-gray-500 dark:text-gray-500'}
                  `}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Delivery information */}
      {order.deliveryDetails && (
        <div className="flex items-start gap-2 text-sm bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg mt-4">
          <MapPin className="h-4 w-4 text-gray-500 mt-0.5" />
          <div>
            <div className="font-medium text-gray-900 dark:text-gray-100">Delivery Address</div>
            <div className="text-gray-500 dark:text-gray-400">
              {order.deliveryDetails.streetName}, {order.deliveryDetails.areaName}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderStatusHeader;