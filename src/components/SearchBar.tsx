import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem } from "./ui/form";
import { Input } from "./ui/input";
import { useEffect } from "react";
import { Search } from "lucide-react";

const formSchema = z.object({
  searchQuery: z.string({
    required_error: "Shop Name is required",
  }),
});

export type SearchForm = z.infer<typeof formSchema>;

type Props = {
  onSubmit: (formData: SearchForm) => void;
  placeHolder: string;
  onReset?: () => void;
  searchQuery?: string;
};

const SearchBar = ({ onSubmit, placeHolder, searchQuery }: Props) => {
  const form = useForm<SearchForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      searchQuery: searchQuery ?? "",
    },
  });

  useEffect(() => {
    form.reset({ searchQuery: searchQuery ?? "" });
  }, [form, searchQuery]);

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex h-14 items-center gap-2.5 rounded-[18px] bg-white pl-4 pr-1.5 font-friendly text-ago-ink ring-1 ring-ago-line focus-within:ring-4 focus-within:ring-ago-sun sm:h-16 sm:pl-5 sm:pr-2"
      >
        <Search className="size-5 shrink-0 text-ago-muted" strokeWidth={2.2} aria-hidden />
        <FormField
          control={form.control}
          name="searchQuery"
          render={({ field }) => (
            <FormItem className="min-w-0 flex-1 space-y-0">
              <FormControl>
                <Input
                  {...field}
                  aria-label="Search shops and items"
                  className="h-auto border-none bg-transparent p-0 text-base shadow-none placeholder:text-ago-muted focus-visible:ring-0 focus-visible:ring-offset-0"
                  placeholder={placeHolder}
                />
              </FormControl>
            </FormItem>
          )}
        />
        <button
          type="submit"
          className="h-11 shrink-0 rounded-xl bg-ago-red px-4 text-[15px] font-bold text-white transition-transform hover:bg-ago-red-deep active:scale-[0.96] sm:h-12 sm:px-6"
        >
          Find
        </button>
      </form>
    </Form>
  );
};

export default SearchBar;
