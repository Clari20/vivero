// Pasa a minúsculas y quita tildes para comparar textos al buscar
export function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export const isPlant = (category: string) => category === "interior" || category === "exterior";

// Productos vivos o para sembrar: muestran luz, riego y mascotas
export const hasCare = (category: string) =>
  ["interior", "exterior", "plantines", "enredaderas", "semillas"].includes(category);
// Se venden con la maceta de la foto
export const includesPot = isPlant;
