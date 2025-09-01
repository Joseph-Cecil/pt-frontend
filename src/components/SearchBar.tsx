import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem } from "./ui/form";
import { Input } from "./ui/input";
import { useEffect } from "react";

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

const SearchBar = ({ onSubmit,  placeHolder, searchQuery }: Props) => {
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
        className={`flex items-center gap-1.5  flex-row rounded-[30px] p-1.5 ${
            form.formState.errors.searchQuery && "border-red-500"
        }`}
        style={{ boxShadow: "0 10px 25px rgba(0, 0, 0, 0.4)" }} 
      >
        <FormField
          control={form.control}
          name="searchQuery"
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormControl>
                <Input
                  {...field}
                  className="border-none shadow-none text-md  focus-visible:ring-0"
                  placeholder={placeHolder}
                />
              </FormControl>
            </FormItem>
          )}
        />
       
        <button 
          type="submit"
          className="cursor-pointer"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" className="cursor-pointer">
            <circle cx="11" cy="11" r="8" stroke="#f97316" strokeWidth="2" fill="none"/>
            <line x1="17" y1="17" x2="21" y2="21" stroke="#f97316" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
      </form>
    </Form>
  );
};

export default SearchBar;
