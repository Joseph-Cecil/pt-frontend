import { useQuery } from "react-query";
import { apiFetch } from "./apiFetch";
import {
  setBaseDeliveryFeeGhs,
  setCrossAreaFeesGhs,
  setLaunchAreas,
} from "@/utils/deliveryFees";

export type LaunchAreaRef = { slug: string; name: string };
export type GasCylinderOption = { size: string; fullPriceGhs: number };

export const DEFAULT_GAS_CYLINDERS: GasCylinderOption[] = [
  { size: "3kg", fullPriceGhs: 25 },
  { size: "6kg", fullPriceGhs: 50 },
  { size: "12.5kg", fullPriceGhs: 120 },
  { size: "25kg", fullPriceGhs: 230 },
  { size: "50kg", fullPriceGhs: 450 },
];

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
  crossAreaFeesGhs: Record<string, number>;
  areas: LaunchAreaRef[];
  gasCylinders: GasCylinderOption[];
};

/** The admin's fee, including ₵0. The fallback is only for a missing value. */
const feeOr = (value: unknown, fallback: number): number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : fallback;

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
      const cross =
        data.crossAreaFeesGhs && typeof data.crossAreaFeesGhs === "object"
          ? (data.crossAreaFeesGhs as Record<string, number>)
          : {};
      setCrossAreaFeesGhs(cross);
      const areas = Array.isArray(data.areas) ? data.areas : [];
      setLaunchAreas(areas);
      return {
        baseDeliveryFeeGhs: feeOr(data.baseDeliveryFeeGhs, 8),
        feeMinGhs: feeOr(data.feeMinGhs, 1),
        feeMaxGhs: feeOr(data.feeMaxGhs, 30),
        gasDeliveryFeeGhs: feeOr(data.gasDeliveryFeeGhs, 10),
        wellnessDeliveryFeeGhs: feeOr(data.wellnessDeliveryFeeGhs, 15),
        staticDeliveryFeeGhs: feeOr(data.staticDeliveryFeeGhs, 8),
        staticShoppingFeeGhs: feeOr(data.staticShoppingFeeGhs, 10),
        momoFeePct: feeOr(data.momoFeePct, 3),
        momoFeeFloorGhs: feeOr(data.momoFeeFloorGhs, 1),
        momoFeeCapGhs: feeOr(data.momoFeeCapGhs, 20),
        crossAreaFeesGhs: cross,
        areas,
        gasCylinders:
          Array.isArray(data.gasCylinders) && data.gasCylinders.length > 0
            ? data.gasCylinders
            : DEFAULT_GAS_CYLINDERS,
      };
    },
    {
      staleTime: 60_000,
      onSuccess: (data) => {
        setBaseDeliveryFeeGhs(data.baseDeliveryFeeGhs);
        setCrossAreaFeesGhs(data.crossAreaFeesGhs);
        setLaunchAreas(data.areas);
      },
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

export const useGasCylinders = (): GasCylinderOption[] => {
  const { data } = useDeliveryConfig();
  return data?.gasCylinders ?? DEFAULT_GAS_CYLINDERS;
};

export const useWellnessDeliveryFeeGhs = (): number => {
  const { data } = useDeliveryConfig();
  return data?.wellnessDeliveryFeeGhs ?? 15;
};
