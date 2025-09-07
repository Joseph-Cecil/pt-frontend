import { Checkbox } from "@/components/ui/checkbox";
import { ControllerRenderProps } from "react-hook-form";

type Props = {
  cuisine: string;
  field: ControllerRenderProps<any, "cuisines">;
};

const CuisineCheckbox = ({ cuisine, field }: Props) => {
  const isChecked = field.value.includes(cuisine);

  return (
    <label 
      className={`flex items-center gap-2 p-3 rounded-lg border transition-all cursor-pointer
        ${isChecked 
          ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800/30 shadow-sm' 
          : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50'
        }`}
    >
      <Checkbox
        className={isChecked ? 'text-orange-600 border-orange-300' : ''}
        checked={isChecked}
        onCheckedChange={(checked) => {
          if (checked) {
            field.onChange([...field.value, cuisine]);
          } else {
            field.onChange(field.value.filter((value: string) => value !== cuisine));
          }
        }}
      />
      <span className={`text-sm ${isChecked ? 'font-medium text-orange-900 dark:text-orange-200' : 'text-gray-700 dark:text-gray-300'}`}>
        {cuisine}
      </span>
    </label>
  );
};

export default CuisineCheckbox;