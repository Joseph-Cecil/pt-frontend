import { useState, useRef, useEffect, useId } from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface CustomDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
  disabled?: boolean;
  icon?: any;
  label?: string;
}

const CustomDropdown = ({
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
  icon: Icon,
  label
}: CustomDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const labelId = useId();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div className="relative font-friendly" ref={dropdownRef}>
      {label && (
        <span
          id={labelId}
          className="mb-1.5 block text-xs font-bold uppercase tracking-[0.08em] text-ago-muted"
        >
          {label}
        </span>
      )}
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-labelledby={label ? labelId : undefined}
        className={cn(
          "flex h-14 w-full items-center justify-between gap-2 rounded-2xl border bg-white px-4 text-left transition-[border-color,box-shadow] duration-150",
          disabled
            ? "cursor-not-allowed border-ago-line bg-ago-sand opacity-60"
            : "cursor-pointer border-ago-line hover:border-ago-green",
          isOpen && !disabled && "border-ago-green ring-4 ring-ago-green-tint"
        )}
        disabled={disabled}
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {Icon && (
            <Icon
              className={cn("size-5 shrink-0", selectedOption ? "text-ago-green" : "text-ago-muted")}
              aria-hidden
            />
          )}
          <span
            className={cn(
              "truncate text-[15px]",
              selectedOption ? "font-bold text-ago-ink" : "text-ago-muted"
            )}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>
        <ChevronDown
          className={cn(
            "size-5 shrink-0 text-ago-muted transition-transform duration-300",
            isOpen && "rotate-180 text-ago-green"
          )}
          aria-hidden
        />
      </button>

      {isOpen && !disabled && (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-2xl border border-ago-line bg-white p-1.5 shadow-lg">
          <div className="max-h-64 overflow-y-auto" role="listbox">
            {options.length === 0 ? (
              <div className="px-4 py-3 text-center text-sm text-ago-muted">
                No options available
              </div>
            ) : (
              options.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={option.value === value}
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-[15px] transition-colors duration-150",
                    option.value === value
                      ? "bg-ago-green-tint font-bold text-ago-green-deep"
                      : "text-ago-ink hover:bg-ago-sand"
                  )}
                >
                  <span>{option.label}</span>
                  {option.value === value && (
                    <Check className="size-4 text-ago-green" aria-hidden />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomDropdown;
