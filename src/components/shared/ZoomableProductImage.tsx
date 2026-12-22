"use client";

import { useRef, useState } from "react";

interface ZoomableProductImageProps {
  src: string;
  alt: string;
  lensSize?: number;
  zoom?: number;
}

/**
 * Displays the full product image (`object-contain`) and renders a square
 * medium magnifying lens centered on the cursor while hovering.
 */
export default function ZoomableProductImage({
  src,
  alt,
  lensSize = 176,
  zoom = 2.5,
}: ZoomableProductImageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const [lensState, setLensState] = useState<{
    visible: boolean;
    x: number;
    y: number;
    bgWidth: number;
    bgHeight: number;
    bgPosX: number;
    bgPosY: number;
  }>({
    visible: false,
    x: 0,
    y: 0,
    bgWidth: 0,
    bgHeight: 0,
    bgPosX: 0,
    bgPosY: 0,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    const img = imgRef.current;
    if (!container || !img || !img.naturalWidth || !img.naturalHeight) return;

    const rect = container.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Actual rendered image rectangle inside `object-contain` container
    const scale = Math.min(
      rect.width / img.naturalWidth,
      rect.height / img.naturalHeight,
    );
    const renderedWidth = img.naturalWidth * scale;
    const renderedHeight = img.naturalHeight * scale;
    const offsetX = (rect.width - renderedWidth) / 2;
    const offsetY = (rect.height - renderedHeight) / 2;

    const relX = mouseX - offsetX;
    const relY = mouseY - offsetY;

    // Hide lens when pointer is in empty letterbox padding outside the image
    if (relX < 0 || relY < 0 || relX > renderedWidth || relY > renderedHeight) {
      if (lensState.visible) {
        setLensState((prev) => ({ ...prev, visible: false }));
      }
      return;
    }

    const bgWidth = renderedWidth * zoom;
    const bgHeight = renderedHeight * zoom;
    const bgPosX = -(relX * zoom - lensSize / 2);
    const bgPosY = -(relY * zoom - lensSize / 2);

    setLensState({
      visible: true,
      x: mouseX - lensSize / 2,
      y: mouseY - lensSize / 2,
      bgWidth,
      bgHeight,
      bgPosX,
      bgPosY,
    });
  };

  const handleMouseLeave = () => {
    setLensState((prev) => ({ ...prev, visible: false }));
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-full flex items-center justify-center overflow-hidden bg-background-surface cursor-crosshair select-none"
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        draggable={false}
        className="w-full h-full object-contain"
      />

      {lensState.visible && (
        <div
          style={{
            width: `${lensSize}px`,
            height: `${lensSize}px`,
            left: `${lensState.x}px`,
            top: `${lensState.y}px`,
            backgroundImage: `url("${src}")`,
            backgroundRepeat: "no-repeat",
            backgroundSize: `${lensState.bgWidth}px ${lensState.bgHeight}px`,
            backgroundPosition: `${lensState.bgPosX}px ${lensState.bgPosY}px`,
          }}
          className="hidden md:block pointer-events-none absolute z-20 rounded-sm border-2 border-white shadow-2xl bg-white"
        />
      )}
    </div>
  );
}
