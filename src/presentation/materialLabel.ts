// Keep catalog keys stable for saved designs, pricing and texture lookup.
const labels = new Map<string, string>([
  ["Ágata blanca (Dragon Vein)", "Ágata blanca"],
  ["Ágata naranja (Dragon Vein)", "Ágata naranja"],
  ["Ágata café (Dragon Vein)", "Ágata café"],
  ["Ágata Mixed", "Ágata mixta"],
  ["Perlin Tourmaline", "Turmalina multicolor"],
  ["Aurora Glass azul", "Vidrio aurora azul"],
  ["Aurora Glass amarillo", "Vidrio aurora amarillo"],
  ["Brush Lemon Jade", "Jade limón veteado"],
]);

export function materialLabel(name: string): string {
  return labels.get(name) ?? name;
}
