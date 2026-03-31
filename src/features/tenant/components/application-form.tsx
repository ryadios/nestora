"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Loader2, Tag } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
    type ApplicationFormData,
    submitApplication,
} from "../actions/application-actions";

const applicationFormSchema = z.object({
    roomId: z.string(),
    message: z.string().optional(),
    preferredMoveIn: z.date().optional(),
    brokerReferralCode: z.string().optional(),
});

type ApplicationFormProps = {
    roomId: string;
    defaultReferralCode?: string;
};

export function ApplicationForm({
    roomId,
    defaultReferralCode,
}: ApplicationFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<ApplicationFormData>({
        resolver: zodResolver(applicationFormSchema),
        defaultValues: {
            roomId,
            message: "",
            brokerReferralCode: defaultReferralCode || "",
        },
    });

    async function onSubmit(data: ApplicationFormData) {
        setIsSubmitting(true);

        try {
            await submitApplication(data);
            toast.success("Application submitted successfully");
        } catch (error) {
            const message =
                error instanceof Error ? error.message : "An error occurred";
            toast.error(message);
            setIsSubmitting(false);
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                    control={form.control}
                    name="preferredMoveIn"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                            <FormLabel>Preferred Move-in Date</FormLabel>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <FormControl>
                                        <Button
                                            variant="outline"
                                            className={cn(
                                                "w-full pl-3 text-left font-normal",
                                                !field.value &&
                                                    "text-muted-foreground"
                                            )}
                                        >
                                            {field.value ? (
                                                format(field.value, "PPP")
                                            ) : (
                                                <span>Pick a date</span>
                                            )}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                        </Button>
                                    </FormControl>
                                </PopoverTrigger>
                                <PopoverContent
                                    className="w-auto p-0"
                                    align="start"
                                >
                                    <Calendar
                                        mode="single"
                                        selected={field.value}
                                        onSelect={field.onChange}
                                        disabled={(date) => date < new Date()}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                            <FormDescription>
                                When would you like to move in?
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="brokerReferralCode"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>
                                Broker's Referral Code (Optional)
                            </FormLabel>
                            <FormControl>
                                <div className="flex items-center space-x-2">
                                    <Tag className="h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="Enter broker's referral code"
                                        {...field}
                                    />
                                </div>
                            </FormControl>
                            <FormDescription>
                                If you were referred by a broker, enter their
                                referral code here
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Message to Owner (Optional)</FormLabel>
                            <FormControl>
                                <Textarea
                                    placeholder="Tell the owner why you're interested in this property..."
                                    className="min-h-[120px]"
                                    {...field}
                                />
                            </FormControl>
                            <FormDescription>
                                Introduce yourself and explain why you're a good
                                fit
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="flex justify-end gap-4">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={isSubmitting}
                    >
                        Cancel
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        Submit Application
                    </Button>
                </div>
            </form>
        </Form>
    );
}
