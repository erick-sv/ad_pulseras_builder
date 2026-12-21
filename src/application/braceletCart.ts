import { isWristSizeCm, type WristSizeCm } from "../domain/wristSize";
import type { BraceletPiece } from "../domain/replaceLogoPlate";

export interface CartItem {
  readonly id: string;
  readonly pieces: readonly BraceletPiece[];
  readonly wristSizeCm: WristSizeCm;
  readonly quantity: number;
  readonly thumbnail?: string;
}

const cartStorageKey = "ad-bracelet-cart-v1";

function isPiece(value: unknown): value is BraceletPiece {
  if (!value || typeof value !== "object" || !("kind" in value) ||
      !("name" in value) || typeof value.name !== "string") return false;
  if (value.kind === "stone") {
    return "diameterMm" in value && (value.diameterMm === 8 || value.diameterMm === 10) &&
      (!("finish" in value) || value.finish === "matte" || value.finish === undefined);
  }
  return value.kind === "logo-plate" && "dimensionsMm" in value &&
    Array.isArray(value.dimensionsMm) && value.dimensionsMm.length === 3 &&
    value.dimensionsMm.every((dimension: unknown) => typeof dimension === "number" && Number.isFinite(dimension) && dimension > 0);
}

function isCartItem(value: unknown): value is CartItem {
  return Boolean(value && typeof value === "object" && "id" in value && typeof value.id === "string" &&
    "wristSizeCm" in value && typeof value.wristSizeCm === "number" && isWristSizeCm(value.wristSizeCm) &&
    "quantity" in value && typeof value.quantity === "number" && Number.isSafeInteger(value.quantity) &&
    value.quantity > 0 && "pieces" in value && Array.isArray(value.pieces) &&
    value.pieces.length > 0 && value.pieces.every(isPiece) &&
    (!("thumbnail" in value) || (typeof value.thumbnail === "string" &&
      /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value.thumbnail))));
}

export function readBraceletCart(): readonly CartItem[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(cartStorageKey) ?? "[]");
    return Array.isArray(data) ? data.filter(isCartItem) : [];
  } catch {
    return [];
  }
}

export function saveBraceletCart(items: readonly CartItem[]): boolean {
  try {
    if (items.length === 0) {
      localStorage.removeItem(cartStorageKey);
    } else {
      localStorage.setItem(cartStorageKey, JSON.stringify(items));
    }
    return true;
  } catch {
    return false;
  }
}

export function addBracelet(
  items: readonly CartItem[], wristSizeCm: WristSizeCm, pieces: readonly BraceletPiece[],
  captureThumbnail: () => string | undefined,
): readonly CartItem[] {
  const id = JSON.stringify([wristSizeCm, pieces.map((piece) => piece.kind === "stone"
    ? [piece.kind, piece.name, piece.diameterMm, piece.finish ?? null]
    : [piece.kind, piece.name, ...piece.dimensionsMm])]);
  const existing = items.find((item) => item.id === id);
  if (existing?.thumbnail) return changeBraceletQuantity(items, id, 1);
  const thumbnail = captureThumbnail();
  if (existing) {
    return changeBraceletQuantity(items, id, 1).map((item) =>
      item.id === id && thumbnail ? { ...item, thumbnail } : item);
  }
  return [...items, { id, wristSizeCm, pieces, quantity: 1, ...(thumbnail && { thumbnail }) }];
}

export function changeBraceletQuantity(items: readonly CartItem[], id: string, change: -1 | 1) {
  return items.map((item) => {
    const quantity = item.quantity + change;
    return item.id === id && Number.isSafeInteger(quantity) && quantity > 0 ? { ...item, quantity } : item;
  });
}
