"use client";

import { format } from "date-fns";
import { CheckCircle, Loader2, Tag, User, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    approveApplication,
    rejectApplication,
} from "../actions/application-actions";

type ApplicationCardProps = {
    application: {
        id: string;
        status: string;
        message: string | null;
        preferredMoveIn: Date | null;
        createdAt: Date;
        brokerReferralCode: string | null;
        tenant: {
            id: string;
            name: string;
            email: string;
            image: string | null;
        };
        room: {
            id: string;
            name: string;
            rentPerMonth: number;
            deposit: number | null;
        };
    };
};

export function ApplicationCard({ application }: ApplicationCardProps) {
    const [isApproving, setIsApproving] = useState(false);
    const [isRejecting, setIsRejecting] = useState(false);
    const [approveDialogOpen, setApproveDialogOpen] = useState(false);
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
    const [leaseDuration, setLeaseDuration] = useState("12");
    const [ownerNotes, setOwnerNotes] = useState("");

    const isPending =
        application.status === "pending" ||
        application.status === "under_review";

    const handleApprove = async () => {
        setIsApproving(true);

        try {
            await approveApplication({
                applicationId: application.id,
                leaseDurationMonths: parseInt(leaseDuration),
                ownerNotes: ownerNotes || undefined,
            });
            toast.success("Application approved successfully");
            setApproveDialogOpen(false);
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Failed to approve application";
            toast.error(message);
        } finally {
            setIsApproving(false);
        }
    };

    const handleReject = async () => {
        setIsRejecting(true);

        try {
            await rejectApplication({
                applicationId: application.id,
                ownerNotes: ownerNotes || undefined,
            });
            toast.success("Application rejected");
            setRejectDialogOpen(false);
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Failed to reject application";
            toast.error(message);
        } finally {
            setIsRejecting(false);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "approved":
                return <Badge variant="default">Approved</Badge>;
            case "rejected":
                return <Badge variant="destructive">Rejected</Badge>;
            case "under_review":
                return <Badge variant="secondary">Under Review</Badge>;
            default:
                return <Badge variant="outline">Pending</Badge>;
        }
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <Avatar className="h-12 w-12">
                            <AvatarImage
                                src={application.tenant.image ?? undefined}
                                alt={application.tenant.name}
                            />
                            <AvatarFallback>
                                <User className="h-6 w-6" />
                            </AvatarFallback>
                        </Avatar>
                        <div>
                            <CardTitle className="text-lg">
                                {application.tenant.name}
                            </CardTitle>
                            <p className="text-sm text-muted-foreground">
                                {application.tenant.email}
                            </p>
                        </div>
                    </div>
                    {getStatusBadge(application.status)}
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                    <p className="text-sm font-medium mb-1">Property</p>
                    <p className="text-sm text-muted-foreground">
                        {application.room.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                        ₹{application.room.rentPerMonth.toLocaleString()}/month
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <p className="text-sm text-muted-foreground">
                            Applied On
                        </p>
                        <p className="font-medium text-sm">
                            {format(new Date(application.createdAt), "PPP")}
                        </p>
                    </div>
                    {application.preferredMoveIn && (
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Preferred Move-in
                            </p>
                            <p className="font-medium text-sm">
                                {format(
                                    new Date(application.preferredMoveIn),
                                    "PPP"
                                )}
                            </p>
                        </div>
                    )}
                </div>

                {application.message && (
                    <div className="p-3 bg-muted rounded-lg">
                        <p className="text-sm font-medium mb-1">
                            Message from Tenant
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {application.message}
                        </p>
                    </div>
                )}

                {application.brokerReferralCode && (
                    <div className="p-3 bg-muted rounded-lg">
                        <p className="text-sm font-medium mb-1 flex items-center gap-1.5">
                            <Tag className="h-4 w-4" />
                            Broker's Referral Code
                        </p>
                        <p className="text-sm text-muted-foreground font-mono">
                            {application.brokerReferralCode}
                        </p>
                    </div>
                )}

                {isPending && (
                    <div className="flex gap-2 pt-2">
                        <Dialog
                            open={approveDialogOpen}
                            onOpenChange={setApproveDialogOpen}
                        >
                            <DialogTrigger asChild>
                                <Button className="flex-1">
                                    <CheckCircle className="mr-2 h-4 w-4" />
                                    Approve
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>
                                        Approve Application
                                    </DialogTitle>
                                    <DialogDescription>
                                        Set the lease terms and approve this
                                        application. A rental agreement will be
                                        created automatically.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    <div>
                                        <Label htmlFor="lease-duration">
                                            Lease Duration (months)
                                        </Label>
                                        <Input
                                            id="lease-duration"
                                            type="number"
                                            min="1"
                                            max="60"
                                            value={leaseDuration}
                                            onChange={(e) =>
                                                setLeaseDuration(e.target.value)
                                            }
                                            className="mt-1.5"
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="owner-notes">
                                            Notes to Tenant (Optional)
                                        </Label>
                                        <Textarea
                                            id="owner-notes"
                                            placeholder="Welcome! Please contact me to arrange the move-in..."
                                            value={ownerNotes}
                                            onChange={(e) =>
                                                setOwnerNotes(e.target.value)
                                            }
                                            className="mt-1.5"
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button
                                        variant="outline"
                                        onClick={() =>
                                            setApproveDialogOpen(false)
                                        }
                                        disabled={isApproving}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleApprove}
                                        disabled={isApproving}
                                    >
                                        {isApproving && (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        )}
                                        Approve Application
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        <Dialog
                            open={rejectDialogOpen}
                            onOpenChange={setRejectDialogOpen}
                        >
                            <DialogTrigger asChild>
                                <Button variant="outline" className="flex-1">
                                    <XCircle className="mr-2 h-4 w-4" />
                                    Reject
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>
                                        Reject Application
                                    </DialogTitle>
                                    <DialogDescription>
                                        Are you sure you want to reject this
                                        application?
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="py-4">
                                    <Label htmlFor="reject-notes">
                                        Reason (Optional)
                                    </Label>
                                    <Textarea
                                        id="reject-notes"
                                        placeholder="Thank you for your interest, but..."
                                        value={ownerNotes}
                                        onChange={(e) =>
                                            setOwnerNotes(e.target.value)
                                        }
                                        className="mt-1.5"
                                    />
                                </div>
                                <DialogFooter>
                                    <Button
                                        variant="outline"
                                        onClick={() =>
                                            setRejectDialogOpen(false)
                                        }
                                        disabled={isRejecting}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        onClick={handleReject}
                                        disabled={isRejecting}
                                    >
                                        {isRejecting && (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        )}
                                        Reject Application
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
