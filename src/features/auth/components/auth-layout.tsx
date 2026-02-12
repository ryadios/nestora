import type { PropsWithChildren } from "react";

export function AuthLayout({ children }: PropsWithChildren) {
	return (
		<div className="min-h-screen flex items-center justify-center bg-muted/40">
			<div className="w-full max-w-md space-y-6 p-6">
				<div className="space-y-2 text-center">
					<h1 className="text-3xl font-bold tracking-tight">Nestora</h1>
					<p className="text-muted-foreground">
						Find your perfect rental home
					</p>
				</div>
				{children}
			</div>
		</div>
	);
}
