"use client";

import { format } from "date-fns";
import { Loader2, User } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { updateMaintenanceRequest } from "../actions/maintenance-actions";

type MaintenanceCardProps = {
    request: {
        id: string;
        title: string;
        description: string;
        category: string;
        priority: string;
        status: string;
        images: string[];
        createdAt: Date;
        resolvedAt: Date | null;
        resolutionNotes: string | null;
        agreement: {
            room: {
                id: string;
                name: string;
                location: string;
            };
            tenant: {
                id: string;
                name: string;
                email: string;
                image: string | null;
            };
        };
    };
};

export function MaintenanceCard({ request }: MaintenanceCardProps) {
    const [isUpdating, setIsUpdating] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [newStatus, setNewStatus] = useState(request.status);
    const [resolutionNotes, setResolutionNotes] = useState(
        request.resolutionNotes || ""
    );

    const handleUpdate = async () => {
        setIsUpdating(true);

        try {
            await updateMaintenanceRequest({
                requestId: request.id,
                status: newStatus as "reported" | "in_progress" | "completed",
                resolutionNotes: resolutionNotes || undefined,
            });
            toast.success("Maintenance request updated");
            setDialogOpen(false);
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Failed to update request";
            toast.error(message);
        } finally {
            setIsUpdating(false);
        }
    };

    const getStatusVariant = (status: string) => {
        switch (status) {
            case "completed":
                return "default";
            case "in_progress":
                return "secondary";
            default:
                return "outline";
        }
    };

    const getPriorityVariant = (priority: string) => {
        switch (priority) {
            case "urgent":
                return "destructive";
            case "high":
                return "default";
            default:
                return "secondary";
        }
    };

    const formatLabel = (text: string) => {
        return text.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase());
    };

    const isActionable = request.status !== "completed";

    return (
        <Card>
            <CardHeader>
                <div className="flex items-start justify-between">
                    <div className="flex-1">
                        <CardTitle className="text-xl">
                            {request.title}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                            {request.agreement.room.name}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Badge variant={getPriorityVariant(request.priority)}>
                            {formatLabel(request.priority)}
                        </Badge>
                        <Badge variant={getStatusVariant(request.status)}>
                            {formatLabel(request.status)}
                        </Badge>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                        <AvatarImage
                            src={request.agreement.tenant.image ?? undefined}
                            alt={request.agreement.tenant.name}
                        />
                        <AvatarFallback>
                            <User className="h-5 w-5" />
                        </AvatarFallback>
                    </Avatar>
                    <div>
                        <p className="font-medium text-sm">
                            {request.agreement.tenant.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {request.agreement.tenant.email}
                        </p>
                    </div>
                </div>

                <div>
                    <p className="text-sm text-muted-foreground mb-1">
                        Description
                    </p>
                    <p className="text-sm">{request.description}</p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <div>
                        <p className="text-sm text-muted-foreground">
                            Category
                        </p>
                        <p className="font-medium text-sm">
                            {formatLabel(request.category)}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">
                            Reported
                        </p>
                        <p className="font-medium text-sm">
                            {format(new Date(request.createdAt), "PPP")}
                        </p>
                    </div>
                    {request.resolvedAt && (
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Resolved
                            </p>
                            <p className="font-medium text-sm">
                                {format(new Date(request.resolvedAt), "PPP")}
                            </p>
                        </div>
                    )}
                </div>

                {request.resolutionNotes && (
                    <div className="bg-muted/50 rounded-lg p-4">
                        <p className="text-sm font-medium mb-1">
                            Resolution Notes
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {request.resolutionNotes}
                        </p>
                    </div>
                )}

                {request.images.length > 0 && (
                    <div>
                        <p className="text-sm text-muted-foreground mb-2">
                            Photos
                        </p>
                        <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                            {request.images.map((image, index) => (
                                <div
                                    key={index}
                                    className="aspect-square rounded-lg overflow-hidden bg-muted"
                                >
                                    <img
                                        src={image}
                                        alt={`Issue photo ${index + 1}`}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {isActionable && (
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                        <DialogTrigger asChild>
                            <Button className="w-full">Update Status</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>
                                    Update Maintenance Request
                                </DialogTitle>
                                <DialogDescription>
                                    Update the status and add resolution notes
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                                <div>
                                    <Label htmlFor="status">Status</Label>
                                    <Select
                                        value={newStatus}
                                        onValueChange={setNewStatus}
                                    >
                                        <SelectTrigger
                                            id="status"
                                            className="mt-1.5"
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="reported">
                                                Reported
                                            </SelectItem>
                                            <SelectItem value="in_progress">
                                                In Progress
                                            </SelectItem>
                                            <SelectItem value="completed">
                                                Completed
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label htmlFor="notes">
                                        Resolution Notes
                                    </Label>
                                    <Textarea
                                        id="notes"
                                        placeholder="Add any notes about the resolution..."
                                        value={resolutionNotes}
                                        onChange={(e) =>
                                            setResolutionNotes(e.target.value)
                                        }
                                        className="mt-1.5"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button
                                    variant="outline"
                                    onClick={() => setDialogOpen(false)}
                                    disabled={isUpdating}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleUpdate}
                                    disabled={isUpdating}
                                >
                                    {isUpdating && (
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    )}
                                    Update
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                )}
            </CardContent>
        </Card>
    );
}
