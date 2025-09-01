import {BitmapLayer} from "@deck.gl/layers";
import {CompositeLayer} from "@deck.gl/core";

export interface PerspectiveBitmapLayerProps {
  id: string;
  image:
    | Promise<HTMLVideoElement>
    | HTMLVideoElement
    | HTMLImageElement
    | string;
  corners: [
    [number, number],
    [number, number],
    [number, number],
    [number, number]
  ]; // 4 corners: [topLeft, topRight, bottomRight, bottomLeft]
  opacity?: number;
  pickable?: boolean;
}

/**
 * A layer that applies perspective transformation by subdividing the quad into smaller triangles
 * This reduces the visual artifacts from the triangle-based rendering
 */
export class PerspectiveBitmapLayer extends CompositeLayer<PerspectiveBitmapLayerProps> {
  static layerName = "PerspectiveBitmapLayer";

  // Create a cropped canvas for a specific grid cell and return it as a Promise
  private async createCroppedCanvas(
    videoPromise: Promise<HTMLVideoElement>,
    u1: number,
    u2: number,
    v1: number,
    v2: number
  ): Promise<HTMLCanvasElement> {
    const video = await videoPromise;
    // Always create a new canvas to ensure deck.gl sees it as a new layer
    const canvas = document.createElement("canvas");
    canvas.width = 64; // Small texture size for performance
    canvas.height = 64;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return canvas;
    }

    // Calculate source coordinates in video space
    const srcX = u1 * video.videoWidth;
    const srcY = v1 * video.videoHeight;
    const srcWidth = (u2 - u1) * video.videoWidth;
    const srcHeight = (v2 - v1) * video.videoHeight;

    // Clear and draw the cropped portion
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    try {
      ctx.drawImage(
        video,
        srcX,
        srcY,
        srcWidth,
        srcHeight, // source rectangle
        0,
        0,
        canvas.width,
        canvas.height // destination rectangle
      );
      return canvas;
    } catch (err) {
      console.warn("Failed to draw video to canvas:", err);
      return canvas;
    }
  }

  renderLayers() {
    const {image, corners, opacity = 1.0, pickable = false} = this.props;

    if (!image || !corners) {
      return [];
    }

    // For now, let's use a simpler approach with fewer subdivisions to test
    const subdivisions = 8; // 4x4 grid = 16 pieces instead of 64
    const layers: BitmapLayer[] = [];

    const [topLeft, topRight, bottomRight, bottomLeft] = corners;

    // // If image is a Promise, we can't process it synchronously
    // if (image instanceof Promise) {
    //   return [];
    // }

    // // Only process if we have an actual video element
    // if (!(image instanceof HTMLVideoElement)) {
    //   return [];
    // }

    const video = image as Promise<HTMLVideoElement>;

    for (let row = 0; row < subdivisions; row++) {
      for (let col = 0; col < subdivisions; col++) {
        // Calculate normalized coordinates for this cell (0 to 1)
        const u1 = col / subdivisions;
        const u2 = (col + 1) / subdivisions;
        const v1 = row / subdivisions;
        const v2 = (row + 1) / subdivisions;

        // Bilinear interpolation to find geographic coordinates
        // Top edge interpolation
        const topU1 = [
          topLeft[0] + (topRight[0] - topLeft[0]) * u1,
          topLeft[1] + (topRight[1] - topLeft[1]) * u1,
        ];
        const topU2 = [
          topLeft[0] + (topRight[0] - topLeft[0]) * u2,
          topLeft[1] + (topRight[1] - topLeft[1]) * u2,
        ];

        // Bottom edge interpolation
        const bottomU1 = [
          bottomLeft[0] + (bottomRight[0] - bottomLeft[0]) * u1,
          bottomLeft[1] + (bottomRight[1] - bottomLeft[1]) * u1,
        ];
        const bottomU2 = [
          bottomLeft[0] + (bottomRight[0] - bottomLeft[0]) * u2,
          bottomLeft[1] + (bottomRight[1] - bottomLeft[1]) * u2,
        ];

        // Vertical interpolation to get final corners
        const cellTopLeft = [
          topU1[0] + (bottomU1[0] - topU1[0]) * v1,
          topU1[1] + (bottomU1[1] - topU1[1]) * v1,
        ] as [number, number];

        const cellTopRight = [
          topU2[0] + (bottomU2[0] - topU2[0]) * v1,
          topU2[1] + (bottomU2[1] - topU2[1]) * v1,
        ] as [number, number];

        const cellBottomLeft = [
          topU1[0] + (bottomU1[0] - topU1[0]) * v2,
          topU1[1] + (bottomU1[1] - topU1[1]) * v2,
        ] as [number, number];

        const cellBottomRight = [
          topU2[0] + (bottomU2[0] - topU2[0]) * v2,
          topU2[1] + (bottomU2[1] - topU2[1]) * v2,
        ] as [number, number];

        // Create cropped canvas for this cell
        const cellId = `${row}-${col}`;
        const croppedCanvasPromise = this.createCroppedCanvas(
          video,
          v1,
          v2,
          1 - u1,
          1 - u2
        );

        // Create a BitmapLayer for this cell with the cropped image promise
        // Use video time in ID to ensure deck.gl sees it as a new layer
        layers.push(
          new BitmapLayer({
            id: `${this.props.id}-cell-${cellId}`,
            image: croppedCanvasPromise, // Pass the Promise<HTMLCanvasElement>
            bounds: [
              cellTopLeft,
              cellTopRight,
              cellBottomRight,
              cellBottomLeft,
            ],
            opacity,
            pickable,
          })
        );
      }
    }

    return layers;
  }
}
