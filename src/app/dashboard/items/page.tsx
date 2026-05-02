import { cloverFetch } from "@/lib/clover/client";
import { CloverItemsResponseSchema, type CloverItem } from "@/lib/clover/schemas";
import { getSession } from "@/lib/clover/session";
import { ItemsTable } from "@/components/items-table";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default async function ItemsPage() {
  const session = await getSession();
  if (!session) return null;

  let items: CloverItem[] = [];
  let error: string | null = null;

  try {
    const data = await cloverFetch(
      `/v3/merchants/${session.merchantId}/items`,
      {},
      CloverItemsResponseSchema
    );
    items = data.elements;
  } catch (e) {
    error = e instanceof Error ? e.message : "Error al cargar inventario";
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight text-foreground" style={{ letterSpacing: "-0.015em" }}>
          Inventario
        </h1>
        <p className="text-[13.5px] text-muted-foreground mt-1">
          Productos disponibles en tu tienda Clover
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <ItemsTable items={items} />
    </div>
  );
}
