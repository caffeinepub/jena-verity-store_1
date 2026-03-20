import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, ShoppingCart, Wifi, WifiOff } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Sale } from "../backend.d";
import {
  useGetAllProducts,
  useGetAllSales,
  useRecordSale,
} from "../hooks/useQueries";

function fmt(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(ts: bigint) {
  const ms = Number(ts) / 1_000_000;
  return new Date(ms).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const SAMPLE_SALES: Sale[] = [
  {
    id: "ss1",
    productId: "s1",
    productName: "Chocolate",
    quantitySold: BigInt(3),
    unitPrice: 40,
    totalAmount: 120,
    onlinePayment: true,
    timestamp: BigInt(Date.now() * 1_000_000 - 3600_000_000_000),
  },
  {
    id: "ss2",
    productId: "s6",
    productName: "Tea",
    quantitySold: BigInt(5),
    unitPrice: 15,
    totalAmount: 75,
    onlinePayment: false,
    timestamp: BigInt(Date.now() * 1_000_000 - 7200_000_000_000),
  },
  {
    id: "ss3",
    productId: "s5",
    productName: "Coffee",
    quantitySold: BigInt(2),
    unitPrice: 60,
    totalAmount: 120,
    onlinePayment: true,
    timestamp: BigInt(Date.now() * 1_000_000 - 10800_000_000_000),
  },
];

interface SalesProps {
  isAdmin: boolean;
}

export default function Sales({ isAdmin }: SalesProps) {
  const { data: productsData } = useGetAllProducts();
  const { data: salesData, isLoading: salesLoading } = useGetAllSales();
  const recordSale = useRecordSale();

  const products = productsData ?? [];
  const sales = salesData && salesData.length > 0 ? salesData : SAMPLE_SALES;

  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [paymentType, setPaymentType] = useState<"online" | "offline">(
    "offline",
  );

  const selectedProduct = products.find((p) => p.id === selectedProductId);
  const total = selectedProduct
    ? selectedProduct.price * Number.parseInt(quantity || "0", 10)
    : 0;

  const handleRecord = () => {
    if (!selectedProduct) {
      toast.error("Please select a product");
      return;
    }
    const qty = Number.parseInt(quantity, 10);
    if (!qty || qty < 1) {
      toast.error("Invalid quantity");
      return;
    }

    recordSale.mutate(
      {
        id: crypto.randomUUID(),
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        quantitySold: BigInt(qty),
        unitPrice: selectedProduct.price,
        totalAmount: selectedProduct.price * qty,
        onlinePayment: paymentType === "online",
      },
      {
        onSuccess: () => {
          toast.success("Sale recorded!");
          setSelectedProductId("");
          setQuantity("1");
        },
        onError: () => toast.error("Failed to record sale"),
      },
    );
  };

  const sortedSales = [...sales].sort(
    (a, b) => Number(b.timestamp) - Number(a.timestamp),
  );

  return (
    <div className="space-y-6" data-ocid="sales.section">
      {/* Record Sale Form */}
      {isAdmin && (
        <div className="bg-card border border-border rounded-xl p-5 shadow-xs">
          <h2 className="text-base font-bold text-foreground mb-4">
            Record New Sale
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label>Product</Label>
              <Select
                value={selectedProductId}
                onValueChange={setSelectedProductId}
              >
                <SelectTrigger className="mt-1" data-ocid="sales.select">
                  <SelectValue placeholder="Select a product..." />
                </SelectTrigger>
                <SelectContent>
                  {products
                    .filter((p) => p.inStock)
                    .map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name} — {fmt(p.price)} (Qty: {String(p.quantity)})
                      </SelectItem>
                    ))}
                  {products.filter((p) => p.inStock).length === 0 && (
                    <SelectItem value="__none__" disabled>
                      No in-stock products
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="sale-qty">Quantity</Label>
              <Input
                id="sale-qty"
                type="number"
                min="1"
                className="mt-1"
                data-ocid="sales.input"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>
            <div>
              <Label>Payment Type</Label>
              <div className="flex gap-2 mt-1">
                <button
                  type="button"
                  data-ocid="sales.offline.toggle"
                  onClick={() => setPaymentType("offline")}
                  className={`flex-1 h-9 rounded-lg text-sm font-medium border transition-colors flex items-center justify-center gap-2 ${
                    paymentType === "offline"
                      ? "border-primary text-white"
                      : "border-border text-muted-foreground hover:border-primary/40"
                  }`}
                  style={
                    paymentType === "offline"
                      ? { background: "oklch(var(--primary))" }
                      : {}
                  }
                >
                  <WifiOff className="w-3.5 h-3.5" /> Offline
                </button>
                <button
                  type="button"
                  data-ocid="sales.online.toggle"
                  onClick={() => setPaymentType("online")}
                  className={`flex-1 h-9 rounded-lg text-sm font-medium border transition-colors flex items-center justify-center gap-2 ${
                    paymentType === "online"
                      ? "border-primary text-white"
                      : "border-border text-muted-foreground hover:border-primary/40"
                  }`}
                  style={
                    paymentType === "online"
                      ? { background: "oklch(var(--primary))" }
                      : {}
                  }
                >
                  <Wifi className="w-3.5 h-3.5" /> Online
                </button>
              </div>
            </div>
            <div className="col-span-2 flex items-center justify-between">
              <div>
                {selectedProduct && (
                  <p className="text-sm text-muted-foreground">
                    Total:{" "}
                    <span className="font-bold text-foreground text-base">
                      {fmt(total)}
                    </span>
                  </p>
                )}
              </div>
              <Button
                onClick={handleRecord}
                disabled={!selectedProductId || recordSale.isPending}
                data-ocid="sales.submit_button"
              >
                {recordSale.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />{" "}
                    Recording...
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4 mr-2" /> Record Sale
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Sales History */}
      <div>
        <h2 className="text-base font-bold text-foreground mb-3">
          Sales History
        </h2>
        <div className="bg-card border border-border rounded-xl shadow-xs overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="text-xs font-semibold">Product</TableHead>
                <TableHead className="text-xs font-semibold text-right">
                  Qty
                </TableHead>
                <TableHead className="text-xs font-semibold text-right">
                  Unit Price
                </TableHead>
                <TableHead className="text-xs font-semibold text-right">
                  Total
                </TableHead>
                <TableHead className="text-xs font-semibold">Payment</TableHead>
                <TableHead className="text-xs font-semibold">
                  Date & Time
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {salesLoading ? (
                (["sk1", "sk2", "sk3", "sk4"] as const).map((key) => (
                  <TableRow key={key}>
                    {(["c1", "c2", "c3", "c4", "c5", "c6"] as const).map(
                      (ck) => (
                        <TableCell key={ck}>
                          <Skeleton className="h-4 w-20" />
                        </TableCell>
                      ),
                    )}
                  </TableRow>
                ))
              ) : sortedSales.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-32 text-center text-muted-foreground"
                    data-ocid="sales.empty_state"
                  >
                    No sales recorded yet.
                  </TableCell>
                </TableRow>
              ) : (
                sortedSales.map((sale, idx) => (
                  <TableRow key={sale.id} data-ocid={`sales.item.${idx + 1}`}>
                    <TableCell className="font-medium text-sm">
                      {sale.productName}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {String(sale.quantitySold)}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {fmt(sale.unitPrice)}
                    </TableCell>
                    <TableCell className="text-right text-sm font-semibold">
                      {fmt(sale.totalAmount)}
                    </TableCell>
                    <TableCell>
                      {sale.onlinePayment ? (
                        <Badge
                          className="text-xs border-0 font-semibold"
                          style={{
                            background: "oklch(0.940 0.050 258)",
                            color: "oklch(0.420 0.180 258)",
                          }}
                        >
                          <Wifi className="w-3 h-3 mr-1" /> Online
                        </Badge>
                      ) : (
                        <Badge
                          className="text-xs border-0 font-semibold"
                          style={{
                            background: "oklch(0.975 0.050 80)",
                            color: "oklch(0.550 0.140 60)",
                          }}
                        >
                          <WifiOff className="w-3 h-3 mr-1" /> Offline
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatDate(sale.timestamp)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
