"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageUploadProps {
    onImageSelect: (file: File) => void;
    className?: string;
}

export function ImageUpload({ onImageSelect, className }: ImageUploadProps) {
    const onDrop = useCallback(
        (acceptedFiles: File[]) => {
            if (acceptedFiles?.[0]) {
                onImageSelect(acceptedFiles[0]);
            }
        },
        [onImageSelect]
    );

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            "image/*": [".png", ".jpg", ".jpeg", ".webp"],
        },
        maxFiles: 1,
    });

    return (
        <div
            {...getRootProps()}
            className={cn(
                "relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer transition-colors",
                isDragActive
                    ? "border-primary bg-primary/5"
                    : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50",
                className
            )}
        >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
                <div className="mb-4 rounded-full bg-primary/10 p-4">
                    {isDragActive ? (
                        <Upload className="h-8 w-8 text-primary animate-bounce" />
                    ) : (
                        <ImageIcon className="h-8 w-8 text-muted-foreground" />
                    )}
                </div>
                <p className="mb-2 text-sm text-muted-foreground font-medium">
                    <span className="font-semibold text-primary">Нажмите для загрузки</span> или
                    перетащите файл сюда
                </p>
                <p className="text-xs text-muted-foreground/70">
                    SVG, PNG, JPG или WEBP (макс. 10МБ)
                </p>
            </div>
        </div>
    );
}
