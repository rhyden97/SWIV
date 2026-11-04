import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type Tone = "neutral" | "info" | "success" | "warning" | "danger";

const TONE_VARIANT: Record<Tone, "secondary" | "outline" | "success" | "warning" | "destructive"> = {
  neutral: "secondary",
  info: "outline",
  success: "success",
  warning: "warning",
  danger: "destructive",
};

export function ToneBadge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: Tone;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Badge variant={TONE_VARIANT[tone]} className={cn("font-normal", className)}>
      {children}
    </Badge>
  );
}

const PURCHASE_TONES: Record<string, Tone> = {
  borrador: "neutral",
  enviada: "info",
  en_transito: "warning",
  recibida: "success",
  cancelada: "danger",
};

const PURCHASE_LABELS: Record<string, string> = {
  borrador: "Borrador",
  enviada: "Enviada",
  en_transito: "En tránsito",
  recibida: "Recibida",
  cancelada: "Cancelada",
};

export function PurchaseStatusBadge({ status }: { status: string }) {
  return (
    <ToneBadge tone={PURCHASE_TONES[status] ?? "neutral"}>
      {PURCHASE_LABELS[status] ?? status}
    </ToneBadge>
  );
}

const SEVERITY_TONES: Record<string, Tone> = {
  critica: "danger",
  alta: "warning",
  media: "info",
};

const SEVERITY_LABELS: Record<string, string> = {
  critica: "Crítica",
  alta: "Alta",
  media: "Media",
};

export function SeverityBadge({ severity }: { severity: string }) {
  return (
    <ToneBadge tone={SEVERITY_TONES[severity] ?? "neutral"}>
      {SEVERITY_LABELS[severity] ?? severity}
    </ToneBadge>
  );
}

const ABC_TONES: Record<string, Tone> = { A: "success", B: "warning", C: "neutral" };

export function AbcBadge({ value }: { value: string }) {
  return <ToneBadge tone={ABC_TONES[value] ?? "neutral"}>Clase {value}</ToneBadge>;
}

export function StockBadge({
  stock,
  minimo,
}: {
  stock: number;
  minimo: number;
}) {
  if (stock === 0) return <ToneBadge tone="danger">Agotado</ToneBadge>;
  if (stock <= minimo) return <ToneBadge tone="warning">Bajo mínimo</ToneBadge>;
  return <ToneBadge tone="success">Disponible</ToneBadge>;
}
