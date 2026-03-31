"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { authClient } from "@/lib/auth-client";
import { RoleSelector } from "./role-selector";

const signUpSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    role: z.enum(["tenant", "owner"]),
});

const signInSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});

type SignUpValues = z.infer<typeof signUpSchema>;
type SignInValues = z.infer<typeof signInSchema>;
type FormValues = SignUpValues | SignInValues;

export function SignInForm() {
    const router = useRouter();
    const [isSignUp, setIsSignUp] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);

    const form = useForm<FormValues>({
        resolver: zodResolver(isSignUp ? signUpSchema : signInSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            role: "tenant",
        },
    });

    async function onSubmit(values: SignUpValues | SignInValues) {
        setIsLoading(true);

        try {
            if (isSignUp) {
                const signUpValues = values as SignUpValues;

                // Create account
                const response = await authClient.signUp.email({
                    email: signUpValues.email,
                    password: signUpValues.password,
                    name: signUpValues.name,
                    callbackURL:
                        signUpValues.role === "owner"
                            ? "/dashboard/owner"
                            : "/dashboard/tenant",
                });

                // Update role via API
                if (signUpValues.role === "owner") {
                    await fetch("/api/auth/update-role", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ role: "owner" }),
                    });
                }

                toast.success("Account created successfully");
                router.push(
                    signUpValues.role === "owner"
                        ? "/dashboard/owner"
                        : "/dashboard/tenant"
                );
            } else {
                const signInValues = values as SignInValues;
                const response = await authClient.signIn.email({
                    email: signInValues.email,
                    password: signInValues.password,
                });

                if (response.data) {
                    toast.success("Signed in successfully");
                    const userRole = response.data.user.role;
                    router.push(
                        userRole === "owner"
                            ? "/dashboard/owner"
                            : "/dashboard/tenant"
                    );
                }
            }
        } catch (error) {
            const errorMessage =
                error instanceof Error ? error.message : "An error occurred";
            toast.error(errorMessage);
        } finally {
            setIsLoading(false);
        }
    }

    async function handleGoogleSignIn() {
        setIsGoogleLoading(true);
        console.log("Tryna do something");
        try {
            const res = await authClient.signIn.social({
                provider: "google",
                callbackURL: "/dashboard/tenant",
            });
            console.log(res);
        } catch (error) {
            const errorMessage =
                error instanceof Error
                    ? error.message
                    : "Google sign-in failed";
            toast.error(errorMessage);
            setIsGoogleLoading(false);
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    {isSignUp ? "Create an account" : "Welcome back"}
                </CardTitle>
                <CardDescription>
                    {isSignUp
                        ? "Sign up to get started with Nestora"
                        : "Sign in to your account to continue"}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-4"
                    >
                        {isSignUp && (
                            <>
                                <FormField
                                    control={form.control}
                                    name="role"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <RoleSelector
                                                    value={field.value}
                                                    onChange={field.onChange}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Name</FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="John Doe"
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </>
                        )}
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="email"
                                            placeholder="you@example.com"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Password</FormLabel>
                                    <FormControl>
                                        <Input
                                            type="password"
                                            placeholder="••••••••"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button
                            type="submit"
                            className="w-full"
                            disabled={isLoading}
                        >
                            {isLoading && (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            )}
                            {isSignUp ? "Sign up" : "Sign in"}
                        </Button>
                    </form>
                </Form>

                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <Separator />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-card px-2 text-muted-foreground">
                            Or continue with
                        </span>
                    </div>
                </div>

                <Button
                    variant="outline"
                    className="w-full"
                    onClick={handleGoogleSignIn}
                    disabled={isGoogleLoading}
                >
                    {isGoogleLoading ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                            <path
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                fill="#4285F4"
                            />
                            <path
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                fill="#34A853"
                            />
                            <path
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                fill="#FBBC05"
                            />
                            <path
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                fill="#EA4335"
                            />
                        </svg>
                    )}
                    Continue with Google
                </Button>

                <div className="text-center text-sm">
                    {isSignUp ? (
                        <>
                            Already have an account?{" "}
                            <Button
                                variant="link"
                                className="p-0"
                                onClick={() => setIsSignUp(false)}
                            >
                                Sign in
                            </Button>
                        </>
                    ) : (
                        <>
                            Don't have an account?{" "}
                            <Button
                                variant="link"
                                className="p-0"
                                onClick={() => setIsSignUp(true)}
                            >
                                Sign up
                            </Button>
                        </>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
