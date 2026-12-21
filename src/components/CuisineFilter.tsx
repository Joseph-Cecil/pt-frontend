import { cuisineList } from "@/config/restaurant-options-config";
import { Check, ChevronDown, ChevronUp, X } from "lucide-react";
import { ChangeEvent } from "react";
import { cn } from "@/lib/utils";

type Props = {
  onChange: (cuisines: string[]) => void;
  selectedCuisines: string[];
  isExpanded: boolean;
  onExpandedClick: () => void;
};

const CuisineFilter = ({
  onChange,
  selectedCuisines,
  isExpanded,
  onExpandedClick,
}: Props) => {
  const handleCuisineChange = (event: ChangeEvent<HTMLInputElement>) => {
    const clickedCuisine = event.target.value;
    const isChecked = event.target.checked;

    const newCuisinesList = isChecked
      ? [...selectedCuisines, clickedCuisine]
      : selectedCuisines.filter((cuisine) => cuisine !== clickedCuisine);
    onChange(newCuisinesList);
  };

  const handleCuisinesReset = () => onChange([]);

  return (
    <div className="space-y-3 font-friendly text-ago-ink">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold">
          Categories
          {selectedCuisines.length > 0 && (
            <span className="ml-2 rounded-full bg-ago-green-tint px-2 py-0.5 text-xs tabular-nums text-ago-green-deep">
              {selectedCuisines.length} selected
            </span>
          )}
        </h3>
        {selectedCuisines.length > 0 && (
          <button
            type="button"
            onClick={handleCuisinesReset}
            className="flex items-center gap-1 text-sm font-bold text-ago-green hover:text-ago-green-deep"
          >
            <X className="size-3.5" aria-hidden />
            Clear
          </button>
        )}
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-2">
        {cuisineList
          .slice(0, isExpanded ? cuisineList.length : 6)
          .map((cuisine) => {
            const isSelected = selectedCuisines.includes(cuisine);

            return (
              <label
                key={cuisine}
                className={cn(
                  "relative flex h-10 cursor-pointer items-center rounded-full border px-3.5 text-sm font-medium transition-colors focus-within:ring-4 focus-within:ring-ago-sun",
                  isSelected
                    ? "border-ago-green bg-ago-green font-bold text-white"
                    : "border-ago-line bg-white text-ago-ink hover:border-ago-green"
                )}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  value={cuisine}
                  checked={isSelected}
                  onChange={handleCuisineChange}
                />
                {isSelected && <Check className="mr-1 size-3.5 shrink-0" aria-hidden />}
                <span className="truncate">{cuisine}</span>
              </label>
            );
          })}
      </div>

      {/* Expand/Collapse button */}
      {cuisineList.length > 6 && (
        <button
          type="button"
          onClick={onExpandedClick}
          className="flex h-11 w-full items-center justify-center gap-1 text-sm font-bold text-ago-green hover:text-ago-green-deep"
        >
          {isExpanded ? (
            <>
              Show less
              <ChevronUp className="size-4" aria-hidden />
            </>
          ) : (
            <>
              Show all ({cuisineList.length})
              <ChevronDown className="size-4" aria-hidden />
            </>
          )}
        </button>
      )}
    </div>
  );
};

export default CuisineFilter;
