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
          ? 'bg-white border-ago-line shadow-sm' 
          : 'bg-white border-ago-line hover:bg-ago-sand'
        }`}
    >
      <Checkbox
        className={isChecked ? 'text-ago-green-deep border-ago-green' : ''}
        checked={isChecked}
        onCheckedChange={(checked) => {
          if (checked) {
            field.onChange([...field.value, cuisine]);
          } else {
            field.onChange(field.value.filter((value: string) => value !== cuisine));
          }
        }}
      />
      <span className={`text-sm ${isChecked ? 'font-medium text-ago-ink' : 'text-ago-ink'}`}>
        {cuisine}
      </span>
    </label>
  );
};

export default CuisineCheckbox;