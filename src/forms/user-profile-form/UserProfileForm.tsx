import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { User } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { User as UserIcon, Phone, MapPin, Home, Mail, Loader2 } from "lucide-react";
import { m } from "framer-motion";
import { useGeoAreas, persistHomeAreaId } from "@/api/geoApi";

const formSchema = z.object({
    email: z.string().optional(),
    name: z.string().min(1, "Name is required"),
    phoneNumber: z.string().min(1, "Phone number is required"),
    areaName: z.string().min(1, "Area name is required"),
    streetName: z.string().min(1, "Street name is required"),
    houseNumber: z.string().min(1, "House number is required"),
})

export type UserFormData = z.infer<typeof formSchema>;

type Props = {
    currentUser: User;
    onSave: (userProfileData: UserFormData) => void;
    isLoading: boolean;
    title?: string;
    buttonText?: string;
}

const cardClass =
    "rounded-2xl border border-ago-sun-tint bg-white p-6 shadow-[0_12px_28px_-18px_rgba(234,88,12,0.35)]";

const UserProfileForm = ({
    onSave, 
    isLoading, 
    currentUser, 
    title = "Profile Settings", 
    buttonText = "Save Changes"
}: Props) => {
    const { areas } = useGeoAreas();
    const form = useForm<UserFormData>({
        resolver: zodResolver(formSchema),
        defaultValues: currentUser,
    });

    useEffect(() => {
        form.reset(currentUser);
    }, [currentUser, form]);   

    return (
        <m.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSave)} className="space-y-6">
                    <div className={cardClass}>
                        <div className="mb-2 flex items-center gap-3">
                            <div className="rounded-lg bg-ago-sun-tint p-2">
                                <UserIcon className="h-5 w-5 text-ago-green-deep" />
                            </div>
                            <h2 className="text-xl font-semibold text-balance text-ago-ink md:text-2xl">
                                {title}
                            </h2>
                        </div>
                        <FormDescription className="text-pretty text-ago-muted">
                            Manage your account settings and delivery information
                        </FormDescription>
                    </div>

                    <div className={`${cardClass} space-y-6`}>
                        <h3 className="text-lg font-medium text-ago-ink">
                            Personal Information
                        </h3>
                        
                        <div className="grid gap-6 md:grid-cols-2">
                            <FormField 
                                control={form.control} 
                                name="email" 
                                render={({field}) => (
                                    <FormItem>
                                        <FormLabel className="flex items-center gap-2 text-ago-ink">
                                            <Mail className="h-4 w-4 text-ago-muted" />
                                            Email Address
                                        </FormLabel> 
                                        <FormControl>
                                            <Input 
                                                {...field} 
                                                disabled 
                                                className="border-ago-sun-tint bg-ago-sand text-ago-muted"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} 
                            />

                            <FormField 
                                control={form.control} 
                                name="name" 
                                render={({field}) => (
                                    <FormItem>
                                        <FormLabel className="flex items-center gap-2 text-ago-ink">
                                            <UserIcon className="h-4 w-4 text-ago-muted" />
                                            Full Name
                                        </FormLabel> 
                                        <FormControl>
                                            <Input 
                                                {...field} 
                                                placeholder="Enter your full name"
                                                className="border-ago-sun-tint"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} 
                            />

                            <FormField 
                                control={form.control} 
                                name="phoneNumber" 
                                render={({field}) => (
                                    <FormItem className="md:col-span-2">
                                        <FormLabel className="flex items-center gap-2 text-ago-ink">
                                            <Phone className="h-4 w-4 text-ago-muted" />
                                            Phone Number
                                        </FormLabel> 
                                        <FormControl>
                                            <Input 
                                                {...field} 
                                                placeholder="+233 XX XXX XXXX"
                                                type="tel"
                                                className="border-ago-sun-tint"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} 
                            />
                        </div>
                    </div>

                    <div className={`${cardClass} space-y-6`}>
                        <h3 className="mb-4 flex items-center gap-2 text-lg font-medium text-ago-ink">
                            <MapPin className="h-5 w-5 text-ago-green-deep" />
                            Delivery Address
                        </h3>
                        
                        <div className="grid gap-6 md:grid-cols-3">
                            <FormField 
                                control={form.control} 
                                name="areaName" 
                                render={({field}) => (
                                    <FormItem>
                                        <FormLabel className="text-ago-ink">My area</FormLabel> 
                                        <FormControl>
                                            <select
                                                {...field}
                                                className="flex h-10 w-full rounded-md border border-ago-sun-tint bg-background px-3 py-2 text-sm"
                                                onChange={(e) => {
                                                    field.onChange(e);
                                                    const picked = areas.find((a) => a.name === e.target.value);
                                                    if (picked) persistHomeAreaId(picked._id);
                                                }}
                                            >
                                                <option value="">Select your area</option>
                                                {areas.map((area) => (
                                                    <option key={area._id} value={area.name}>
                                                        {area.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} 
                            />

                            <FormField 
                                control={form.control} 
                                name="streetName" 
                                render={({field}) => (
                                    <FormItem>
                                        <FormLabel className="text-ago-ink">Street Name</FormLabel> 
                                        <FormControl>
                                            <Input 
                                                {...field} 
                                                placeholder="e.g., Independence Avenue"
                                                className="border-ago-sun-tint"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} 
                            />

                            <FormField 
                                control={form.control} 
                                name="houseNumber" 
                                render={({field}) => (
                                    <FormItem>
                                        <FormLabel className="flex items-center gap-2 text-ago-ink">
                                            <Home className="h-4 w-4 text-ago-muted" />
                                            House Number
                                        </FormLabel> 
                                        <FormControl>
                                            <Input 
                                                {...field} 
                                                placeholder="e.g., 123"
                                                className="border-ago-sun-tint"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} 
                            />
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <Button 
                            type="submit" 
                            disabled={isLoading}
                            className="bg-ago-green-deep px-8 text-white hover:bg-ago-green-deep"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                buttonText
                            )}
                        </Button>
                    </div>
                </form>
            </Form>
        </m.div>
    );
}

export default UserProfileForm;
