'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Crop,
  Download,
  Frame,
  ImagePlus,
  Layers,
  Maximize2,
  RotateCcw,
  RotateCw,
  ShoppingBag,
  Sparkles,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { addItemToCart } from '@/lib/cart-client';
import { cn, formatINR } from '@/lib/utils';
import type { ProductWithDetails } from '@/types/database';

export type FrameStyleOption =
  | 'Matte Black'
  | 'Smoked Walnut'
  | 'Brushed Brass'
  | 'Carbon Fiber Garage';

export type FrameSizeOption = '8x10' | '12x16' | '16x20' | 'A3';

export type FrameMaterialOption =
  | 'Teak Wood'
  | 'Anodized Aluminum'
  | 'Acrylic';

export type CropModeOption = 'fill' | 'fit' | '4:5' | '1:1' | '16:9';

interface FrameStyleConfig {
  id: FrameStyleOption;
  label: string;
  defaultColor: string;
  defaultMaterial: FrameMaterialOption;
  frameHex: string;
  accentHex: string;
  bevelHex: string;
  pattern: 'solid' | 'wood' | 'metallic' | 'carbon';
  priceAddon: number;
}

const FRAME_STYLES: FrameStyleConfig[] = [
  {
    id: 'Matte Black',
    label: 'Matte Black',
    defaultColor: 'Matte Black',
    defaultMaterial: 'Anodized Aluminum',
    frameHex: '#1A1A19',
    accentHex: '#2E2E2C',
    bevelHex: '#0F0F0E',
    pattern: 'solid',
    priceAddon: 0,
  },
  {
    id: 'Smoked Walnut',
    label: 'Smoked Walnut',
    defaultColor: 'Smoked Walnut',
    defaultMaterial: 'Teak Wood',
    frameHex: '#4A3122',
    accentHex: '#684733',
    bevelHex: '#2E1E14',
    pattern: 'wood',
    priceAddon: 350,
  },
  {
    id: 'Brushed Brass',
    label: 'Brushed Brass',
    defaultColor: 'Brushed Brass',
    defaultMaterial: 'Anodized Aluminum',
    frameHex: '#B4882E',
    accentHex: '#D8B15A',
    bevelHex: '#7A5918',
    pattern: 'metallic',
    priceAddon: 450,
  },
  {
    id: 'Carbon Fiber Garage',
    label: 'Carbon Fiber Garage',
    defaultColor: 'Carbon Charcoal',
    defaultMaterial: 'Acrylic',
    frameHex: '#202226',
    accentHex: '#353940',
    bevelHex: '#111214',
    pattern: 'carbon',
    priceAddon: 500,
  },
];

const FRAME_SIZES: {
  id: FrameSizeOption;
  label: string;
  dimensions: string;
  ratio: [number, number];
  price: number;
}[] = [
  { id: '8x10', label: '8×10"', dimensions: '20 × 25 cm', ratio: [4, 5], price: 1199 },
  { id: '12x16', label: '12×16"', dimensions: '30 × 40 cm', ratio: [3, 4], price: 1699 },
  { id: '16x20', label: '16×20"', dimensions: '40 × 50 cm', ratio: [4, 5], price: 2299 },
  { id: 'A3', label: 'A3', dimensions: '29.7 × 42 cm', ratio: [297, 420], price: 1899 },
];

const FRAME_COLORS: { id: string; label: string; hex: string }[] = [
  { id: 'Matte Black', label: 'Matte Black', hex: '#1A1A19' },
  { id: 'Smoked Walnut', label: 'Smoked Walnut', hex: '#4A3122' },
  { id: 'Natural Teak', label: 'Natural Teak', hex: '#8F623B' },
  { id: 'Brushed Brass', label: 'Brushed Brass', hex: '#B4882E' },
  { id: 'Carbon Charcoal', label: 'Carbon Charcoal', hex: '#26292E' },
  { id: 'Gallery White', label: 'Gallery White', hex: '#F3F1EC' },
];

const FRAME_MATERIALS: {
  id: FrameMaterialOption;
  description: string;
  priceAddon: number;
}[] = [
  { id: 'Teak Wood', description: 'Kiln-dried Indian teakwood', priceAddon: 200 },
  { id: 'Anodized Aluminum', description: 'Slim architectural profile', priceAddon: 150 },
  { id: 'Acrylic', description: 'Shatterproof museum-grade', priceAddon: 0 },
];

const CROP_MODES: { id: CropModeOption; label: string }[] = [
  { id: 'fill', label: 'Fill' },
  { id: 'fit', label: 'Fit' },
  { id: '4:5', label: '4:5' },
  { id: '1:1', label: '1:1' },
  { id: '16:9', label: '16:9' },
];

export interface FrameCustomizerProps {
  initialProduct?: ProductWithDetails | null;
  embedded?: boolean;
}

export function FrameCustomizer({
  initialProduct = null,
  embedded = false,
}: FrameCustomizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const dragStateRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({ dragging: false, startX: 0, startY: 0, originX: 0, originY: 0 });

  const [frameStyle, setFrameStyle] = useState<FrameStyleOption>('Matte Black');
  const [frameSize, setFrameSize] = useState<FrameSizeOption>('12x16');
  const [frameColor, setFrameColor] = useState<string>('Matte Black');
  const [frameMaterial, setFrameMaterial] =
    useState<FrameMaterialOption>('Teak Wood');
  const [matBoard, setMatBoard] = useState<boolean>(true);
  const [matColor, setMatColor] = useState<'off-white' | 'charcoal'>('off-white');
  const [cropMode, setCropMode] = useState<CropModeOption>('fill');
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [customText, setCustomText] = useState<string>('');

  const [imageName, setImageName] = useState<string>('');
  const [hasImage, setHasImage] = useState<boolean>(false);
  const [uploadStatus, setUploadStatus] = useState<
    'idle' | 'uploading' | 'uploaded' | 'error'
  >('idle');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | undefined>(undefined);
  const [uploadedKey, setUploadedKey] = useState<string | undefined>(undefined);
  const [previewDataUrl, setPreviewDataUrl] = useState<string>('');
  const [addingToCart, setAddingToCart] = useState<boolean>(false);
  const [addedSuccess, setAddedSuccess] = useState<boolean>(false);

  const selectedStyle = useMemo(
    () => FRAME_STYLES.find((s) => s.id === frameStyle) ?? FRAME_STYLES[0],
    [frameStyle]
  );

  const selectedSize = useMemo(
    () => FRAME_SIZES.find((s) => s.id === frameSize) ?? FRAME_SIZES[1],
    [frameSize]
  );

  const selectedColorHex = useMemo(
    () => FRAME_COLORS.find((c) => c.id === frameColor)?.hex ?? selectedStyle.frameHex,
    [frameColor, selectedStyle]
  );

  const selectedMaterial = useMemo(
    () => FRAME_MATERIALS.find((m) => m.id === frameMaterial) ?? FRAME_MATERIALS[0],
    [frameMaterial]
  );

  const totalPrice = useMemo(() => {
    const base = initialProduct
      ? Math.max(initialProduct.base_price, selectedSize.price)
      : selectedSize.price;
    const matAddon = matBoard ? 150 : 0;
    return base + selectedStyle.priceAddon + selectedMaterial.priceAddon + matAddon;
  }, [initialProduct, selectedSize, selectedStyle, selectedMaterial, matBoard]);

  const handleStyleSelect = (style: FrameStyleConfig) => {
    setFrameStyle(style.id);
    setFrameColor(style.defaultColor);
    setFrameMaterial(style.defaultMaterial);
  };

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    // Studio wall background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#F5F2EC');
    bgGrad.addColorStop(1, '#E8E2D6');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Compute frame outer box matching selected size aspect ratio
    const [rw, rh] = selectedSize.ratio;
    const maxW = width * 0.78;
    const maxH = height * 0.82;
    let frameW = maxW;
    let frameH = (frameW * rh) / rw;
    if (frameH > maxH) {
      frameH = maxH;
      frameW = (frameH * rw) / rh;
    }

    const frameX = (width - frameW) / 2;
    const frameY = (height - frameH) / 2;
    const moulding = Math.max(18, Math.round(Math.min(frameW, frameH) * 0.065));

    // Drop shadow behind frame
    ctx.save();
    ctx.shadowColor = 'rgba(20, 20, 19, 0.28)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = selectedColorHex;
    ctx.fillRect(frameX, frameY, frameW, frameH);
    ctx.restore();

    // Frame moulding base
    ctx.fillStyle = selectedColorHex;
    ctx.fillRect(frameX, frameY, frameW, frameH);

    // Texture overlay based on frameStyle
    if (selectedStyle.pattern === 'wood') {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 235, 210, 0.08)';
      ctx.lineWidth = 1.5;
      for (let y = frameY; y < frameY + frameH; y += 6) {
        ctx.beginPath();
        ctx.moveTo(frameX, y);
        ctx.lineTo(frameX + frameW, y + ((y % 12) - 6) * 0.2);
        ctx.stroke();
      }
      ctx.restore();
    } else if (selectedStyle.pattern === 'metallic') {
      const metalGrad = ctx.createLinearGradient(
        frameX,
        frameY,
        frameX + frameW,
        frameY + frameH
      );
      metalGrad.addColorStop(0, 'rgba(255,255,255,0.22)');
      metalGrad.addColorStop(0.45, 'rgba(255,255,255,0.02)');
      metalGrad.addColorStop(0.75, 'rgba(255,255,255,0.18)');
      metalGrad.addColorStop(1, 'rgba(0,0,0,0.18)');
      ctx.fillStyle = metalGrad;
      ctx.fillRect(frameX, frameY, frameW, frameH);
    } else if (selectedStyle.pattern === 'carbon') {
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      for (let y = frameY; y < frameY + frameH; y += 8) {
        for (let x = frameX; x < frameX + frameW; x += 8) {
          if (((x + y) / 8) % 2 === 0) {
            ctx.fillRect(x, y, 4, 4);
          }
        }
      }
      ctx.restore();
    }

    // Inner bevel highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(frameX + 1, frameY + 1, frameW - 2, frameH - 2);

    const innerX = frameX + moulding;
    const innerY = frameY + moulding;
    const innerW = frameW - moulding * 2;
    const innerH = frameH - moulding * 2;

    // Mat board
    const matPad = matBoard ? Math.round(Math.min(innerW, innerH) * 0.11) : 0;
    if (matBoard) {
      ctx.fillStyle = matColor === 'charcoal' ? '#232321' : '#FAF8F5';
      ctx.fillRect(innerX, innerY, innerW, innerH);
      // Mat bevel
      ctx.strokeStyle =
        matColor === 'charcoal'
          ? 'rgba(255,255,255,0.12)'
          : 'rgba(20,20,19,0.15)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(
        innerX + matPad - 1,
        innerY + matPad - 1,
        innerW - matPad * 2 + 2,
        innerH - matPad * 2 + 2
      );
    }

    // Artwork aperture with optional crop aspect ratio
    let artX = innerX + matPad;
    let artY = innerY + matPad;
    let artW = innerW - matPad * 2;
    let artH = innerH - matPad * 2;

    if (cropMode === '1:1') {
      const side = Math.min(artW, artH);
      artX += (artW - side) / 2;
      artY += (artH - side) / 2;
      artW = side;
      artH = side;
    } else if (cropMode === '4:5') {
      const targetH = Math.min(artH, (artW * 5) / 4);
      const targetW = (targetH * 4) / 5;
      artX += (artW - targetW) / 2;
      artY += (artH - targetH) / 2;
      artW = targetW;
      artH = targetH;
    } else if (cropMode === '16:9') {
      const targetW = artW;
      const targetH = Math.min(artH, (targetW * 9) / 16);
      artY += (artH - targetH) / 2;
      artH = targetH;
    }

    // Clip to artwork aperture
    ctx.save();
    ctx.beginPath();
    ctx.rect(artX, artY, artW, artH);
    ctx.clip();

    ctx.fillStyle = '#EAE6DD';
    ctx.fillRect(artX, artY, artW, artH);

    const img = loadedImageRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      const coverScale = Math.max(
        artW / img.naturalWidth,
        artH / img.naturalHeight
      );
      const containScale = Math.min(
        artW / img.naturalWidth,
        artH / img.naturalHeight
      );
      const baseScale = cropMode === 'fit' ? containScale : coverScale;
      const effectiveScale = baseScale * zoom;

      const drawW = img.naturalWidth * effectiveScale;
      const drawH = img.naturalHeight * effectiveScale;

      ctx.translate(artX + artW / 2 + offset.x, artY + artH / 2 + offset.y);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    } else {
      // Placeholder prompt inside frame
      ctx.fillStyle = '#E5DFD3';
      ctx.fillRect(artX, artY, artW, artH);
      ctx.fillStyle = '#5C5A55';
      ctx.textAlign = 'center';
      ctx.font = '600 15px Inter, sans-serif';
      ctx.fillText('Upload Your Photo', artX + artW / 2, artY + artH / 2 - 8);
      ctx.font = '400 12px Inter, sans-serif';
      ctx.fillStyle = '#7A7770';
      ctx.fillText(
        'Drag, zoom, rotate & preview live',
        artX + artW / 2,
        artY + artH / 2 + 14
      );
    }
    ctx.restore();

    // Optional nameplate / engraving text on bottom mat
    if (customText.trim() && matBoard) {
      ctx.save();
      ctx.fillStyle = matColor === 'charcoal' ? '#FAF8F5' : '#141413';
      ctx.font = '500 11px "Space Grotesk", Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        customText.trim().slice(0, 40),
        frameX + frameW / 2,
        innerY + innerH - Math.max(8, matPad * 0.35)
      );
      ctx.restore();
    }

    // Subtle glass/acrylic sheen
    const glassGrad = ctx.createLinearGradient(artX, artY, artX + artW, artY + artH);
    glassGrad.addColorStop(0, 'rgba(255,255,255,0.09)');
    glassGrad.addColorStop(0.35, 'rgba(255,255,255,0.01)');
    glassGrad.addColorStop(1, 'rgba(255,255,255,0.04)');
    ctx.fillStyle = glassGrad;
    ctx.fillRect(artX, artY, artW, artH);

    try {
      setPreviewDataUrl(canvas.toDataURL('image/png'));
    } catch {
      // Ignore tainted canvas errors
    }
  }, [
    selectedSize,
    selectedStyle,
    selectedColorHex,
    matBoard,
    matColor,
    cropMode,
    zoom,
    rotation,
    offset,
    customText,
  ]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas, hasImage]);

  const loadImageFromFile = async (file: File) => {
    setUploadError(null);
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setUploadError('Please upload a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('Image must be smaller than 10 MB.');
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      loadedImageRef.current = img;
      setHasImage(true);
      setImageName(file.name);
      setOffset({ x: 0, y: 0 });
      setZoom(1);
      setRotation(0);
      drawCanvas();
    };
    img.onerror = () => {
      setUploadError('Unable to decode image file.');
    };
    img.src = objectUrl;

    // Upload to secure backend API (magic-byte validated + rate limited)
    setUploadStatus('uploading');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/uploads/custom-photo', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setUploadStatus('error');
        setUploadError(data.error ?? 'Upload validation failed');
        return;
      }
      setUploadedUrl(data.url ?? undefined);
      setUploadedKey(data.storageKey ?? undefined);
      setUploadStatus('uploaded');
    } catch {
      setUploadStatus('error');
      setUploadError('Network error while uploading photo.');
    }
  };

  const loadSampleArtwork = () => {
    const img = new Image();
    img.onload = () => {
      loadedImageRef.current = img;
      setHasImage(true);
      setImageName('kalaframe-sample-porsche.svg');
      setOffset({ x: 0, y: 0 });
      setZoom(1);
      setRotation(0);
      setUploadStatus('idle');
      setUploadError(null);
      drawCanvas();
    };
    img.src = '/images/products/porsche-911-gt3.svg';
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!hasImage) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStateRef.current.dragging) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    setOffset({
      x: Math.max(-400, Math.min(400, dragStateRef.current.originX + dx)),
      y: Math.max(-400, Math.min(400, dragStateRef.current.originY + dy)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragStateRef.current.dragging) {
      dragStateRef.current.dragging = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }
  };

  const handleDownloadPreview = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `kalaframe-preview-${frameSize.toLowerCase()}.png`;
    link.href = url;
    link.click();
  };

  const handleAddToCart = async () => {
    setAddingToCart(true);
    setAddedSuccess(false);

    const exportedUrl = canvasRef.current?.toDataURL('image/png') || previewDataUrl;

    await addItemToCart({
      productId:
        initialProduct?.id ?? '20000000-0000-0000-0000-000000000003',
      productSlug: initialProduct?.slug ?? 'custom-studio-photo-frame',
      productName:
        initialProduct?.name ?? `Custom ${frameStyle} Photo Frame`,
      variantId: initialProduct?.variants[0]?.id,
      variantTitle: `${selectedSize.label} • ${frameStyle} • ${frameMaterial}`,
      sku:
        initialProduct?.variants[0]?.sku ??
        `KF-CUST-${frameSize}-${frameStyle.slice(0, 3).toUpperCase()}`,
      unitPrice: totalPrice,
      quantity: 1,
      imageUrl: exportedUrl || '/images/products/cat-photo-frames.svg',
      customization: {
        uploadedImageUrl: uploadedUrl,
        uploadedStorageKey: uploadedKey,
        previewDataUrl: exportedUrl,
        frameStyle,
        frameSize: frameSize,
        frameColor,
        frameMaterial,
        matBoard,
        matColor: matBoard ? matColor : 'none',
        crop: {
          x: Math.round(offset.x),
          y: Math.round(offset.y),
          zoom: Number(zoom.toFixed(2)),
          rotation: Math.round(rotation),
        },
        customText: customText.trim() || undefined,
      },
    });

    setAddingToCart(false);
    setAddedSuccess(true);
  };

  return (
    <div
      className={cn(
        'grid gap-8 lg:grid-cols-12 items-start',
        embedded ? 'p-0' : 'py-6'
      )}
    >
      {/* Left: Interactive Canvas Studio */}
      <div className="lg:col-span-7 space-y-4 lg:sticky lg:top-24">
        <div className="relative rounded-2xl border border-[#141413]/10 bg-[#F2EFE9] p-3 sm:p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#141413]/10">
            <div className="flex items-center gap-2">
              <Badge variant="brass">
                <Sparkles className="h-3 w-3" /> Live Studio Preview
              </Badge>
              <span className="text-xs text-[#5C5A55]">
                {selectedSize.label} ({selectedSize.dimensions})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadPreview}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#141413]/15 bg-white px-3 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#141413] hover:text-white transition-colors cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Export PNG
              </button>
            </div>
          </div>

          <div
            className="relative flex items-center justify-center overflow-hidden rounded-xl bg-[#EAE5DB]"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files?.[0];
              if (file) loadImageFromFile(file);
            }}
          >
            <canvas
              ref={canvasRef}
              width={640}
              height={640}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={cn(
                'w-full max-w-[560px] aspect-square touch-none select-none',
                hasImage ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
              )}
            />
          </div>

          {/* Canvas Quick Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#141413]/10">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))))}
                className="rounded-lg border border-[#141413]/15 bg-white p-2 text-[#141413] hover:bg-[#FAF8F5] cursor-pointer"
                title="Zoom out"
                aria-label="Zoom out"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <input
                type="range"
                min={0.5}
                max={3.5}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                aria-label="Zoom level"
                className="w-24 sm:w-32 accent-[#B45309]"
              />
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(3.5, Number((z + 0.15).toFixed(2))))}
                className="rounded-lg border border-[#141413]/15 bg-white p-2 text-[#141413] hover:bg-[#FAF8F5] cursor-pointer"
                title="Zoom in"
                aria-label="Zoom in"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <span className="ml-1 text-xs font-medium text-[#5C5A55] tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRotation((r) => (r - 90) % 360)}
                className="rounded-lg border border-[#141413]/15 bg-white p-2 text-[#141413] hover:bg-[#FAF8F5] cursor-pointer"
                title="Rotate left 90°"
                aria-label="Rotate left 90 degrees"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setRotation((r) => (r + 90) % 360)}
                className="rounded-lg border border-[#141413]/15 bg-white p-2 text-[#141413] hover:bg-[#FAF8F5] cursor-pointer"
                title="Rotate right 90°"
                aria-label="Rotate right 90 degrees"
              >
                <RotateCw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setOffset({ x: 0, y: 0 });
                  setZoom(1);
                  setRotation(0);
                }}
                className="rounded-lg border border-[#141413]/15 bg-white px-2.5 py-1.5 text-xs font-medium text-[#141413] hover:bg-[#FAF8F5] cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Configuration Panel */}
      <div className="lg:col-span-5 space-y-6 rounded-2xl border border-[#141413]/10 bg-white p-5 sm:p-6 shadow-sm">
        {/* 1. Upload Photo */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-semibold text-[#141413] flex items-center gap-2">
              <ImagePlus className="h-4 w-4 text-[#B45309]" />
              1. Upload Your Photo
            </label>
            {!hasImage && (
              <button
                type="button"
                onClick={loadSampleArtwork}
                className="text-xs font-medium text-[#B45309] hover:underline cursor-pointer"
              >
                Try sample print
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) loadImageFromFile(file);
            }}
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full rounded-xl border-2 border-dashed border-[#141413]/20 bg-[#FAF8F5] px-4 py-4 text-center hover:border-[#B45309] transition-colors cursor-pointer"
          >
            <div className="flex flex-col items-center gap-1.5">
              <Upload className="h-5 w-5 text-[#B45309]" />
              <span className="text-sm font-medium text-[#141413]">
                {imageName ? `Selected: ${imageName}` : 'Click or drag & drop photo'}
              </span>
              <span className="text-xs text-[#5C5A55]">
                JPEG, PNG, or WebP up to 10 MB • Drag on canvas to pan
              </span>
            </div>
          </button>

          {uploadStatus === 'uploading' && (
            <p className="text-xs text-[#5C5A55]">Validating &amp; securing upload...</p>
          )}
          {uploadStatus === 'uploaded' && (
            <p className="text-xs text-[#2D5A3C] flex items-center gap-1">
              <Check className="h-3.5 w-3.5" /> High-res photo verified &amp; attached
            </p>
          )}
          {uploadError && (
            <p className="text-xs text-red-600">{uploadError}</p>
          )}
        </div>

        {/* 2. Crop & Rotation */}
        <div className="space-y-2.5">
          <label className="text-sm font-semibold text-[#141413] flex items-center gap-2">
            <Crop className="h-4 w-4 text-[#B45309]" />
            2. Crop &amp; Aspect Ratio
          </label>
          <div className="grid grid-cols-5 gap-1.5">
            {CROP_MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setCropMode(mode.id)}
                className={cn(
                  'rounded-lg border py-1.5 text-xs font-medium transition-colors cursor-pointer',
                  cropMode === mode.id
                    ? 'border-[#141413] bg-[#141413] text-[#FAF8F5]'
                    : 'border-[#141413]/15 bg-[#FAF8F5] text-[#141413] hover:border-[#141413]/40'
                )}
              >
                {mode.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 pt-1">
            <span className="text-xs text-[#5C5A55] w-16">Rotate:</span>
            <input
              type="range"
              min={-180}
              max={180}
              step={1}
              value={rotation}
              onChange={(e) => setRotation(Number(e.target.value))}
              aria-label="Fine rotation"
              className="flex-1 accent-[#B45309]"
            />
            <span className="text-xs font-medium text-[#141413] w-10 text-right tabular-nums">
              {rotation}°
            </span>
          </div>
        </div>

        {/* 3. Frame Style */}
        <div className="space-y-2.5">
          <label className="text-sm font-semibold text-[#141413] flex items-center gap-2">
            <Frame className="h-4 w-4 text-[#B45309]" />
            3. Frame Style
          </label>
          <div className="grid grid-cols-2 gap-2">
            {FRAME_STYLES.map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => handleStyleSelect(style)}
                className={cn(
                  'flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all cursor-pointer',
                  frameStyle === style.id
                    ? 'border-[#B45309] bg-[#FEF3C7]/40 ring-1 ring-[#B45309]'
                    : 'border-[#141413]/12 bg-white hover:border-[#141413]/30'
                )}
              >
                <span
                  className="h-6 w-6 shrink-0 rounded-md border border-black/15"
                  style={{ backgroundColor: style.frameHex }}
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#141413] truncate">
                    {style.label}
                  </div>
                  <div className="text-[11px] text-[#5C5A55]">
                    {style.priceAddon > 0 ? `+${formatINR(style.priceAddon)}` : 'Included'}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 4. Size */}
        <div className="space-y-2.5">
          <label className="text-sm font-semibold text-[#141413] flex items-center gap-2">
            <Maximize2 className="h-4 w-4 text-[#B45309]" />
            4. Frame Size
          </label>
          <div className="grid grid-cols-4 gap-2">
            {FRAME_SIZES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setFrameSize(s.id)}
                className={cn(
                  'rounded-xl border p-2 text-center transition-all cursor-pointer',
                  frameSize === s.id
                    ? 'border-[#141413] bg-[#141413] text-[#FAF8F5]'
                    : 'border-[#141413]/15 bg-[#FAF8F5] text-[#141413] hover:border-[#141413]/40'
                )}
              >
                <div className="text-xs font-semibold">{s.label}</div>
                <div
                  className={cn(
                    'text-[10px]',
                    frameSize === s.id ? 'text-[#FAF8F5]/75' : 'text-[#5C5A55]'
                  )}
                >
                  {formatINR(s.price)}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 5. Color & Material */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#5C5A55]">
              Frame Color
            </label>
            <div className="flex flex-wrap gap-2">
              {FRAME_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setFrameColor(c.id)}
                  title={c.label}
                  aria-label={c.label}
                  className={cn(
                    'h-7 w-7 rounded-full border-2 transition-transform cursor-pointer',
                    frameColor === c.id
                      ? 'border-[#B45309] scale-110 ring-2 ring-[#B45309]/30'
                      : 'border-[#141413]/20 hover:scale-105'
                  )}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
            <p className="text-xs text-[#5C5A55]">{frameColor}</p>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#5C5A55]">
              Material
            </label>
            <div className="space-y-1.5">
              {FRAME_MATERIALS.map((mat) => (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => setFrameMaterial(mat.id)}
                  className={cn(
                    'w-full flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs transition-colors cursor-pointer',
                    frameMaterial === mat.id
                      ? 'border-[#141413] bg-[#141413] text-[#FAF8F5]'
                      : 'border-[#141413]/15 bg-[#FAF8F5] text-[#141413]'
                  )}
                >
                  <span className="font-medium">{mat.id}</span>
                  <span className="opacity-75">
                    {mat.priceAddon > 0 ? `+${formatINR(mat.priceAddon)}` : 'Std'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 6. Mat Board & Engraving */}
        <div className="space-y-3 rounded-xl bg-[#FAF8F5] p-3.5 border border-[#141413]/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#B45309]" />
              <div>
                <div className="text-xs font-semibold text-[#141413]">
                  Archival Mat Board
                </div>
                <div className="text-[11px] text-[#5C5A55]">
                  Museum acid-free bevelled border (+₹150)
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={matBoard}
              onClick={() => setMatBoard((m) => !m)}
              className={cn(
                'relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer',
                matBoard ? 'bg-[#B45309]' : 'bg-[#141413]/20'
              )}
            >
              <span
                className={cn(
                  'pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transition-transform',
                  matBoard ? 'translate-x-5' : 'translate-x-0'
                )}
              />
            </button>
          </div>

          {matBoard && (
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setMatColor('off-white')}
                className={cn(
                  'flex-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer',
                  matColor === 'off-white'
                    ? 'border-[#141413] bg-white text-[#141413]'
                    : 'border-[#141413]/15 text-[#5C5A55]'
                )}
              >
                Off-White Mat
              </button>
              <button
                type="button"
                onClick={() => setMatColor('charcoal')}
                className={cn(
                  'flex-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer',
                  matColor === 'charcoal'
                    ? 'border-[#141413] bg-[#141413] text-[#FAF8F5]'
                    : 'border-[#141413]/15 text-[#5C5A55]'
                )}
              >
                Charcoal Mat
              </button>
            </div>
          )}

          <div>
            <input
              type="text"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              maxLength={40}
              placeholder="Optional caption / nameplate (e.g., Ladakh '26)"
              className="w-full rounded-lg border border-[#141413]/15 bg-white px-3 py-2 text-xs text-[#141413] placeholder:text-[#5C5A55]/70 focus:border-[#B45309] focus:outline-none"
            />
          </div>
        </div>

        {/* Total & Add to Cart */}
        <div className="pt-2 border-t border-[#141413]/10 space-y-3">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-xs uppercase tracking-wider text-[#5C5A55]">
                Custom Frame Total
              </span>
              <div className="text-2xl font-bold font-[family-name:var(--font-space-grotesk)] text-[#141413]">
                {formatINR(totalPrice)}
              </div>
            </div>
            <span className="text-xs text-[#2D5A3C] font-medium">
              Incl. GST • Free shipping ₹999+
            </span>
          </div>

          <Button
            type="button"
            variant="brass"
            size="lg"
            className="w-full"
            disabled={addingToCart}
            onClick={handleAddToCart}
          >
            <ShoppingBag className="h-4 w-4" />
            {addingToCart ? 'Adding Custom Frame...' : 'Add Custom Frame to Cart'}
          </Button>

          {addedSuccess && (
            <div className="rounded-xl border border-[#2D5A3C]/25 bg-[#E7F3EC] p-3 text-xs text-[#2D5A3C] flex items-center justify-between gap-2">
              <span className="font-medium">
                Added to cart with your live preview!
              </span>
              <Link
                href="/cart"
                className="font-semibold underline hover:text-[#141413]"
              >
                View Cart →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
