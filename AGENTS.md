# AGENTS.md

This document provides guidelines for agentic coding assistants working on the Nestora codebase.

## Build & Development Commands

### Core Commands
- `bun run dev` - Start development server
- `bun run build` - Build the project for production
- `bun run start` - Start production server
- `bun run lint` - Run Biome linting checks
- `bun run format` - Format code with Biome
- `bun run db:seed` - Seed the database using Prisma

### Running Tests
Currently there are no formal test commands configured. If adding tests, consider:
- `bun test` for Jest/Vitest testing
- `bun test:watch` for test watcher mode
- `bun test:coverage` for test coverage reports

## Code Style Guidelines

### General Formatting
- **Indentation**: 4 spaces (Biome enforced)
- **Quotes**: Double quotes for strings and JSX
- **Semicolons**: Always use semicolons
- **Trailing Commas**: ES5 style
- **Brackets**: New line (not same line)
- **Arrow Parentheses**: Always use parentheses for arrow function parameters

### Imports
- Use ES6 imports
- Import order: Third-party libraries → First-party modules → Relative imports
- Absolute imports using `@/` path alias (configured in tsconfig.json)
- Named imports preferred over default imports

```typescript
// ✅ Correct
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// ❌ Incorrect
import React, { useState } from "react";
import Button from "@/components/ui/button";
```

### TypeScript
- **Strict Mode**: TypeScript strict mode enabled
- **Type Definitions**: Always provide explicit types for function parameters and return values
- **Interfaces vs Types**: Use interfaces for object shapes, types for unions/intersections
- **Generic Types**: Use generic types where appropriate for reusability

```typescript
// ✅ Correct
interface User {
    id: string;
    name: string;
    email: string;
}

type Role = "admin" | "owner" | "tenant";

function getUserById(id: string): Promise<User> {
    // ...
}

// ❌ Incorrect
const getUserById = (id) => {
    // ...
}
```

### React Components
- **Function Components**: Use function components with TypeScript
- **"use client"**: All client components must have "use client" directive at the top
- **Props Interface**: Define props interface with clear typing
- **Default Exports**: Use default exports for components

```typescript
// ✅ Correct
"use client";

interface ButtonProps {
    children: React.ReactNode;
    onClick?: () => void;
    disabled?: boolean;
}

export function Button({ children, onClick, disabled = false }: ButtonProps) {
    return (
        <button onClick={onClick} disabled={disabled}>
            {children}
        </button>
    );
}

// ❌ Incorrect
export const Button = (props) => {
    return <button {...props}>{props.children}</button>;
}
```

### Database & Prisma
- **Database Client**: Use the prisma client from `@/lib/db`
- **Type Safety**: Leverage Prisma's generated types for database operations
- **Error Handling**: Always handle database errors with try/catch blocks

```typescript
// ✅ Correct
import prisma from "@/lib/db";

async function createUser(data: CreateUserInput) {
    try {
        const user = await prisma.user.create({
            data,
        });
        return user;
    } catch (error) {
        console.error("Failed to create user:", error);
        throw new Error("User creation failed");
    }
}

// ❌ Incorrect
const user = await prisma.user.create({ data });
```

### Authentication
- **Auth Configuration**: Use the auth instance from `@/lib/auth`
- **Session Management**: Use Better Auth for authentication flow
- **Type Safety**: Import types from `@/generated/prisma/enums`

```typescript
// ✅ Correct
import { auth } from "@/lib/auth";
import { Role } from "@/generated/prisma/enums";

export function requireAdminRole() {
    const session = await auth.getSession();
    if (!session?.user?.role === Role.admin) {
        throw new Error("Admin access required");
    }
}
```

### Utility Functions
- **Common Utilities**: Use `cn` function from `@/lib/utils` for className merging
- **Date Handling**: Use `date-fns` for all date operations
- **Data Fetching**: Use React Query for server state management

```typescript
// ✅ Correct
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";

function Card({ children, className }: CardProps) {
    return (
        <div className={cn("p-4 rounded-lg border", className)}>
            {children}
        </div>
    );
}

function useUsers() {
    return useQuery({
        queryKey: ["users"],
        queryFn: () => fetchUsers(),
    });
}
```

### Error Handling
- **Error Boundaries**: Use React Error Boundary for error boundaries
- **Error Types**: Define error types for consistent error handling
- **Toast Notifications**: Use `sonner` for toast notifications

```typescript
// ✅ Correct
import { toast } from "sonner";
import { ErrorBoundary } from "react-error-boundary";

function ErrorHandler({ error }: { error: Error }) {
    useEffect(() => {
        toast.error(error.message);
    }, [error]);
    
    return <div>Error: {error.message}</div>;
}

function App() {
    return (
        <ErrorBoundary FallbackComponent={ErrorHandler}>
            {/* app content */}
        </ErrorBoundary>
    );
}
```

### UI Components
- **Component Library**: Use shadcn/ui components from `@/components/ui`
- **Styling**: Use Tailwind CSS utility classes
- **Responsive Design**: Mobile-first approach with responsive breakpoints

```typescript
// ✅ Correct
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function UserProfile({ user }: UserProfileProps) {
    return (
        <Card className="w-full max-w-md mx-auto">
            <CardHeader>
                <CardTitle>{user.name}</CardTitle>
            </CardHeader>
            <CardContent>
                <p>{user.email}</p>
                <Button variant="outline" size="sm">
                    Edit Profile
                </Button>
            </CardContent>
        </Card>
    );
}
```

### Hooks
- **Custom Hooks**: Create reusable custom hooks for complex logic
- **Hook Dependencies**: Include all dependencies in useEffect/useCallback hooks
- **Hook Naming**: Prefix custom hooks with "use"

```typescript
// ✅ Correct
import { useState, useEffect } from "react";

function useUser(userId: string) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchUser() {
            try {
                const userData = await getUserById(userId);
                setUser(userData);
            } catch (error) {
                console.error("Failed to fetch user:", error);
            } finally {
                setLoading(false);
            }
        }

        if (userId) {
            fetchUser();
        }
    }, [userId]);

    return { user, loading };
}
```

### API Routes
- **Type Safety**: Define request/response types for API routes
- **Error Handling**: Return consistent error responses
- **Validation**: Use Zod for request validation

```typescript
// ✅ Correct
import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";

const createUserSchema = z.object({
    name: z.string().min(1),
    email: z.string().email(),
    role: z.enum(["admin", "owner", "tenant"]),
});

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, email, role } = createUserSchema.parse(body);

        const user = await createUser({ name, email, role });

        return NextResponse.json({ user }, { status: 201 });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: "Invalid input", details: error.errors },
                { status: 400 }
            );
        }

        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
```

## Project Structure

```
src/
├── app/              # Next.js App Router pages and layouts
├── components/       # Reusable UI components
│   ├── common/       # Common components used across the app
│   ├── dashboard/    # Dashboard-specific components
│   └── ui/           # shadcn/ui components
├── features/         # Feature-based modules
│   ├── auth/         # Authentication feature
│   ├── owner/        # Owner-related features
│   ├── payments/     # Payment processing
│   └── tenant/       # Tenant management
├── generated/        # Auto-generated files (Prisma)
├── hooks/           # Custom React hooks
└── lib/             # Utility functions and configurations
    ├── auth-client.ts    # Authentication client
    ├── auth-utils.ts     # Authentication utilities
    ├── auth.ts          # Authentication configuration
    ├── db.ts            # Database connection
    ├── polar.ts         # Payment integration
    └── utils.ts         # General utilities
```

## Environment Variables

- Always check for required environment variables before using them
- Use proper TypeScript type assertions with `as string` when accessing environment variables
- Never commit environment variables to version control

```typescript
// ✅ Correct
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
    throw new Error("DATABASE_URL environment variable is required");
}

const clientId = process.env.GOOGLE_CLIENT_ID as string;
```