import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" width={size} height={size}>
      <circle cx="32" cy="32" r="22" stroke="#37618E" strokeWidth="8" strokeLinecap="round" />
      <path d="M50 22 C 46 14, 38 10, 32 10" stroke="#37618E" strokeWidth="8" strokeLinecap="round" />
      <path d="M44 44 L 54 54" stroke="#F58F1E" strokeWidth="8" strokeLinecap="round" />
    </svg>
  );
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="flex-1 flex items-center justify-center p-4" style={{ background: "var(--background)" }}>
      <Card className="w-full max-w-md" style={{ boxShadow: "var(--elev-2)" }}>
        <CardHeader className="text-center">
          <div className="mx-auto mb-4">
            <LogoMark size={48} />
          </div>
          <CardTitle className="text-2xl font-semibold tracking-tight">
            Clover <span style={{ color: "var(--brand-orange)" }}>Demo</span>
          </CardTitle>
          <CardDescription className="text-[13.5px]">
            Conecta tu tienda Clover para gestionar inventario, crear órdenes y
            generar links de pago.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>
                {error === "missing_code"
                  ? "No se recibió el código de autorización de Clover."
                  : error === "token_exchange_failed"
                    ? "Error al obtener el token de acceso. Intenta de nuevo."
                    : `Error: ${error}`}
              </AlertDescription>
            </Alert>
          )}
          <Button size="lg" className="w-full" nativeButton={false} render={<a href="/api/auth/clover" />}>
            Conectar con Clover
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
