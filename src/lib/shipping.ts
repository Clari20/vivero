// Envíos: precios aproximados y puntos de retiro inventados. Todo se ajusta en este archivo.
export const STORE = {
  name: "Vivero Raíz",
  address: "Av. de las Plantas 1234, CABA (CP 1414)",
  hours: "Lunes a sábado de 9 a 18 h",
};
export const FREE_FROM = 60000;

export type Carrier = "correo" | "andreani";
export const carrierNames: Record<Carrier, string> = {
  correo: "Correo Argentino",
  andreani: "Andreani",
};
export const deliveryNames = {
  home: "Envío a domicilio",
  pickup: "Retiro en el local",
  point: "Punto de retiro",
} as const;

type Zone = 1 | 2 | 3 | 4;
// Zona, capital y dos calles para los puntos de retiro de cada provincia
const provinces = {
  C: ["CABA", 1, "Caballito", "Av. Rivadavia 5210", "Belgrano", "Av. Cabildo 2140"],
  B: ["Buenos Aires", 2, "La Plata", "Calle 8 N.º 742", "Mar del Plata", "Av. Colón 2350"],
  S: ["Santa Fe", 2, "Rosario", "Córdoba 1480", "Santa Fe", "San Martín 2315"],
  E: ["Entre Ríos", 2, "Paraná", "Urquiza 1020", "Concordia", "Entre Ríos 455"],
  X: ["Córdoba", 2, "Córdoba", "Av. Colón 610", "Villa María", "Bv. España 320"],
  L: ["La Pampa", 2, "Santa Rosa", "Av. San Martín 215", "General Pico", "Calle 17 N.º 880"],
  M: ["Mendoza", 3, "Mendoza", "Av. San Martín 1250", "Godoy Cruz", "Perito Moreno 430"],
  J: ["San Juan", 3, "San Juan", "Av. Libertador 980", "Rawson", "España 1540"],
  D: ["San Luis", 3, "San Luis", "Rivadavia 760", "Villa Mercedes", "Pedernera 340"],
  F: ["La Rioja", 3, "La Rioja", "Pelagio B. Luna 520", "Chilecito", "25 de Mayo 115"],
  K: ["Catamarca", 3, "S. F. del V. de Catamarca", "Rivadavia 640", "Belén", "Lavalle 220"],
  T: ["Tucumán", 3, "S. M. de Tucumán", "25 de Mayo 480", "Yerba Buena", "Av. Aconquija 1620"],
  G: [
    "Santiago del Estero",
    3,
    "Santiago del Estero",
    "Av. Belgrano 1310",
    "La Banda",
    "Besares 90",
  ],
  A: ["Salta", 3, "Salta", "Caseros 750", "Orán", "Carlos Pellegrini 410"],
  Y: ["Jujuy", 3, "S. S. de Jujuy", "Belgrano 870", "Palpalá", "Av. Río de la Plata 205"],
  N: ["Misiones", 3, "Posadas", "Bolívar 1845", "Oberá", "Av. Sarmiento 530"],
  W: ["Corrientes", 3, "Corrientes", "Junín 1230", "Goya", "Colón 660"],
  H: ["Chaco", 3, "Resistencia", "Av. 9 de Julio 355", "Sáenz Peña", "Calle 12 N.º 410"],
  P: ["Formosa", 3, "Formosa", "Av. 25 de Mayo 610", "Clorinda", "San Martín 980"],
  Q: ["Neuquén", 4, "Neuquén", "Av. Argentina 340", "San Martín de los Andes", "Villegas 760"],
  R: ["Río Negro", 4, "Viedma", "Buenos Aires 285", "San Carlos de Bariloche", "Mitre 540"],
  U: ["Chubut", 4, "Comodoro Rivadavia", "San Martín 720", "Trelew", "25 de Mayo 330"],
  Z: [
    "Santa Cruz",
    4,
    "Río Gallegos",
    "Av. Kirchner 910",
    "Caleta Olivia",
    "Av. Independencia 160",
  ],
  V: ["Tierra del Fuego", 4, "Ushuaia", "Av. San Martín 1120", "Río Grande", "Perito Moreno 450"],
} satisfies Record<string, [string, Zone, string, string, string, string]>;
type Province = keyof typeof provinces;

// Rangos aproximados de códigos postales (desde, provincia)
const ranges: [number, Province | null][] = [
  [1000, "C"],
  [1500, "B"],
  [2000, "S"],
  [2700, "B"],
  [3000, "S"],
  [3100, "E"],
  [3300, "N"],
  [3400, "W"],
  [3500, "H"],
  [3600, "P"],
  [3700, "H"],
  [3800, null],
  [4000, "T"],
  [4200, "G"],
  [4400, "A"],
  [4500, "Y"],
  [4700, "K"],
  [4800, null],
  [5000, "X"],
  [5300, "F"],
  [5400, "J"],
  [5500, "M"],
  [5700, "D"],
  [5800, "X"],
  [6000, "B"],
  [6300, "L"],
  [6400, "B"],
  [8200, "L"],
  [8300, "Q"],
  [8400, "R"],
  [8600, null],
  [9000, "U"],
  [9300, "Z"],
  [9410, "V"],
  [9421, null],
];

// Acepta "5500" o el formato largo "M5500ABC"
export function findProvince(postalCode: string): Province | null {
  const match = postalCode
    .replace(/\s/g, "")
    .toUpperCase()
    .match(/^([A-Z])?(\d{4})([A-Z]{3})?$/);
  if (!match) return null;
  const number = Number(match[2]);
  const found = [...ranges].reverse().find(([from]) => number >= from)?.[1] ?? null;
  if (!found) return null;
  const letter = match[1];
  return letter && letter in provinces ? (letter as Province) : found;
}

// Peso estimado en kilos según la categoría
const weights: Record<string, number> = {
  semillas: 0.05,
  plantines: 0.5,
  accesorios: 0.6,
  enredaderas: 2,
  interior: 2.5,
  exterior: 2.5,
  macetas: 2,
};
const base: Record<Zone, Record<Carrier, number>> = {
  1: { correo: 4500, andreani: 5200 },
  2: { correo: 6800, andreani: 7600 },
  3: { correo: 8900, andreani: 9900 },
  4: { correo: 11500, andreani: 12900 },
};
const days: Record<Zone, Record<Carrier, string>> = {
  1: { correo: "3 a 5", andreani: "2 a 4" },
  2: { correo: "4 a 7", andreani: "3 a 5" },
  3: { correo: "5 a 8", andreani: "4 a 6" },
  4: { correo: "7 a 12", andreani: "6 a 9" },
};

export type ShippingLine = { category: string; price: number; quantity: number };

export function quoteShipping(postalCode: string, lines: ShippingLine[]) {
  const code = findProvince(postalCode);
  if (!code) return null;
  const [province, provinceZone, cityA, streetA, cityB, streetB] = provinces[code];
  // El Gran Buenos Aires (CP 1500 a 1899) tiene la misma tarifa que CABA
  const number = Number(postalCode.match(/\d{4}/)![0]);
  const zone: Zone = code === "B" && number >= 1500 && number < 1900 ? 1 : provinceZone;
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const weight = lines.reduce(
    (sum, line) => sum + (weights[line.category] ?? 2) * line.quantity,
    0,
  );
  const free = zone === 1 && subtotal >= FREE_FROM;
  // Los primeros 3 kg están incluidos; cada kilo extra suma según la zona
  const extra = Math.ceil(Math.max(0, weight - 3)) * 350 * zone;
  const price = (carrier: Carrier, factor: number) =>
    free ? 0 : Math.round(((base[zone][carrier] + extra) * factor) / 100) * 100;
  const carriers: Carrier[] = ["correo", "andreani"];
  return {
    province,
    free,
    home: carriers.map((carrier) => ({
      carrier,
      cost: price(carrier, 1),
      days: days[zone][carrier],
    })),
    points: [
      { id: `${code}-1`, carrier: "correo" as Carrier, city: cityA, street: streetA },
      { id: `${code}-2`, carrier: "andreani" as Carrier, city: cityB, street: streetB },
    ].map((point) => ({
      ...point,
      name: `Punto ${carrierNames[point.carrier]} ${point.city}`,
      address: `${point.street}, ${point.city}, ${province}`,
      cost: price(point.carrier, 0.8),
      days: days[zone][point.carrier],
    })),
  };
}
export type Quote = NonNullable<ReturnType<typeof quoteShipping>>;
