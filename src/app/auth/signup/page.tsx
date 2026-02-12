import { AuthLayout } from "@/features/auth/components/auth-layout";
import { SignInForm } from "@/features/auth/components/sign-in-form";

export default function SignupPage() {
    return (
        <AuthLayout>
            <SignInForm />
        </AuthLayout>
    );
}
