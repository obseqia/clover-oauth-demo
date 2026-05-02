import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cloverFetch } from "@/lib/clover/client";
import { CloverMerchantSchema } from "@/lib/clover/schemas";
import { getSession } from "@/lib/clover/session";
import { RefreshTokenButton } from "@/components/refresh-token-button";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) return null;

  let merchant;
  try {
    merchant = await cloverFetch(
      `/v3/merchants/${session.merchantId}`,
      {},
      CloverMerchantSchema
    );
  } catch {
    merchant = null;
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-foreground" style={{ letterSpacing: "-0.015em" }}>
          Dashboard
        </h1>
        <p className="text-[13.5px] text-muted-foreground mt-1">
          Resumen de tu conexión con Clover
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card style={{ boxShadow: "var(--elev-1)" }}>
          <CardHeader className="pb-2">
            <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground font-mono">
              Estado
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-3">
              <span className="text-[28px] font-semibold tabular-nums tracking-tight text-foreground" style={{ letterSpacing: "-0.02em" }}>
                Activo
              </span>
              <Badge variant="default">Conectado</Badge>
            </div>
          </CardContent>
        </Card>

        <Card style={{ boxShadow: "var(--elev-1)" }}>
          <CardHeader className="pb-2">
            <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground font-mono">
              Merchant ID
            </div>
          </CardHeader>
          <CardContent>
            <p className="font-mono text-sm text-foreground truncate">{session.merchantId}</p>
          </CardContent>
        </Card>

        {merchant && (
          <Card style={{ boxShadow: "var(--elev-1)" }}>
            <CardHeader className="pb-2">
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground font-mono">
                Moneda
              </div>
            </CardHeader>
            <CardContent>
              <span className="text-[28px] font-semibold tabular-nums tracking-tight text-foreground uppercase" style={{ letterSpacing: "-0.02em" }}>
                {merchant.currency || "USD"}
              </span>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Reauthorize card */}
      <Card style={{ boxShadow: "var(--elev-1)" }}>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Regenerar tokens de acceso</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-[13px] text-muted-foreground">
            Usa el refresh token almacenado para obtener un nuevo access token sin redirigir a Clover. Útil cuando el token expiró o agregaste permisos nuevos en el Developer Dashboard.
          </p>
          <RefreshTokenButton />
        </CardContent>
      </Card>

      {/* Merchant info card */}
      {merchant && (
        <Card style={{ boxShadow: "var(--elev-1)" }}>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">{merchant.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-[13.5px]">
            {merchant.address && (
              <div>
                <span className="text-muted-foreground text-[11px] font-semibold uppercase tracking-[0.06em] font-mono">
                  Dirección
                </span>
                <p className="mt-1 text-foreground">
                  {[
                    merchant.address.address1,
                    merchant.address.city,
                    merchant.address.state,
                    merchant.address.zip,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
