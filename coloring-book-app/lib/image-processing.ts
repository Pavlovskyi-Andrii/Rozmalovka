export async function processImageToColoringPage(
    imageUrl: string,
    detailLevel: number = 50
): Promise<string> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.src = imageUrl;
        img.onload = () => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            if (!ctx) {
                reject(new Error("Could not get canvas context"));
                return;
            }

            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);

            const width = canvas.width;
            const height = canvas.height;
            const imageData = ctx.getImageData(0, 0, width, height);
            const data = imageData.data;

            // Helper: Grayscale
            const gray = new Uint8ClampedArray(width * height);
            for (let i = 0; i < data.length; i += 4) {
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];
                gray[i / 4] = 0.299 * r + 0.587 * g + 0.114 * b;
            }

            // Helper: Gaussian Blur
            const gaussianBlur = (source: Uint8ClampedArray, w: number, h: number, radius: number) => {
                // Simple box blur approximation repeated 3 times approximates Gaussian
                // For this MVP, we'll implement a simple separable convolution
                // Or even simpler: Stackblur-like logic or just a simple kernel if radius is small.
                // Let's use a simple 3x3 or 5x5 kernel based on radius for performance.

                // Actually, for DoG we need two blurs with different radii.
                // Let's implement a basic convolution.
                const output = new Float32Array(source.length);

                // Very simplified blur for performance (Box Blur)
                // A true Gaussian is expensive in JS without WebGL/WASM.
                // We will do a 2-pass box blur.

                const blurRow = (src: Uint8ClampedArray | Float32Array, dst: Float32Array, y: number) => {
                    for (let x = 0; x < w; x++) {
                        let sum = 0;
                        let count = 0;
                        for (let k = -radius; k <= radius; k++) {
                            const px = x + k;
                            if (px >= 0 && px < w) {
                                sum += src[y * w + px];
                                count++;
                            }
                        }
                        dst[y * w + x] = sum / count;
                    }
                };

                const temp = new Float32Array(source.length);
                // Horizontal
                for (let y = 0; y < h; y++) {
                    blurRow(source, temp, y);
                }

                // Vertical (transpose logic effectively)
                for (let x = 0; x < w; x++) {
                    for (let y = 0; y < h; y++) {
                        let sum = 0;
                        let count = 0;
                        for (let k = -radius; k <= radius; k++) {
                            const py = y + k;
                            if (py >= 0 && py < h) {
                                sum += temp[py * w + x];
                                count++;
                            }
                        }
                        output[y * w + x] = sum / count;
                    }
                }
                return output;
            };

            // Difference of Gaussians (DoG)
            // This technique mimics how the human eye detects edges and creates a "sketch" look.
            // We take two blurred versions of the image and subtract them.

            // Radius 1: Small blur (preserves structure)
            // Radius 2: Large blur (removes noise)

            // Detail Level 100 -> Fine lines -> Small radius difference
            // Detail Level 10 -> Bold lines -> Large radius difference

            const r1 = 2; // Base structure
            // r2 depends on detail level. 
            // High detail (100) -> r2 close to r1 (e.g. 3) -> catches only fine edges
            // Low detail (10) -> r2 far from r1 (e.g. 10) -> catches only bold edges

            // Actually, for "Coloring Book":
            // We want clear outlines.
            // Let's try a fixed approach that usually works well for sketches:
            // Blur(Sigma) and then check difference.

            // Let's try an inverted approach often used in "Pencil Sketch" filters:
            // 1. Grayscale
            // 2. Invert
            // 3. Blur (strong)
            // 4. Color Dodge blend (Grayscale + InvertedBlurred)

            // This "Color Dodge" method is the standard "Photo to Sketch" algorithm in Photoshop.
            // Let's implement THAT. It's much better for coloring books.

            // 1. Grayscale (already have 'gray')

            // 2. Invert
            const inverted = new Uint8ClampedArray(gray.length);
            for (let i = 0; i < gray.length; i++) {
                inverted[i] = 255 - gray[i];
            }

            // 3. Blur the inverted image
            // The blur radius controls the "thickness" / "smoothness" of the sketch.
            // Detail Level 100 -> Low Blur (sharp, messy)
            // Detail Level 10 -> High Blur (smooth, abstract)

            const blurRadius = Math.max(2, Math.floor((110 - detailLevel) / 5)); // 100->2, 50->12, 10->20
            const blurred = gaussianBlur(inverted, width, height, blurRadius);

            // 4. Color Dodge Blend
            const finalData = ctx.createImageData(width, height);
            for (let i = 0; i < width * height; i++) {
                const base = gray[i];
                const blend = blurred[i];

                // Color Dodge formula: Base / (1 - Blend)
                // Since we are in 0-255 range:
                // Result = Base / (255 - Blend) * 255

                let val = 0;
                if (blend >= 255) {
                    val = 255;
                } else {
                    val = Math.min(255, (base * 255) / (255 - blend));
                }

                // Thresholding to make it black and white (coloring book style)
                // The result of Color Dodge is usually a grayscale sketch.
                // We want to push it to B&W.

                // Additional cleanup:
                // If val > 240 -> 255 (White)
                // If val < 100 -> 0 (Black)
                // Smooth in between?

                // Let's apply a "Level" adjustment
                // Input Black: 0, Input White: 200 (to darken lines)

                // Dynamic threshold based on detail level?
                // Actually Color Dodge is usually enough, but let's darken it.

                // Simple threshold for crisp lines
                // val = val < 200 ? 0 : 255; // Too harsh?

                // Let's keep it grayscale but high contrast
                // val = val * val / 255; // Gamma correction to darken

                const idx = i * 4;
                finalData.data[idx] = val;     // R
                finalData.data[idx + 1] = val; // G
                finalData.data[idx + 2] = val; // B
                finalData.data[idx + 3] = 255; // Alpha
            }

            ctx.putImageData(finalData, 0, 0);
            resolve(canvas.toDataURL("image/png"));
        };
        img.onerror = reject;
    });
}
