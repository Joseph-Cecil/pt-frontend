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
          ? 'bg-paper dark:bg-gold/10 border-divider dark:border-divider shadow-sm' 
          : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50'
        }`}
    >
      <Checkbox
        className={isChecked ? 'text-gold-deep border-gold' : ''}
        checked={isChecked}
        onCheckedChange={(checked) => {
          if (checked) {
            field.onChange([...field.value, cuisine]);
          } else {
            field.onChange(field.value.filter((value: string) => value !== cuisine));
          }
        }}
      />
      <span className={`text-sm ${isChecked ? 'font-medium text-ink dark:text-gold/40' : 'text-gray-700 dark:text-gray-300'}`}>
        {cuisine}
      </span>
    </label>
  );
};

export default CuisineCheckbox;