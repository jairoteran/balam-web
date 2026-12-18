export type BalamService = {
  name: string;
  price: number;
  from?: boolean;
  range?: number;
};
export const allCategories: {
  id: string;
  name: string;
  intro: string;
  services: BalamService[];
}[] = [
  {
    id: "maquillaje",
    name: "Maquillaje",
    intro:
      "De un acabado natural a un look de noche. Elige cómo quieres verte.",
    services: [
      { name: "Maquillaje natural", price: 25 },
      { name: "Maquillaje social", price: 30 },
      { name: "Maquillaje Glam", price: 35 },
      { name: "Maquillaje Full Glam", price: 40 },
      { name: "Maquillaje con pestañas premium", price: 35 },
      { name: "Graduación", price: 30 },
      { name: "Cumpleaños", price: 30 },
      { name: "Quinceañera", price: 40 },
      { name: "Reina y eventos especiales", price: 45, from: true },
      { name: "Maquillaje artístico", price: 40, from: true },
    ],
  },
  {
    id: "mirada",
    name: "Cejas & pestañas",
    intro:
      "Diseños que acompañan tus facciones, desde un lifting hasta extensiones.",
    services: [
      { name: "Extensiones clásicas", price: 30 },
      { name: "Extensiones híbridas", price: 32 },
      { name: "Extensiones volumen", price: 35 },
      { name: "Efectos de pestañas en tendencia", price: 40, range: 60 },
      { name: "Mantenimiento de extensiones", price: 10, range: 20 },
      { name: "Retiro de extensiones", price: 15 },
      { name: "Lifting de pestañas", price: 20 },
      { name: "Lifting efecto rímel", price: 25 },
      { name: "Laminado de cejas", price: 20 },
      { name: "Diseño de cejas / visagismo", price: 10 },
      { name: "Depilación con hilo", price: 7 },
      { name: "Depilación con navaja", price: 5 },
      { name: "Depilación con cera", price: 7 },
      { name: "Henna + laminado de cejas", price: 30 },
      { name: "Pestañas punto a punto", price: 15 },
    ],
  },
  {
    id: "unas",
    name: "Manicura & pedicura",
    intro: "Color, forma y acabados para tus manos y pies.",
    services: [
      { name: "Uñas acrílicas escultóricas", price: 30 },
      { name: "Acrílicas con tip", price: 25 },
      { name: "Soft gel", price: 25 },
      { name: "Poligel", price: 25 },
      { name: "Manicura semipermanente", price: 12 },
      { name: "Manicura tradicional", price: 8 },
      { name: "Pedicura tradicional", price: 10 },
      { name: "Pedicura semipermanente", price: 12 },
      { name: "Limpieza de manicura", price: 5 },
      { name: "Limpieza de pedicura", price: 6 },
    ],
  },
  {
    id: "faciales",
    name: "Cuidado facial",
    intro:
      "Opciones de limpieza, hidratación y cuidado para conversar según tu piel.",
    services: [
      { name: "Limpieza facial profunda", price: 40 },
      { name: "Hidratación facial especializada", price: 50 },
      { name: "Tratamiento antiage", price: 70 },
      { name: "Tratamiento para melasma", price: 70 },
      { name: "Tratamiento para el acné", price: 70 },
      { name: "Limpieza equilibrante para caballeros", price: 40 },
      { name: "Drenaje linfático facial", price: 30 },
      { name: "Depilación facial", price: 15 },
    ],
  },
  {
    id: "corporales",
    name: "Cuidado corporal",
    intro: "Un espacio en tu agenda para el cuidado y el descanso.",
    services: [
      { name: "Masaje reductor", price: 35 },
      { name: "Reafirmación corporal", price: 40 },
      { name: "Tratamiento anticelulitis", price: 50 },
      { name: "Tratamiento antiestrías", price: 45 },
      { name: "Drenaje linfático corporal", price: 40 },
      { name: "Masaje de piedras calientes", price: 30 },
      { name: "Quiromasaje", price: 30 },
      { name: "Masaje de espalda", price: 20 },
      { name: "Tratamiento para pies cansados", price: 20 },
    ],
  },
  {
    id: "novias",
    name: "Novias",
    intro: "El maquillaje para tu boda empieza por lo que te hace sentir tú.",
    services: [
      { name: "Maquillaje de novia", price: 60 },
      { name: "Prueba de maquillaje", price: 35 },
      { name: "Maquillaje y peinado de novia", price: 100, from: true },
      {
        name: "Maquillaje de larga duración para novia",
        price: 75,
        from: true,
      },
    ],
  },
  {
    id: "estetica",
    name: "Medicina estética",
    intro:
      "Procedimientos sujetos a valoración por un profesional habilitado y cotización individual.",
    services: [
      { name: "Bioestimulador Radiesse", price: 500 },
      { name: "NCTF", price: 150 },
      { name: "Exosomas", price: 70 },
      { name: "Principio activo + Dermapen", price: 60 },
      { name: "Botox · tercio superior", price: 250 },
      { name: "Botox · full face", price: 320 },
      { name: "Rinomodelación · 1 jeringa", price: 300 },
      { name: "Anclaje: pómulos y mentón · 3 jeringas", price: 500 },
      { name: "Armonización facial", price: 1600 },
      { name: "Hilos tensores para reposición facial", price: 420 },
      { name: "Hilos para redensificación cutánea", price: 360 },
    ],
  },
];
// Keep inactive services for future reactivation, outside the public catalogue and agenda.
const categoryOrder = ["estetica", "faciales", "corporales", "mirada", "novias", "maquillaje"];
export const categories = categoryOrder.map(id => allCategories.find(category => category.id === id)!);
export const priceLabel = (s: BalamService) =>
  `Desde $${s.price.toLocaleString("en-US")}${s.range ? `–$${s.range}` : ""}`;
