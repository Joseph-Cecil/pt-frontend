import { useQuery } from "react-query";
import { apiFetch } from "./apiFetch";
import { setBaseDeliveryFeeGhs } from "@/utils/deliveryFees";

export type DeliveryConfig = {
  baseDeliveryFeeGhs: number;
  feeMinGhs: number;
  feeMaxGhs: number;
  gasDeliveryFeeGhs: number;
  wellnessDeliveryFeeGhs: number;
  staticDeliveryFeeGhs: number;
  staticShoppingFeeGhs: number;
  momoFeePct: number;
  momoFeeFloorGhs: number;
  momoFeeCapGhs: number;
};

export const useDeliveryConfig = () =>
  useQuery(
    ["deliveryConfig"],
    async (): Promise<DeliveryConfig> => {
      const res = await apiFetch("/api/config/delivery");
      if (!res.ok) throw new Error("Failed to load delivery config");
      const data = await res.json();
      const fee = Number(data.baseDeliveryFeeGhs);
      if (Number.isFinite(fee) && fee >= 0) {
        setBaseDeliveryFeeGhs(fee);
      }
      return {
        baseDeliveryFeeGhs: Number.isFinite(fee) ? fee : 8,
        feeMinGhs: Number(data.feeMinGhs) || 1,
        feeMaxGhs: Number(data.feeMaxGhs) || 30,
        gasDeliveryFeeGhs: Number(data.gasDeliveryFeeGhs) || 10,
        wellnessDeliveryFeeGhs: Number(data.wellnessDeliveryFeeGhs) || 15,
        staticDeliveryFeeGhs: Number(data.staticDeliveryFeeGhs) || 8,
        staticShoppingFeeGhs: Number(data.staticShoppingFeeGhs) || 10,
        momoFeePct: Number(data.momoFeePct) || 3,
        momoFeeFloorGhs: Number(data.momoFeeFloorGhs) || 1,
        momoFeeCapGhs: Number(data.momoFeeCapGhs) || 20,
      };
    },
    {
      staleTime: 60_000,
      onSuccess: (data) => setBaseDeliveryFeeGhs(data.baseDeliveryFeeGhs),
    }
  );

export const useBaseDeliveryFeeGhs = (): number => {
  const { data } = useDeliveryConfig();
  return data?.baseDeliveryFeeGhs ?? 8;
};

export const useGasDeliveryFeeGhs = (): number => {
  const { data } = useDeliveryConfig();
  return data?.gasDeliveryFeeGhs ?? 10;
};

export const useWellnessDeliveryFeeGhs = (): number => {
  const { data } = useDeliveryConfig();
  return data?.wellnessDeliveryFeeGhs ?? 15;
};
