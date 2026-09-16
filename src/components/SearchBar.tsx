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
        className="flex items-center gap-2.5 rounded-[4px] border border-gold bg-white px-3.5 py-2.5"
      >
        <Search className="size-[18px] text-gold" aria-hidden />
        <FormField
          control={form.control}
          name="searchQuery"
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormControl>
                <Input
                  {...field}
                  className="h-auto border-none p-0 shadow-none focus-visible:ring-0"
                  placeholder={placeHolder}
                />
              </FormControl>
            </FormItem>
          )}
        />
        <button type="submit" className="font-heading text-sm font-semibold text-gold-deep">
          Search
        </button>
      </form>
    </Form>
  );
};

export default SearchBar;
