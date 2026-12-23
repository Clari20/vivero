export const stages = ["preparando", "enviado", "entregado"] as const;
export type Stage = (typeof stages)[number];

// El segundo paso cambia de nombre según cómo se entrega
export function stageName(stage: Stage, delivery: string) {
  if (stage === "enviado" && delivery === "pickup") return "Listo para retirar";
  if (stage === "enviado" && delivery === "point") return "Enviado al punto";
  return { preparando: "Preparando", enviado: "Enviado", entregado: "Entregado" }[stage];
}
