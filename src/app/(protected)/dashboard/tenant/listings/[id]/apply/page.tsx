import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { ApplicationForm } from "@/features/tenant/components/application-form";
import { getListingDetail } from "@/features/tenant/services/listing-service";
import { requireTenant } from "@/lib/auth-utils";
import prisma from "@/lib/db";

export default async function ApplyPage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ referral?: string }>;
}) {
    const session = await requireTenant();
    const { id } = await params;
    const { referral } = await searchParams;
    const listing = await getListingDetail(id);

    if (!listing || !listing.isAvailable) {
        notFound();
    }

    // Check if user has already applied
    const existingApplication = await prisma.application.findFirst({
        where: {
            roomId: id,
            tenantId: session.user.id,
            status: {
                in: ["pending", "under_review", "approved"],
            },
        },
    });

    if (existingApplication) {
        redirect(`/dashboard/tenant/listings/${id}`);
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <Button variant="ghost" size="sm" asChild>
                <Link href={`/dashboard/tenant/listings/${id}`}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Listing
                </Link>
            </Button>

            <Card>
                <CardHeader>
                    <CardTitle>Apply for {listing.name}</CardTitle>
                    <CardDescription>
                        Submit your application to rent this property
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="mb-6 p-4 bg-muted rounded-lg">
                        <p className="text-sm font-medium mb-1">
                            Property Details
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {listing.location}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            Monthly Rent: ₹
                            {listing.rentPerMonth.toLocaleString()}
                        </p>
                        {listing.deposit && (
                            <p className="text-sm text-muted-foreground">
                                Security Deposit: ₹
                                {listing.deposit.toLocaleString()}
                            </p>
                        )}
                    </div>

                    <ApplicationForm
                        roomId={id}
                        defaultReferralCode={referral}
                    />
                </CardContent>
            </Card>
        </div>
    );
}
