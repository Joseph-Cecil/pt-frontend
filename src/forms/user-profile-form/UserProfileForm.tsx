import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { User } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { User as UserIcon, Phone, MapPin, Home, Mail, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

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

const UserProfileForm = ({
    onSave, 
    isLoading, 
    currentUser, 
    title = "Profile Settings", 
    buttonText = "Save Changes"
}: Props) => {
    const form = useForm<UserFormData>({
        resolver: zodResolver(formSchema),
        defaultValues: currentUser,
    });

    useEffect(() => {
        form.reset(currentUser);
    }, [currentUser, form]);   

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSave)} className="space-y-8">
                    {/* Header */}
                    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
                                <UserIcon className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                            </div>
                            <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                                {title}
                            </h2>
                        </div>
                        <FormDescription className="text-gray-600 dark:text-gray-400">
                            Manage your account settings and delivery information
                        </FormDescription>
                    </div>

                    {/* Personal Information */}
                    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 p-6 space-y-6">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
                            Personal Information
                        </h3>
                        
                        <div className="grid gap-6 md:grid-cols-2">
                            <FormField 
                                control={form.control} 
                                name="email" 
                                render={({field}) => (
                                    <FormItem>
                                        <FormLabel className="flex items-center gap-2">
                                            <Mail className="w-4 h-4 text-gray-500" />
                                            Email Address
                                        </FormLabel> 
                                        <FormControl>
                                            <Input 
                                                {...field} 
                                                disabled 
                                                className="bg-gray-50 dark:bg-gray-800"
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
                                        <FormLabel className="flex items-center gap-2">
                                            <UserIcon className="w-4 h-4 text-gray-500" />
                                            Full Name
                                        </FormLabel> 
                                        <FormControl>
                                            <Input 
                                                {...field} 
                                                placeholder="Enter your full name"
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
                                        <FormLabel className="flex items-center gap-2">
                                            <Phone className="w-4 h-4 text-gray-500" />
                                            Phone Number
                                        </FormLabel> 
                                        <FormControl>
                                            <Input 
                                                {...field} 
                                                placeholder="+233 XX XXX XXXX"
                                                type="tel"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} 
                            />
                        </div>
                    </div>

                    {/* Delivery Address */}
                    <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 p-6 space-y-6">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-orange-600" />
                            Delivery Address
                        </h3>
                        
                        <div className="grid gap-6 md:grid-cols-3">
                            <FormField 
                                control={form.control} 
                                name="areaName" 
                                render={({field}) => (
                                    <FormItem>
                                        <FormLabel>Area Name</FormLabel> 
                                        <FormControl>
                                            <Input 
                                                {...field} 
                                                placeholder="e.g., Accra Central"
                                            />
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
                                        <FormLabel>Street Name</FormLabel> 
                                        <FormControl>
                                            <Input 
                                                {...field} 
                                                placeholder="e.g., Independence Avenue"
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
                                        <FormLabel className="flex items-center gap-2">
                                            <Home className="w-4 h-4 text-gray-500" />
                                            House Number
                                        </FormLabel> 
                                        <FormControl>
                                            <Input 
                                                {...field} 
                                                placeholder="e.g., 123"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} 
                            />
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-end">
                        <Button 
                            type="submit" 
                            disabled={isLoading}
                            className="bg-orange-600 hover:bg-orange-700 text-white px-8"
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
        </motion.div>
    );
}

export default UserProfileForm;