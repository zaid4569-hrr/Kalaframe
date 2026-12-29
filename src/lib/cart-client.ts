import {
  openCartDrawerGlobal,
  readStoredCart,
  writeStoredCart,
  type CartCustomizationDetails,
  type CartItem,
} from '@/lib/cart/store';

export interface CartCustomizationPayload {
  uploadedImageUrl?: string;
  uploadedStorageKey?: string;
  previewDataUrl?: string;
  frameStyle: string;
  frameSize: string;
  frameColor: string;
  frameMaterial: string;
  matBoard: boolean;
  matColor: 'off-white' | 'charcoal' | 'none';
  crop: {
    x: number;
    y: number;
    zoom: number;
    rotation: number;
  };
  customText?: string;
  notes?: string;
}

export interface LocalCartItem {
  id: string;
  productId: string;
  productSlug: string;
  productName: string;
  variantId?: string;
  variantTitle: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  imageUrl: string;
  customization?: CartCustomizationPayload;
  addedAt: string;
}

function toStoreCustomization(
  customization?: CartCustomizationPayload
): CartCustomizationDetails | undefined {
  if (!customization) return undefined;
  return {
    uploadedImageUrl: customization.uploadedImageUrl,
    uploadedStorageKey: customization.uploadedStorageKey,
    previewUrl: customization.previewDataUrl,
    frameColor: customization.frameColor,
    frameSize: customization.frameSize,
    finish: 'matte',
    matBoard: customization.matColor,
    customText: customization.customText,
  };
}

function makeCartItemId(
  productId: string,
  variantId: string,
  hasCustomization: boolean
): string {
  if (hasCustomization) {
    return `${productId}:${variantId}:custom:${Date.now()}:${Math.random()
      .toString(36)
      .slice(2, 7)}`;
  }
  return `${productId}:${variantId}`;
}

export function readLocalCart(): CartItem[] {
  return readStoredCart().items;
}

export async function addItemToCart(
  item: Omit<LocalCartItem, 'id' | 'addedAt'>,
  options: { openDrawer?: boolean } = { openDrawer: true }
): Promise<CartItem[]> {
  const currentState = readStoredCart();
  const variantId = item.variantId || 'default';
  const hasCustomization = Boolean(item.customization);

  const existingIndex = hasCustomization
    ? -1
    : currentState.items.findIndex(
        (c) =>
          c.productId === item.productId &&
          c.variantId === variantId &&
          !c.customization
      );

  let updatedItems: CartItem[];
  if (existingIndex >= 0) {
    updatedItems = currentState.items.map((c, idx) =>
      idx === existingIndex
        ? { ...c, quantity: Math.min(20, c.quantity + item.quantity) }
        : c
    );
  } else {
    const newItem: CartItem = {
      id: makeCartItemId(item.productId, variantId, hasCustomization),
      productId: item.productId,
      slug: item.productSlug,
      name: item.productName,
      variantId,
      variantTitle: item.variantTitle,
      sku: item.sku,
      imageUrl: item.imageUrl,
      unitPriceInr: item.unitPrice,
      quantity: Math.min(20, Math.max(1, item.quantity)),
      customization: toStoreCustomization(item.customization),
    };
    updatedItems = [...currentState.items, newItem];
  }

  writeStoredCart({
    ...currentState,
    items: updatedItems,
  });

  if (options.openDrawer !== false) {
    openCartDrawerGlobal();
  }

  // Best-effort sync with backend cart API if available
  try {
    await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
        customization: item.customization
          ? {
              uploadedImageUrl: item.customization.uploadedImageUrl,
              uploadedStorageKey: item.customization.uploadedStorageKey,
              frameColor: item.customization.frameColor,
              frameSize: item.customization.frameSize,
              finish: 'matte',
              matBoard: item.customization.matColor,
              crop: item.customization.crop,
              customText: item.customization.customText,
            }
          : undefined,
      }),
    });
  } catch {
    // Cart API may not be mounted or user is guest; localStorage remains authoritative until sync
  }

  return updatedItems;
}
