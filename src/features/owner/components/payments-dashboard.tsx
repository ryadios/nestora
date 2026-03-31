"use client";

import { endOfMonth, format, isWithinInterval, startOfMonth } from "date-fns";
import {
    Calendar,
    DollarSign,
    Download,
    Filter,
    Plus,
    Search,
    Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/polar";

interface Payment {
    id: string;
    type: string;
    status: string;
    amount: number;
    currency: string;
    dueDate: string;
    paidAt?: string;
    description?: string;
    agreement: {
        room: {
            name: string;
            location: string;
        };
        tenant: {
            name: string;
            email: string;
        };
    };
}

interface OwnerPaymentsProps {
    payments: Payment[];
}

export function OwnerPaymentsDashboard({ payments }: OwnerPaymentsProps) {
    const [filteredPayments, setFilteredPayments] =
        useState<Payment[]>(payments);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [typeFilter, setTypeFilter] = useState<string>("all");
    const [dateRange, setDateRange] = useState<string>("this-month");

    // Calculate statistics
    const totalRevenue = payments
        .filter((p) => p.status === "completed")
        .reduce((sum, p) => sum + p.amount, 0);

    const pendingPayments = payments.filter((p) => p.status === "pending");
    const overduePayments = payments.filter((p) => {
        const dueDate = new Date(p.dueDate);
        return (
            p.status === "pending" && dueDate < new Date() && !isToday(dueDate)
        );
    });

    const completedPayments = payments.filter((p) => p.status === "completed");

    // Filter payments
    useEffect(() => {
        let filtered = payments;

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter(
                (p) =>
                    p.agreement.tenant.name
                        .toLowerCase()
                        .includes(searchTerm.toLowerCase()) ||
                    p.agreement.room.name
                        .toLowerCase()
                        .includes(searchTerm.toLowerCase()) ||
                    p.description
                        ?.toLowerCase()
                        .includes(searchTerm.toLowerCase())
            );
        }

        // Status filter
        if (statusFilter !== "all") {
            filtered = filtered.filter((p) => p.status === statusFilter);
        }

        // Type filter
        if (typeFilter !== "all") {
            filtered = filtered.filter((p) => p.type === typeFilter);
        }

        // Date range filter
        if (dateRange !== "all") {
            const now = new Date();
            let startDate: Date;
            let endDate: Date;

            switch (dateRange) {
                case "this-month":
                    startDate = startOfMonth(now);
                    endDate = endOfMonth(now);
                    break;
                case "last-month": {
                    const lastMonth = new Date(
                        now.getFullYear(),
                        now.getMonth() - 1
                    );
                    startDate = startOfMonth(lastMonth);
                    endDate = endOfMonth(lastMonth);
                    break;
                }
                case "this-year":
                    startDate = new Date(now.getFullYear(), 0, 1);
                    endDate = new Date(now.getFullYear(), 11, 31);
                    break;
                default:
                    startDate = startOfMonth(now);
                    endDate = endOfMonth(now);
            }

            filtered = filtered.filter((p) => {
                const paymentDate = new Date(p.dueDate);
                return isWithinInterval(paymentDate, {
                    start: startDate,
                    end: endDate,
                });
            });
        }

        setFilteredPayments(filtered);
    }, [payments, searchTerm, statusFilter, typeFilter, dateRange]);

    const getStatusBadge = (status: string) => {
        const statusConfig = {
            completed: {
                label: "Completed",
                variant: "default" as const,
                className: "bg-green-100 text-green-800",
            },
            pending: { label: "Pending", variant: "outline" as const },
            processing: { label: "Processing", variant: "secondary" as const },
            failed: { label: "Failed", variant: "destructive" as const },
            cancelled: { label: "Cancelled", variant: "outline" as const },
            refunded: { label: "Refunded", variant: "secondary" as const },
        };

        const config =
            statusConfig[status as keyof typeof statusConfig] ||
            statusConfig.pending;
        return (
            <Badge variant={config.variant} className={config.className}>
                {config.label}
            </Badge>
        );
    };

    const getTypeBadge = (type: string) => {
        const typeMap: Record<string, string> = {
            rent: "Rent",
            deposit: "Deposit",
            late_fee: "Late Fee",
            utility: "Utility",
            maintenance: "Maintenance",
            other: "Other",
        };

        return <Badge variant="secondary">{typeMap[type] || type}</Badge>;
    };

    return (
        <div className="space-y-6">
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">
                            Total Revenue
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {formatCurrency(totalRevenue)}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {completedPayments.length} completed payments
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">
                            Pending Payments
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {pendingPayments.length}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {formatCurrency(
                                pendingPayments.reduce(
                                    (sum, p) => sum + p.amount,
                                    0
                                )
                            )}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">
                            Overdue Payments
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">
                            {overduePayments.length}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Requires immediate attention
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">
                            Collection Rate
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {payments.length > 0
                                ? Math.round(
                                      (completedPayments.length /
                                          payments.length) *
                                          100
                                  )
                                : 0}
                            %
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Payment completion rate
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        Payment Management
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                                <Download className="w-4 h-4 mr-2" />
                                Export
                            </Button>
                            <Button size="sm">
                                <Plus className="w-4 h-4 mr-2" />
                                Create Payment
                            </Button>
                        </div>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col md:flex-row gap-4 mb-4">
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    placeholder="Search by tenant, property, or description..."
                                    value={searchTerm}
                                    onChange={(e) =>
                                        setSearchTerm(e.target.value)
                                    }
                                    className="pl-10"
                                />
                            </div>
                        </div>
                        <Select
                            value={statusFilter}
                            onValueChange={setStatusFilter}
                        >
                            <SelectTrigger className="w-[150px]">
                                <SelectValue placeholder="Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="completed">
                                    Completed
                                </SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="processing">
                                    Processing
                                </SelectItem>
                                <SelectItem value="failed">Failed</SelectItem>
                                <SelectItem value="cancelled">
                                    Cancelled
                                </SelectItem>
                            </SelectContent>
                        </Select>
                        <Select
                            value={typeFilter}
                            onValueChange={setTypeFilter}
                        >
                            <SelectTrigger className="w-[150px]">
                                <SelectValue placeholder="Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Types</SelectItem>
                                <SelectItem value="rent">Rent</SelectItem>
                                <SelectItem value="deposit">Deposit</SelectItem>
                                <SelectItem value="late_fee">
                                    Late Fee
                                </SelectItem>
                                <SelectItem value="utility">Utility</SelectItem>
                                <SelectItem value="maintenance">
                                    Maintenance
                                </SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select value={dateRange} onValueChange={setDateRange}>
                            <SelectTrigger className="w-[150px]">
                                <SelectValue placeholder="Date Range" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Time</SelectItem>
                                <SelectItem value="this-month">
                                    This Month
                                </SelectItem>
                                <SelectItem value="last-month">
                                    Last Month
                                </SelectItem>
                                <SelectItem value="this-year">
                                    This Year
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Payments Table */}
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Tenant</TableHead>
                                <TableHead>Property</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Due Date</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="w-[100px]">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredPayments.map((payment) => (
                                <TableRow key={payment.id}>
                                    <TableCell>
                                        <div>
                                            <div className="font-medium">
                                                {payment.agreement.tenant.name}
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                {payment.agreement.tenant.email}
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div>
                                            <div className="font-medium">
                                                {payment.agreement.room.name}
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                {
                                                    payment.agreement.room
                                                        .location
                                                }
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {getTypeBadge(payment.type)}
                                    </TableCell>
                                    <TableCell>
                                        {format(
                                            new Date(payment.dueDate),
                                            "MMM dd, yyyy"
                                        )}
                                    </TableCell>
                                    <TableCell className="font-medium">
                                        {formatCurrency(payment.amount)}
                                    </TableCell>
                                    <TableCell>
                                        {getStatusBadge(payment.status)}
                                    </TableCell>
                                    <TableCell>
                                        <Button variant="ghost" size="sm">
                                            View
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                    {filteredPayments.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground">
                            No payments found matching your filters.
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

function isToday(date: Date) {
    const today = new Date();
    return (
        date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear()
    );
}
