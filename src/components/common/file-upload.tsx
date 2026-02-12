"use client";

import { useState, useCallback } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type FileUploadProps = {
	value: string[];
	onChange: (files: string[]) => void;
	maxFiles?: number;
	accept?: string;
};

export function FileUpload({
	value = [],
	onChange,
	maxFiles = 5,
	accept = "image/*",
}: FileUploadProps) {
	const [isDragging, setIsDragging] = useState(false);

	const handleFiles = useCallback(
		async (files: FileList | null) => {
			if (!files || files.length === 0) return;

			const remainingSlots = maxFiles - value.length;
			if (remainingSlots <= 0) {
				toast.error(`Maximum ${maxFiles} files allowed`);
				return;
			}

			const filesToProcess = Array.from(files).slice(0, remainingSlots);
			const newUrls: string[] = [];

			for (const file of filesToProcess) {
				if (!file.type.startsWith("image/")) {
					toast.error(`${file.name} is not an image`);
					continue;
				}

				if (file.size > 5 * 1024 * 1024) {
					toast.error(`${file.name} is too large (max 5MB)`);
					continue;
				}

				// Convert to base64 data URL for preview
				// In production, you'd upload to a storage service here
				const reader = new FileReader();
				const dataUrl = await new Promise<string>((resolve) => {
					reader.onloadend = () => resolve(reader.result as string);
					reader.readAsDataURL(file);
				});

				newUrls.push(dataUrl);
			}

			onChange([...value, ...newUrls]);
		},
		[value, onChange, maxFiles]
	);

	const handleDragOver = useCallback((e: React.DragEvent) => {
		e.preventDefault();
		setIsDragging(true);
	}, []);

	const handleDragLeave = useCallback((e: React.DragEvent) => {
		e.preventDefault();
		setIsDragging(false);
	}, []);

	const handleDrop = useCallback(
		(e: React.DragEvent) => {
			e.preventDefault();
			setIsDragging(false);
			handleFiles(e.dataTransfer.files);
		},
		[handleFiles]
	);

	const handleRemove = (index: number) => {
		const newFiles = value.filter((_, i) => i !== index);
		onChange(newFiles);
	};

	return (
		<div className="space-y-4">
			<div
				className={cn(
					"border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors",
					isDragging
						? "border-primary bg-primary/5"
						: "border-muted-foreground/25 hover:border-muted-foreground/50"
				)}
				onDragOver={handleDragOver}
				onDragLeave={handleDragLeave}
				onDrop={handleDrop}
				onClick={() => {
					const input = document.createElement("input");
					input.type = "file";
					input.accept = accept;
					input.multiple = maxFiles > 1;
					input.onchange = (e) => {
						const target = e.target as HTMLInputElement;
						handleFiles(target.files);
					};
					input.click();
				}}
			>
				<Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
				<div className="space-y-2">
					<p className="text-sm font-medium">
						Drop images here or click to browse
					</p>
					<p className="text-xs text-muted-foreground">
						PNG, JPG up to 5MB ({value.length}/{maxFiles})
					</p>
				</div>
			</div>

			{value.length > 0 && (
				<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
					{value.map((url, index) => (
						<div
							key={index}
							className="relative group aspect-square rounded-lg overflow-hidden border bg-muted"
						>
							<img
								src={url}
								alt={`Upload ${index + 1}`}
								className="object-cover w-full h-full"
							/>
							<Button
								size="icon"
								variant="destructive"
								className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
								onClick={(e) => {
									e.stopPropagation();
									handleRemove(index);
								}}
							>
								<X className="h-4 w-4" />
							</Button>
							{index === 0 && (
								<div className="absolute bottom-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded">
									Thumbnail
								</div>
							)}
						</div>
					))}
				</div>
			)}
		</div>
	);
}
