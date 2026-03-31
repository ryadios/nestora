import { format } from "date-fns";
import { FileText, MapPin, Tag } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getTenantApplications } from "@/features/tenant/actions/application-actions";
import { requireTenant } from "@/lib/auth-utils";

export default async function TenantApplicationsPage() {
    const session = await requireTenant();
    const applications = await getTenantApplications(session.user.id);

    const getStatusVariant = (status: string) => {
        switch (status) {
            case "approved":
                return "default";
            case "rejected":
                return "destructive";
            case "under_review":
                return "secondary";
            default:
                return "outline";
        }
    };

    const formatStatus = (status: string) => {
        return status
            .replace("_", " ")
            .replace(/\b\w/g, (l) => l.toUpperCase());
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">
                    My Applications
                </h1>
                <p className="text-muted-foreground">
                    Track the status of your rental applications
                </p>
            </div>

            {applications.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">
                            No applications yet
                        </h3>
                        <p className="text-muted-foreground text-center max-w-sm mb-4">
                            Browse available listings and submit an application
                            to get started
                        </p>
                        <Button asChild>
                            <Link href="/dashboard/tenant/listings">
                                Browse Listings
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {applications.map((application) => (
                        <Card key={application.id}>
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <CardTitle className="text-xl">
                                            {application.room.name}
                                        </CardTitle>
                                        <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
                                            <MapPin className="h-4 w-4" />
                                            {application.room.location}
                                        </p>
                                    </div>
                                    <Badge
                                        variant={getStatusVariant(
                                            application.status
                                        )}
                                    >
                                        {formatStatus(application.status)}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Applied On
                                        </p>
                                        <p className="font-medium">
                                            {format(
                                                new Date(application.createdAt),
                                                "PPP"
                                            )}
                                        </p>
                                    </div>
                                    {application.preferredMoveIn && (
                                        <div>
                                            <p className="text-sm text-muted-foreground">
                                                Preferred Move-in
                                            </p>
                                            <p className="font-medium">
                                                {format(
                                                    new Date(
                                                        application.preferredMoveIn
                                                    ),
                                                    "PPP"
                                                )}
                                            </p>
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Monthly Rent
                                        </p>
                                        <p className="font-medium">
                                            ₹
                                            {application.room.rentPerMonth.toLocaleString()}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            Owner
                                        </p>
                                        <p className="font-medium">
                                            {application.room.owner.name}
                                        </p>
                                    </div>
                                </div>

                                {application.message && (
                                    <div className="mt-4 p-4 bg-muted rounded-lg">
                                        <p className="text-sm font-medium mb-1">
                                            Your Message
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {application.message}
                                        </p>
                                    </div>
                                )}

                                {application.brokerReferralCode && (
                                    <div className="mt-4 p-4 bg-muted rounded-lg">
                                        <p className="text-sm font-medium mb-1 flex items-center gap-1.5">
                                            <Tag className="h-4 w-4" />
                                            Broker's Referral Code
                                        </p>
                                        <p className="text-sm text-muted-foreground font-mono">
                                            {application.brokerReferralCode}
                                        </p>
                                    </div>
                                )}

                                {application.ownerNotes && (
                                    <div className="mt-4 p-4 bg-muted rounded-lg">
                                        <p className="text-sm font-medium mb-1">
                                            Owner's Response
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {application.ownerNotes}
                                        </p>
                                    </div>
                                )}

                                <div className="flex justify-end mt-4">
                                    <Button variant="outline" asChild>
                                        <Link
                                            href={`/dashboard/tenant/listings/${application.room.id}`}
                                        >
                                            View Property
                                        </Link>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
