import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, Wifi, WifiOff } from "lucide-react";
import type { Sale } from "../backend.d";
import { useGetAllSales, useGetPaymentBreakdown } from "../hooks/useQueries";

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
  {
    id: "ss4",
    productId: "s7",
    productName: "Biscuit",
    quantitySold: BigInt(4),
    unitPrice: 25,
    totalAmount: 100,
    onlinePayment: false,
    timestamp: BigInt(Date.now() * 1_000_000 - 14400_000_000_000),
  },
];

export default function Payments() {
  const { data: breakdown, isLoading: breakdownLoading } =
    useGetPaymentBreakdown();
  const { data: salesData, isLoading: salesLoading } = useGetAllSales();

  const sales = salesData && salesData.length > 0 ? salesData : SAMPLE_SALES;
  const sortedSales = [...sales].sort(
    (a, b) => Number(b.timestamp) - Number(a.timestamp),
  );

  const onlineTotal =
    breakdown?.totalOnlineAmount ??
    sales
      .filter((s) => s.onlinePayment)
      .reduce((sum, s) => sum + s.totalAmount, 0);
  const offlineTotal =
    breakdown?.totalOfflineAmount ??
    sales
      .filter((s) => !s.onlinePayment)
      .reduce((sum, s) => sum + s.totalAmount, 0);
  const grandTotal = onlineTotal + offlineTotal;

  return (
    <div className="space-y-6" data-ocid="payments.section">
      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        {breakdownLoading ? (
          <>
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </>
        ) : (
          <>
            <Card
              className="border border-border shadow-xs"
              data-ocid="payments.online.card"
            >
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center"
                    style={{ background: "oklch(0.52 0.195 258 / 0.12)" }}
                  >
                    <Wifi
                      className="w-5 h-5"
                      style={{ color: "oklch(0.52 0.195 258)" }}
                    />
                  </div>
                  <Badge
                    className="text-xs border-0"
                    style={{
                      background: "oklch(0.940 0.050 258)",
                      color: "oklch(0.420 0.180 258)",
                    }}
                  >
                    Online
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">Total Online</p>
                <p className="text-2xl font-bold text-foreground mt-0.5">
                  {fmt(onlineTotal)}
                </p>
              </CardContent>
            </Card>

            <Card
              className="border border-border shadow-xs"
              data-ocid="payments.offline.card"
            >
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center"
                    style={{ background: "oklch(0.655 0.165 60 / 0.12)" }}
                  >
                    <WifiOff
                      className="w-5 h-5"
                      style={{ color: "oklch(0.655 0.165 60)" }}
                    />
                  </div>
                  <Badge
                    className="text-xs border-0"
                    style={{
                      background: "oklch(0.975 0.050 80)",
                      color: "oklch(0.550 0.140 60)",
                    }}
                  >
                    Offline
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">Total Offline</p>
                <p className="text-2xl font-bold text-foreground mt-0.5">
                  {fmt(offlineTotal)}
                </p>
              </CardContent>
            </Card>

            <Card
              className="border border-border shadow-xs"
              data-ocid="payments.total.card"
            >
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center"
                    style={{ background: "oklch(0.580 0.160 162 / 0.12)" }}
                  >
                    <TrendingUp
                      className="w-5 h-5"
                      style={{ color: "oklch(0.580 0.160 162)" }}
                    />
                  </div>
                  <Badge
                    className="text-xs border-0"
                    style={{
                      background: "oklch(0.958 0.040 162)",
                      color: "oklch(0.480 0.140 162)",
                    }}
                  >
                    All
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">Grand Total</p>
                <p className="text-2xl font-bold text-foreground mt-0.5">
                  {fmt(grandTotal)}
                </p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Online vs Offline bar */}
      {grandTotal > 0 && (
        <div className="bg-card border border-border rounded-xl p-5 shadow-xs">
          <h3 className="text-sm font-semibold text-foreground mb-3">
            Payment Split
          </h3>
          <div className="flex rounded-full overflow-hidden h-3 gap-0.5">
            <div
              className="h-full transition-all"
              style={{
                width: `${(onlineTotal / grandTotal) * 100}%`,
                background: "oklch(0.52 0.195 258)",
              }}
            />
            <div
              className="h-full transition-all"
              style={{
                width: `${(offlineTotal / grandTotal) * 100}%`,
                background: "oklch(0.655 0.165 60)",
              }}
            />
          </div>
          <div className="flex justify-between mt-2">
            <div className="flex items-center gap-1.5">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ background: "oklch(0.52 0.195 258)" }}
              />
              <span className="text-xs text-muted-foreground">
                Online (
                {grandTotal > 0
                  ? Math.round((onlineTotal / grandTotal) * 100)
                  : 0}
                %)
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ background: "oklch(0.655 0.165 60)" }}
              />
              <span className="text-xs text-muted-foreground">
                Offline (
                {grandTotal > 0
                  ? Math.round((offlineTotal / grandTotal) * 100)
                  : 0}
                %)
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Recent transactions */}
      <div>
        <h2 className="text-base font-bold text-foreground mb-3">
          Recent Transactions
        </h2>
        <div className="bg-card border border-border rounded-xl shadow-xs overflow-hidden">
          {salesLoading ? (
            <div className="p-4 space-y-3">
              {(["sk1", "sk2", "sk3", "sk4"] as const).map((key) => (
                <Skeleton key={key} className="h-14" />
              ))}
            </div>
          ) : sortedSales.length === 0 ? (
            <div
              className="h-32 flex items-center justify-center text-muted-foreground text-sm"
              data-ocid="payments.empty_state"
            >
              No transactions yet.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {sortedSales.slice(0, 20).map((sale, idx) => (
                <div
                  key={sale.id}
                  className="flex items-center justify-between px-5 py-3.5"
                  data-ocid={`payments.item.${idx + 1}`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center"
                      style={{
                        background: sale.onlinePayment
                          ? "oklch(0.940 0.050 258)"
                          : "oklch(0.975 0.050 80)",
                      }}
                    >
                      {sale.onlinePayment ? (
                        <Wifi
                          className="w-4 h-4"
                          style={{ color: "oklch(0.420 0.180 258)" }}
                        />
                      ) : (
                        <WifiOff
                          className="w-4 h-4"
                          style={{ color: "oklch(0.550 0.140 60)" }}
                        />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {sale.productName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(sale.timestamp)} · Qty:{" "}
                        {String(sale.quantitySold)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-foreground">
                      {fmt(sale.totalAmount)}
                    </p>
                    <Badge
                      className="text-xs border-0 mt-0.5"
                      style={{
                        background: sale.onlinePayment
                          ? "oklch(0.940 0.050 258)"
                          : "oklch(0.975 0.050 80)",
                        color: sale.onlinePayment
                          ? "oklch(0.420 0.180 258)"
                          : "oklch(0.550 0.140 60)",
                      }}
                    >
                      {sale.onlinePayment ? "Online" : "Offline"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
