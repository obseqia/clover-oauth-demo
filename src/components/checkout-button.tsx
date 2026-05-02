"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface CheckoutItem {
  name: string;
  price: number;
  unitQty: number;
}

export function CheckoutButton({ lineItems }: { lineItems: CheckoutItem[] }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);

  async function handleGenerateLink() {
    setLoading(true);
    try {
      const res = await fetch("/api/clover/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shoppingCart: { lineItems },
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Error al generar link");
      }

      const data = await res.json();
      setCheckoutUrl(data.href);
      setOpen(true);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }

  function copyToClipboard() {
    if (checkoutUrl) {
      navigator.clipboard.writeText(checkoutUrl);
      toast.success("Link copiado al portapapeles");
    }
  }

  return (
    <>
      <Button onClick={handleGenerateLink} disabled={loading} size="lg">
        {loading ? "Generando..." : "Generar Link de Pago"}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Link de Pago Generado</DialogTitle>
            <DialogDescription>
              Comparte este link con tu cliente para que complete el pago.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input value={checkoutUrl ?? ""} readOnly className="flex-1" />
              <Button variant="outline" onClick={copyToClipboard}>
                Copiar
              </Button>
            </div>
            <Button
              className="w-full"
              nativeButton={false}
              render={<a href={checkoutUrl ?? "#"} target="_blank" rel="noopener noreferrer" />}
            >
              Abrir Checkout
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
