"use client";

import { useState } from "react";
import { ImageUpload } from "@/components/image-upload";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Wand2, Download, RotateCcw } from "lucide-react";
import { processImageToColoringPage } from "@/lib/image-processing";

export default function CreatePage() {
    const [originalImage, setOriginalImage] = useState<string | null>(null);
    const [processedImage, setProcessedImage] = useState<string | null>(null);
    const [detailLevel, setDetailLevel] = useState([50]);
    const [isProcessing, setIsProcessing] = useState(false);

    const handleImageSelect = (file: File) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            setOriginalImage(e.target?.result as string);
            // Reset processed image when new image is uploaded
            setProcessedImage(null);
        };
        reader.readAsDataURL(file);
    };

    const handleProcess = async () => {
        if (!originalImage) return;
        setIsProcessing(true);

        try {
            const result = await processImageToColoringPage(
                originalImage,
                detailLevel[0]
            );
            setProcessedImage(result);
        } catch (error) {
            console.error("Processing failed:", error);
            // TODO: Show error toast
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8 max-w-6xl">
            <div className="mb-8 text-center">
                <h1 className="text-3xl font-bold mb-2">Create Coloring Page</h1>
                <p className="text-muted-foreground">
                    Upload a photo and adjust the settings to create the perfect coloring
                    page.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Column: Upload & Original */}
                <div className="space-y-6">
                    <div className="bg-card rounded-xl border shadow-sm p-6">
                        <h2 className="text-lg font-semibold mb-4">Original Image</h2>
                        {!originalImage ? (
                            <ImageUpload onImageSelect={handleImageSelect} />
                        ) : (
                            <div className="relative aspect-square w-full overflow-hidden rounded-lg border bg-muted">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={originalImage}
                                    alt="Original"
                                    className="h-full w-full object-contain"
                                />
                                <button
                                    onClick={() => setOriginalImage(null)}
                                    className="absolute top-2 right-2 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
                                >
                                    <RotateCcw className="h-4 w-4" />
                                </button>
                            </div>
                        )}
                    </div>

                    {originalImage && (
                        <div className="bg-card rounded-xl border shadow-sm p-6 space-y-6">
                            <h2 className="text-lg font-semibold">Settings</h2>

                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <label className="text-sm font-medium">Detail Level</label>
                                    <span className="text-sm text-muted-foreground">
                                        {detailLevel}%
                                    </span>
                                </div>
                                <Slider
                                    min={10}
                                    max={100}
                                    step={1}
                                    value={detailLevel}
                                    onValueChange={setDetailLevel}
                                />
                                <p className="text-xs text-muted-foreground">
                                    Lower values for simpler lines (better for young kids), higher
                                    values for more detail.
                                </p>
                            </div>

                            <div className="space-y-4 pt-4 border-t">
                                <h3 className="text-sm font-medium">Magic Context (AI)</h3>
                                <div className="grid grid-cols-3 gap-2">
                                    {["In a forest", "Under water", "In space"].map((prompt) => (
                                        <button
                                            key={prompt}
                                            onClick={() => console.log("Selected prompt:", prompt)}
                                            className="text-xs border rounded-md p-2 hover:bg-accent transition-colors"
                                        >
                                            {prompt}
                                        </button>
                                    ))}
                                </div>
                                <textarea
                                    placeholder="Or describe what to add (e.g. 'flying in the clouds')"
                                    className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                />
                            </div>

                            <Button
                                onClick={handleProcess}
                                disabled={isProcessing}
                                className="w-full"
                            >
                                {isProcessing ? (
                                    <>Processing...</>
                                ) : (
                                    <>
                                        <Wand2 className="mr-2 h-4 w-4" />
                                        Generate Coloring Page
                                    </>
                                )}
                            </Button>
                        </div>
                    )}
                </div>

                {/* Right Column: Result */}
                <div className="space-y-6">
                    <div className="bg-card rounded-xl border shadow-sm p-6 h-full min-h-[500px] flex flex-col">
                        <h2 className="text-lg font-semibold mb-4">Result</h2>
                        <div className="flex-1 flex items-center justify-center bg-muted/30 rounded-lg border-2 border-dashed border-muted-foreground/10">
                            {processedImage ? (
                                <div className="relative w-full h-full p-2">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={processedImage}
                                        alt="Processed"
                                        className="h-full w-full object-contain mix-blend-multiply"
                                    />
                                </div>
                            ) : (
                                <div className="text-center p-8 text-muted-foreground">
                                    <Wand2 className="h-12 w-12 mx-auto mb-4 opacity-20" />
                                    <p>Generate an image to see the result here</p>
                                </div>
                            )}
                        </div>

                        {processedImage && (
                            <div className="mt-6 flex gap-4">
                                <Button variant="outline" className="flex-1">
                                    <Download className="mr-2 h-4 w-4" />
                                    Download
                                </Button>
                                <Button className="flex-1">Print PDF</Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
