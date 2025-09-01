import { cuisineList } from "@/config/restuarant-options-config";
import { Check, ChevronDown, ChevronUp, X } from "lucide-react";
import { ChangeEvent } from "react";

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
    <div className="space-y-3">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-medium text-gray-900">Cuisines</h3>
        {selectedCuisines.length > 0 && (
          <button
            onClick={handleCuisinesReset}
            className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
          >
            <X className="w-3 h-3" />
            Clear
          </button>
        )}
      </div>

      {/* Selected count badge */}
      {selectedCuisines.length > 0 && (
        <div className="text-xs text-orange-600 font-medium">
          {selectedCuisines.length} selected
        </div>
      )}

      {/* Cuisine options - Compact grid layout */}
      <div className="grid grid-cols-2 gap-2">
        {cuisineList
          .slice(0, isExpanded ? cuisineList.length : 6)
          .map((cuisine) => {
            const isSelected = selectedCuisines.includes(cuisine);

            return (
              <label
                key={cuisine}
                className={`
                  relative flex items-center justify-center cursor-pointer
                  text-xs font-medium py-2 px-3 rounded-lg border transition-all
                  ${isSelected
                    ? "bg-orange-50 border-orange-500 text-orange-700"
                    : "bg-white border-gray-200 text-gray-700 hover:border-gray-300"
                  }
                `}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  value={cuisine}
                  checked={isSelected}
                  onChange={handleCuisineChange}
                />
                {isSelected && (
                  <Check className="w-3 h-3 mr-1 flex-shrink-0" />
                )}
                <span className="truncate">{cuisine}</span>
              </label>
            );
          })}
      </div>

      {/* Expand/Collapse button */}
      {cuisineList.length > 6 && (
        <button
          onClick={onExpandedClick}
          className="w-full flex items-center justify-center gap-1 text-xs text-gray-600 hover:text-gray-900 py-1"
        >
          {isExpanded ? (
            <>
              Show less
              <ChevronUp className="w-3 h-3" />
            </>
          ) : (
            <>
              Show all ({cuisineList.length})
              <ChevronDown className="w-3 h-3" />
            </>
          )}
        </button>
      )}
    </div>
  );
};

export default CuisineFilter;