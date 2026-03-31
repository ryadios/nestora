import { format } from "date-fns";
import { CreditCard, FileText, Home, MapPin, Tag, Wrench } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { requireTenant } from "@/lib/auth-utils";
import prisma from "@/lib/db";

export default async function TenantRentalPage() {
    const session = await requireTenant();

    // Get active rental agreement
    const agreement = await prisma.rentalAgreement.findFirst({
        where: {
            tenantId: session.user.id,
            status: "active",
        },
        include: {
            room: {
                include: {
                    images: {
                        orderBy: { order: "asc" },
                        take: 1,
                    },
                },
            },
            owner: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    image: true,
                },
            },
            application: {
                select: {
                    brokerReferralCode: true,
                },
            },
            payments: {
                where: {
                    status: {
                        in: ["pending", "processing"],
                    },
                },
                orderBy: { dueDate: "asc" },
                take: 1,
            },
        },
    });

    if (!agreement) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        My Rental
                    </h1>
                    <p className="text-muted-foreground">
                        View your current rental information
                    </p>
                </div>

                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <Home className="h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">
                            No Active Rental
                        </h3>
                        <p className="text-muted-foreground text-center max-w-sm mb-4">
                            You don't have an active rental yet. Browse listings
                            and apply to get started.
                        </p>
                        <Button asChild>
                            <Link href="/dashboard/tenant/listings">
                                Browse Listings
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const nextPayment = agreement.payments[0];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">My Rental</h1>
                <p className="text-muted-foreground">
                    Your current rental information and details
                </p>
            </div>

            {/* Property Info */}
            <Card>
                <CardHeader>
                    <div className="flex items-start gap-4">
                        {agreement.room.images[0] && (
                            <div className="h-24 w-24 rounded-lg overflow-hidden bg-muted shrink-0">
                                <img
                                    src={agreement.room.images[0].url}
                                    alt={agreement.room.name}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                        )}
                        <div className="flex-1">
                            <CardTitle className="text-2xl">
                                {agreement.room.name}
                            </CardTitle>
                            <CardDescription className="flex items-center gap-1.5 mt-1">
                                <MapPin className="h-4 w-4" />
                                {agreement.room.location}
                            </CardDescription>
                            <Badge variant="default" className="mt-2">
                                Active Rental
                            </Badge>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <Separator />

                    <div className="grid gap-6 md:grid-cols-2">
                        <div>
                            <p className="text-sm text-muted-foreground mb-2">
                                Monthly Rent
                            </p>
                            <p className="text-2xl font-bold">
                                ₹{agreement.monthlyRent.toLocaleString()}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground mb-2">
                                Security Deposit
                            </p>
                            <p className="text-2xl font-bold">
                                ₹{agreement.securityDeposit.toLocaleString()}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground mb-2">
                                Lease Start
                            </p>
                            <p className="font-medium">
                                {format(new Date(agreement.startDate), "PPP")}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground mb-2">
                                Lease End
                            </p>
                            <p className="font-medium">
                                {format(new Date(agreement.endDate), "PPP")}
                            </p>
                        </div>
                    </div>

                    {nextPayment && (
                        <>
                            <Separator />
                            <div className="bg-muted/50 rounded-lg p-4">
                                <div className="flex items-center justify-between mb-3">
                                    <p className="font-semibold">
                                        Next Payment Due
                                    </p>
                                    <Badge variant="outline">
                                        {format(
                                            new Date(nextPayment.dueDate),
                                            "PPP"
                                        )}
                                    </Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                    <p className="text-2xl font-bold">
                                        ₹{nextPayment.amount.toLocaleString()}
                                    </p>
                                    <Button asChild>
                                        <Link
                                            href={`/dashboard/tenant/payments/checkout?payment_id=${nextPayment.id}`}
                                        >
                                            <CreditCard className="mr-2 h-4 w-4" />
                                            Pay Now
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Owner Info */}
            <Card>
                <CardHeader>
                    <CardTitle>Property Owner</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-4">
                        <Avatar className="h-12 w-12">
                            <AvatarImage
                                src={agreement.owner.image ?? undefined}
                                alt={agreement.owner.name}
                            />
                            <AvatarFallback>
                                {agreement.owner.name[0]}
                            </AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-medium">
                                {agreement.owner.name}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {agreement.owner.email}
                            </p>
                        </div>
                    </div>

                    {agreement.application?.brokerReferralCode && (
                        <div className="mt-4 p-4 bg-muted rounded-lg">
                            <p className="text-sm font-medium mb-1 flex items-center gap-1.5">
                                <Tag className="h-4 w-4" />
                                Broker's Referral Code
                            </p>
                            <p className="text-sm text-muted-foreground font-mono">
                                {agreement.application.brokerReferralCode}
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Quick Actions */}
            <div className="grid gap-4 md:grid-cols-2">
                <Button
                    variant="outline"
                    className="h-auto p-4 justify-start"
                    asChild
                >
                    <Link href="/dashboard/tenant/payments">
                        <CreditCard className="mr-3 h-5 w-5" />
                        <div className="text-left">
                            <p className="font-semibold">View Payments</p>
                            <p className="text-xs text-muted-foreground">
                                Payment history and receipts
                            </p>
                        </div>
                    </Link>
                </Button>

                <Button
                    variant="outline"
                    className="h-auto p-4 justify-start"
                    asChild
                >
                    <Link href="/dashboard/tenant/maintenance/new">
                        <Wrench className="mr-3 h-5 w-5" />
                        <div className="text-left">
                            <p className="font-semibold">Request Maintenance</p>
                            <p className="text-xs text-muted-foreground">
                                Report issues or repairs needed
                            </p>
                        </div>
                    </Link>
                </Button>
            </div>
        </div>
    );
}
