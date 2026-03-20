import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Calendar,
  CalendarDays,
  IndianRupee,
  ShoppingCart,
  TrendingUp,
  Wifi,
  WifiOff,
} from "lucide-react";
import {
  useGetAllSales,
  useGetDailyStats,
  useGetMonthlyStats,
  useGetPaymentBreakdown,
  useGetYearlyStats,
} from "../hooks/useQueries";

function fmt(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
}: {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <Card className="border border-border shadow-card">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1">
              {title}
            </p>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            {subtitle && (
              <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
            )}
          </div>
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: `${color}20` }}
          >
            <Icon className="w-5 h-5" style={{ color }} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { data: daily, isLoading: dailyLoading } = useGetDailyStats();
  const { data: monthly, isLoading: monthlyLoading } = useGetMonthlyStats();
  const { data: yearly, isLoading: yearlyLoading } = useGetYearlyStats();
  const { data: payments, isLoading: paymentsLoading } =
    useGetPaymentBreakdown();
  const { data: sales } = useGetAllSales();

  const now = new Date();
  const monthName = now.toLocaleString("en-IN", { month: "long" });
  const year = now.getFullYear();

  const onlineCount = sales?.filter((s) => s.onlinePayment).length ?? 0;
  const offlineCount = sales?.filter((s) => !s.onlinePayment).length ?? 0;
  const totalSalesCount = onlineCount + offlineCount || 1;

  return (
    <div className="space-y-6" data-ocid="dashboard.section">
      <div>
        <h2 className="text-xl font-bold text-foreground">Overview</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          {now.toLocaleDateString("en-IN", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* Daily */}
      <section>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Today
        </h3>
        {dailyLoading ? (
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        ) : (
          <div
            className="grid grid-cols-2 gap-4"
            data-ocid="dashboard.daily.card"
          >
            <StatCard
              title="Today's Earnings"
              value={fmt(daily?.totalEarnings ?? 0)}
              subtitle="Total revenue today"
              icon={IndianRupee}
              color="oklch(0.52 0.195 258)"
            />
            <StatCard
              title="Today's Sales"
              value={String(daily?.totalSales ?? 0)}
              subtitle="Orders completed today"
              icon={ShoppingCart}
              color="oklch(0.580 0.160 162)"
            />
          </div>
        )}
      </section>

      {/* Monthly */}
      <section>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          {monthName}
        </h3>
        {monthlyLoading ? (
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        ) : (
          <div
            className="grid grid-cols-2 gap-4"
            data-ocid="dashboard.monthly.card"
          >
            <StatCard
              title="Monthly Earnings"
              value={fmt(monthly?.totalEarnings ?? 0)}
              subtitle={`Revenue for ${monthName}`}
              icon={CalendarDays}
              color="oklch(0.655 0.165 60)"
            />
            <StatCard
              title="Monthly Sales"
              value={String(monthly?.totalSales ?? 0)}
              subtitle={`Orders in ${monthName}`}
              icon={TrendingUp}
              color="oklch(0.580 0.160 162)"
            />
          </div>
        )}
      </section>

      {/* Yearly */}
      <section>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          {year}
        </h3>
        {yearlyLoading ? (
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        ) : (
          <div
            className="grid grid-cols-2 gap-4"
            data-ocid="dashboard.yearly.card"
          >
            <StatCard
              title="Yearly Earnings"
              value={fmt(yearly?.totalEarnings ?? 0)}
              subtitle={`Total revenue in ${year}`}
              icon={Calendar}
              color="oklch(0.62 0.15 290)"
            />
            <StatCard
              title="Yearly Sales"
              value={String(yearly?.totalSales ?? 0)}
              subtitle={`Total orders in ${year}`}
              icon={TrendingUp}
              color="oklch(0.52 0.195 258)"
            />
          </div>
        )}
      </section>

      {/* Payment Breakdown */}
      <section>
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
          Payment Breakdown
        </h3>
        {paymentsLoading ? (
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            <Card
              className="border border-border shadow-card"
              data-ocid="dashboard.online.card"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">
                      Online Payments
                    </p>
                    <p className="text-2xl font-bold text-foreground">
                      {fmt(payments?.totalOnlineAmount ?? 0)}
                    </p>
                  </div>
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: "oklch(0.52 0.195 258 / 0.12)" }}
                  >
                    <Wifi
                      className="w-5 h-5"
                      style={{ color: "oklch(0.52 0.195 258)" }}
                    />
                  </div>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${totalSalesCount > 0 ? (onlineCount / totalSalesCount) * 100 : 0}%`,
                      background: "oklch(0.52 0.195 258)",
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">
                  {onlineCount} transactions
                </p>
              </CardContent>
            </Card>

            <Card
              className="border border-border shadow-card"
              data-ocid="dashboard.offline.card"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">
                      Offline Payments
                    </p>
                    <p className="text-2xl font-bold text-foreground">
                      {fmt(payments?.totalOfflineAmount ?? 0)}
                    </p>
                  </div>
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: "oklch(0.655 0.165 60 / 0.12)" }}
                  >
                    <WifiOff
                      className="w-5 h-5"
                      style={{ color: "oklch(0.655 0.165 60)" }}
                    />
                  </div>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${totalSalesCount > 0 ? (offlineCount / totalSalesCount) * 100 : 0}%`,
                      background: "oklch(0.655 0.165 60)",
                    }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">
                  {offlineCount} transactions
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </section>
    </div>
  );
}
