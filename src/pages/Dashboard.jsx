import { useState, useMemo } from "react";
import { format, parseISO, subDays } from "date-fns";
import { Link } from "react-router-dom";
import Chart from "react-apexcharts";
import {
  ArrowUpRight, ArrowDownRight, PiggyBank,
  RefreshCcw, AlertCircle, ArrowLeftRight, ChevronRight,
  Sun, Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDashboard } from "@/hooks/useDashboard";
import { useAccounts } from "@/hooks/useAccounts";
import { useIsDarkMode } from "@/hooks/useIsDarkMode";
import { useTranslation } from "@/hooks/useLanguage";
import { getAccountType } from "@/config/accountTypes";
import { formatCurrency, formatCompact } from "@/config/currencies";

function SkeletonBlock({ className = "" }) {
  return <div className={`animate-pulse rounded-2xl bg-fuchsia-200/60 dark:bg-fuchsia-900/35 ${className}`} />;
}

function DashboardSkeleton() {
  return (
    <div className="dashboard-summer space-y-6">
      {/* Fuchsia Hero Header Skeleton */}
      <div className="summer-hero p-6 sm:p-7 space-y-3">
        <SkeletonBlock className="h-5 w-36 rounded-full" />
        <SkeletonBlock className="h-8 w-56" />
        <SkeletonBlock className="h-4 w-72" />
      </div>

      {/* Row 1: 3 KPI cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="summer-card min-h-48 p-6 flex flex-col justify-between">
            <div className="space-y-2">
              <SkeletonBlock className="h-4 w-24" />
              <SkeletonBlock className="h-8 w-32" />
            </div>
            <div className="h-10 flex items-center justify-between gap-4 border-t border-fuchsia-300/40 dark:border-fuchsia-500/20 pt-2">
              <SkeletonBlock className="h-5 w-full" />
              <SkeletonBlock className="h-5 w-full" />
            </div>
          </div>
        ))}
      </div>

      {/* Row 2: Charts Bento */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="summer-card lg:col-span-8 p-6 space-y-4">
          <div className="flex justify-between items-center">
            <div className="space-y-2 flex-1">
              <SkeletonBlock className="h-5 w-40" />
              <SkeletonBlock className="h-3 w-64" />
            </div>
            <div className="flex gap-4">
              <SkeletonBlock className="h-4 w-12" />
              <SkeletonBlock className="h-4 w-12" />
            </div>
          </div>
          <SkeletonBlock className="h-64 w-full" />
        </div>

        <div className="summer-card lg:col-span-4 p-6 space-y-4">
          <SkeletonBlock className="h-5 w-28" />
          <SkeletonBlock className="h-48 w-full" />
        </div>
      </div>

      {/* Row 3: Recent Activity */}
      <div className="summer-card p-6 space-y-4">
        <div className="flex justify-between items-center">
          <SkeletonBlock className="h-5 w-36" />
          <SkeletonBlock className="h-4 w-20" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonBlock key={i} className="h-14 w-full" />
          ))}
        </div>
      </div>

      {/* Row 4: Top Categories & Asset Allocation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="summer-card p-6 space-y-4 h-64">
          <SkeletonBlock className="h-5 w-32" />
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <SkeletonBlock key={i} className="h-8 w-full" />
            ))}
          </div>
        </div>

        <div className="summer-card p-6 space-y-4 h-64">
          <SkeletonBlock className="h-5 w-36" />
          <div className="flex items-center gap-6 pt-2">
            <SkeletonBlock className="h-28 w-28 rounded-full shrink-0" />
            <div className="flex-1 space-y-2">
              <SkeletonBlock className="h-3 w-full" />
              <SkeletonBlock className="h-3 w-2/3" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const getTransactionColor = (type) => {
  if (type === "income") return "text-teal-700 dark:text-teal-300";
  if (type === "expense") return "text-fuchsia-700 dark:text-fuchsia-300";
  return "text-pink-800 dark:text-pink-200";
};

const getTransactionPrefix = (type) => {
  if (type === "income") return "+";
  if (type === "expense") return "-";
  return "";
};

const SUMMER_CATEGORY_COLORS = [
  "#c026d3", // fuchsia-600
  "#ec4899", // pink-500
  "#e879f9", // fuchsia-400
  "#a21caf", // fuchsia-700
  "#14b8a6", // tropical teal
];

export default function Dashboard() {
  const { t } = useTranslation();
  const isDark = useIsDarkMode();
  const { data, isLoading, isError, refetch } = useDashboard();
  const { data: accounts = [] } = useAccounts();
  const [activeAllocationSlice, setActiveAllocationSlice] = useState(null);

  const summary = data?.summary ?? {};
  const chartRaw = useMemo(() => data?.chart ?? [], [data]);
  const topCategories = useMemo(() => data?.top_categories ?? [], [data]);
  const recentTx = useMemo(() => data?.recent_transactions ?? [], [data]);

  const totalBalance = summary.total_balance ?? 0;
  const monthIncome = summary.month_income ?? 0;
  const monthExpense = summary.month_expense ?? 0;
  const monthSavings = summary.month_savings ?? 0;
  const primaryCurrency = summary.balances?.[0]?.currency_code ?? "EUR";

  const chartData = useMemo(
    () => chartRaw.map((item) => ({ ...item, label: format(parseISO(item.date), "MMM d") })),
    [chartRaw]
  );

  const weeklyData = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = subDays(new Date(), 6 - i);
      return { dayStr: format(d, "yyyy-MM-dd"), label: format(d, "EEE") };
    });
    return days.map(({ dayStr, label }) => {
      const found = chartRaw.find((r) => r.date === dayStr);
      return { label, expense: found?.expense ?? 0, income: found?.income ?? 0 };
    });
  }, [chartRaw]);

  const allocationData = useMemo(() => {
    const activeAccounts = accounts.filter((a) => !a.is_archived && a.balance > 0);
    const grouped = {};
    for (const acc of activeAccounts) {
      const type = acc.type || "other";
      if (!grouped[type]) grouped[type] = { total: 0, currency: acc.currency_code };
      grouped[type].total += parseFloat(acc.balance);
    }
    const grandTotal = Object.values(grouped).reduce((s, v) => s + v.total, 0) || 1;
    return Object.entries(grouped).map(([type, val]) => {
      const accType = getAccountType(type);
      return {
        name: accType.label,
        value: val.total,
        percent: Math.round((val.total / grandTotal) * 100),
        color: accType.color,
        currency: val.currency,
        type,
      };
    });
  }, [accounts]);

  const topCatTotal = useMemo(
    () => topCategories.reduce((s, c) => s + c.total, 0) || 1,
    [topCategories]
  );

  // Sunny Summer Fuchsia ApexCharts Configs
  const areaSeries = useMemo(() => [
    { name: t("dashboard.inflow"), data: chartData.map((d) => d.income) },
    { name: t("dashboard.outflow"), data: chartData.map((d) => d.expense) },
  ], [chartData, t]);

  const areaOptions = useMemo(() => ({
    chart: {
      type: "area",
      toolbar: { show: false },
      background: "transparent",
      fontFamily: "Inter, sans-serif",
      zoom: { enabled: false },
    },
    colors: isDark ? ["#f472b6", "#e879f9"] : ["#db2777", "#a21caf"],
    dataLabels: { enabled: false },
    stroke: { curve: "smooth", width: 3 },
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: isDark ? 0.45 : 0.36,
        opacityTo: 0.04,
        stops: [0, 92, 100],
      },
    },
    grid: {
      borderColor: isDark ? "rgba(232, 121, 249, 0.18)" : "rgba(192, 38, 211, 0.12)",
      strokeDashArray: 4,
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
    xaxis: {
      categories: chartData.map((d) => d.label),
      tickAmount: chartData.length > 20 ? 6 : Math.min(chartData.length, 6),
      labels: {
        style: {
          colors: isDark ? "#f5d0fe" : "#86198f",
          fontSize: "11px",
        },
        rotate: 0,
        rotateAlways: false,
        hideOverlappingLabels: true,
        showDuplicates: false,
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
      tooltip: { enabled: false },
    },
    yaxis: {
      labels: {
        style: {
          colors: isDark ? "#f5d0fe" : "#86198f",
          fontSize: "11px",
        },
        formatter: (val) => formatCompact(val, primaryCurrency),
      },
    },
    tooltip: {
      theme: isDark ? "dark" : "light",
      x: { show: true },
      y: {
        formatter: (val) => formatCurrency(val, primaryCurrency),
      },
    },
    legend: { show: false },
    responsive: [{
      breakpoint: 640,
      options: {
        chart: { height: 220 },
        xaxis: {
          tickAmount: 3,
          labels: {
            style: { fontSize: "10px" },
            rotate: 0,
          },
        },
        yaxis: { labels: { style: { fontSize: "10px" } } },
      },
    }],
  }), [isDark, chartData, primaryCurrency]);

  const donutSeries = useMemo(() => allocationData.map((d) => d.value), [allocationData]);
  const donutOptions = useMemo(() => ({
    chart: {
      type: "donut",
      background: "transparent",
      fontFamily: "Inter, sans-serif",
    },
    labels: allocationData.map((d) => d.name),
    colors: allocationData.map((d) => d.color),
    dataLabels: { enabled: false },
    legend: { show: false },
    stroke: {
      show: true,
      colors: [isDark ? "#1c0620" : "#fdf4ff"],
      width: 3,
    },
    plotOptions: {
      pie: {
        donut: {
          size: "70%",
          labels: {
            show: true,
            total: {
              show: true,
              label: t("common.total"),
              fontSize: "11px",
              fontWeight: 600,
              color: isDark ? "#f0abfc" : "#86198f",
              formatter: () => formatCompact(totalBalance, primaryCurrency),
            },
            value: {
              fontSize: "15px",
              fontWeight: 700,
              color: isDark ? "#fdf4ff" : "#4a044e",
              formatter: (val) => formatCompact(val, primaryCurrency),
            },
          },
        },
      },
    },
    tooltip: {
      theme: isDark ? "dark" : "light",
      y: {
        formatter: (val) => formatCurrency(val, primaryCurrency),
      },
    },
  }), [isDark, allocationData, totalBalance, primaryCurrency, t]);

  const weeklySeries = useMemo(() => [
    { name: t("dashboard.outflow"), data: weeklyData.map((d) => d.expense) },
    { name: t("dashboard.inflow"), data: weeklyData.map((d) => d.income) },
  ], [weeklyData, t]);

  const weeklyOptions = useMemo(() => ({
    chart: {
      type: "bar",
      toolbar: { show: false },
      background: "transparent",
      fontFamily: "Inter, sans-serif",
    },
    colors: isDark ? ["#e879f9", "#f472b6"] : ["#a21caf", "#db2777"],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "58%",
        borderRadius: 6,
        borderRadiusApplication: "end",
      },
    },
    dataLabels: { enabled: false },
    grid: {
      borderColor: isDark ? "rgba(232, 121, 249, 0.18)" : "rgba(192, 38, 211, 0.12)",
      strokeDashArray: 4,
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
    xaxis: {
      categories: weeklyData.map((d) => d.label),
      labels: {
        style: {
          colors: isDark ? "#f5d0fe" : "#86198f",
          fontSize: "10px",
        },
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: {
        style: {
          colors: isDark ? "#f5d0fe" : "#86198f",
          fontSize: "10px",
        },
        formatter: (val) => formatCompact(val, primaryCurrency),
      },
    },
    tooltip: {
      theme: isDark ? "dark" : "light",
      y: {
        formatter: (val) => formatCurrency(val, primaryCurrency),
      },
    },
    legend: { show: false },
  }), [isDark, weeklyData, primaryCurrency]);

  if (isLoading) return <DashboardSkeleton />;

  if (isError) {
    return (
      <div className="dashboard-summer">
        <div className="summer-card flex flex-col items-center justify-center py-28 space-y-4 text-center px-6">
          <div className="h-14 w-14 rounded-2xl bg-fuchsia-500/15 border border-fuchsia-500/30 flex items-center justify-center">
            <AlertCircle className="h-7 w-7 text-fuchsia-700 dark:text-fuchsia-300" />
          </div>
          <p className="text-lg font-bold text-[#4a044e] dark:text-[#fdf4ff]">{t("common.error")}</p>
          <p className="text-sm text-[#86198f] dark:text-[#f5d0fe]">{t("dashboard.subtitle")}</p>
          <Button
            variant="outline"
            onClick={() => refetch()}
            className="rounded-full gap-2 border-fuchsia-400/60 hover:bg-fuchsia-500/15"
          >
            <RefreshCcw className="h-4 w-4" />
            {t("common.retry")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-summer space-y-6">
      {/* Fuchsia Summer Hero Banner */}
      <header className="summer-hero p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-fuchsia-600/15 dark:bg-fuchsia-400/20 border border-fuchsia-500/35 px-3 py-1 text-xs font-bold text-[#86198f] dark:text-[#fae8ff]">
            <Sun className="h-3.5 w-3.5 text-fuchsia-700 dark:text-pink-300 summer-sun-spin" />
            <span>Fuchsia Summer Edition</span>
            <Sparkles className="h-3 w-3 text-pink-600 dark:text-fuchsia-300" />
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-[#4a044e] dark:text-[#fdf4ff]">
            {t("dashboard.title")}
          </h1>
          <p className="text-xs sm:text-sm text-[#86198f] dark:text-[#f5d0fe]">
            {t("dashboard.subtitle")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 relative z-10">
          <Link
            to="/accounts"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/80 dark:bg-fuchsia-950/70 hover:bg-white dark:hover:bg-fuchsia-900/80 border border-fuchsia-300/80 dark:border-fuchsia-500/40 px-4 py-2 text-xs font-bold text-[#701a75] dark:text-[#fae8ff] shadow-sm transition-all"
          >
            <span>{t("nav.accounts")}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/transactions"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#a21caf] hover:bg-[#86198f] text-white px-4 py-2 text-xs font-bold shadow-sm transition-all"
          >
            <span>{t("nav.transactions")}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* Bento Grid — Row 1: Featured Fuchsia KPI + Monthly Flow + Accounts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Net Worth — Featured Fuchsia Card */}
        <section className="summer-featured-card p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-widest text-fuchsia-100">
                {t("dashboard.netWorth")}
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight font-mono text-white">
                {formatCurrency(totalBalance, primaryCurrency)}
              </div>
            </div>
            <div className="h-10 w-10 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Sun className="h-5 w-5 text-pink-200" />
            </div>
          </div>
          <div className="border-t border-white/20 pt-3 flex items-center justify-between text-xs text-fuchsia-100">
            <span>{t("settings.defaultCurrency")}</span>
            <span className="font-bold text-white font-mono bg-black/25 border border-white/25 px-2.5 py-0.5 rounded-full">
              {primaryCurrency}
            </span>
          </div>
        </section>

        {/* Monthly Flow KPI — Fuchsia/Pink Pill Tiles */}
        <section className="summer-card p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#86198f] dark:text-fuchsia-300">
                {t("dashboard.thisMonthFlow")}
              </span>
              <div className="text-xs text-[#86198f]/85 dark:text-fuchsia-200/80 mt-0.5">
                {t("dashboard.cashFlowTrend")}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2">
            <div className="rounded-2xl bg-pink-500/15 border border-pink-500/30 p-2.5 flex flex-col items-center text-center space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-pink-900 dark:text-pink-200">
                {t("dashboard.inflow")}
              </span>
              <div className="text-pink-800 dark:text-pink-300 font-bold text-xs sm:text-sm flex items-center gap-0.5 font-mono">
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                {formatCompact(monthIncome, primaryCurrency)}
              </div>
            </div>

            <div className="rounded-2xl bg-fuchsia-500/15 border border-fuchsia-500/30 p-2.5 flex flex-col items-center text-center space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-fuchsia-900 dark:text-fuchsia-200">
                {t("dashboard.outflow")}
              </span>
              <div className="text-fuchsia-800 dark:text-fuchsia-300 font-bold text-xs sm:text-sm flex items-center gap-0.5 font-mono">
                <ArrowDownRight className="h-3.5 w-3.5 shrink-0" />
                {formatCompact(monthExpense, primaryCurrency)}
              </div>
            </div>

            <div className="rounded-2xl bg-teal-500/15 border border-teal-500/30 p-2.5 flex flex-col items-center text-center space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-900 dark:text-teal-200">
                {t("dashboard.netSavings")}
              </span>
              <div className="text-teal-800 dark:text-teal-300 font-bold text-xs sm:text-sm flex items-center gap-0.5 font-mono">
                <PiggyBank className="h-3.5 w-3.5 shrink-0" />
                {formatCompact(monthSavings, primaryCurrency)}
              </div>
            </div>
          </div>
        </section>

        {/* Accounts list */}
        <section className="summer-card p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#86198f] dark:text-fuchsia-300">
              {t("nav.accounts")}
            </span>
            <Link
              to="/accounts"
              className="text-xs text-[#86198f] dark:text-fuchsia-200 hover:underline font-semibold flex items-center gap-0.5"
            >
              <span>{t("dashboard.viewAll")}</span>
              <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="flex flex-col gap-2">
            {accounts.filter((a) => !a.is_archived).slice(0, 4).map((acc) => {
              const Icon = getAccountType(acc.type).icon;
              return (
                <div
                  key={acc.id}
                  className="flex items-center justify-between gap-2 rounded-xl px-2 py-1 hover:bg-fuchsia-500/10 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="h-7 w-7 rounded-xl bg-fuchsia-500/15 border border-fuchsia-500/25 flex items-center justify-center shrink-0">
                      <Icon className="h-3.5 w-3.5 text-fuchsia-700 dark:text-fuchsia-300" />
                    </div>
                    <span className="text-xs font-semibold truncate text-[#4a044e] dark:text-[#fdf4ff]">
                      {acc.name}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-bold shrink-0 text-[#701a75] dark:text-fuchsia-200">
                    {formatCompact(acc.balance, acc.currency_code)}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Row 2: Asymmetric Charts Bento (Cash Flow Trend + Weekly Pulse) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Area Chart */}
        <section className="summer-card lg:col-span-8 p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#4a044e] dark:text-[#fdf4ff]">
                {t("dashboard.cashFlowTrend")}
              </h2>
              <p className="text-xs text-[#86198f] dark:text-[#f5d0fe]">
                {t("dashboard.thisMonthFlow")}
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-[#701a75] dark:text-pink-200">
                <span className="h-2.5 w-2.5 rounded-full bg-pink-500" />
                {t("dashboard.inflow")}
              </span>
              <span className="flex items-center gap-1.5 text-[#701a75] dark:text-fuchsia-200">
                <span className="h-2.5 w-2.5 rounded-full bg-fuchsia-700 dark:bg-fuchsia-400" />
                {t("dashboard.outflow")}
              </span>
            </div>
          </div>

          <div className="h-64 sm:h-72 w-full">
            {chartData.length === 0 ? (
              <div className="flex items-center justify-center h-full text-[#86198f] dark:text-[#f5d0fe] text-sm">
                {t("common.noData")}
              </div>
            ) : (
              <Chart options={areaOptions} series={areaSeries} type="area" height="100%" />
            )}
          </div>

          <div className="border-t border-fuchsia-300/50 dark:border-fuchsia-500/25 pt-3 grid grid-cols-2 gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#86198f] dark:text-fuchsia-300 block">
                {t("dashboard.inflow")}
              </span>
              <span className="text-pink-800 dark:text-pink-300 font-bold text-base sm:text-lg font-mono flex items-center gap-0.5">
                <ArrowUpRight className="h-4 w-4 shrink-0" />
                {formatCurrency(monthIncome, primaryCurrency)}
              </span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#86198f] dark:text-fuchsia-300 block">
                {t("dashboard.outflow")}
              </span>
              <span className="text-fuchsia-800 dark:text-fuchsia-300 font-bold text-base sm:text-lg font-mono flex items-center gap-0.5">
                <ArrowDownRight className="h-4 w-4 shrink-0" />
                {formatCurrency(monthExpense, primaryCurrency)}
              </span>
            </div>
          </div>
        </section>

        {/* Weekly Pulse */}
        <section className="summer-card lg:col-span-4 p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div>
            <h2 className="text-lg font-bold text-[#4a044e] dark:text-[#fdf4ff]">
              {t("dashboard.weeklyPulse")}
            </h2>
            <p className="text-xs text-[#86198f] dark:text-[#f5d0fe]">
              {t("dashboard.weeklyPulseSubtitle")}
            </p>
          </div>

          <div className="h-56 w-full">
            <Chart options={weeklyOptions} series={weeklySeries} type="bar" height="100%" />
          </div>

          <div className="border-t border-fuchsia-300/50 dark:border-fuchsia-500/25 pt-3 flex items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-fuchsia-700 dark:bg-fuchsia-400" />
                <span className="text-[#86198f] dark:text-[#f5d0fe]">{t("dashboard.outflow")}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-pink-500" />
                <span className="text-[#86198f] dark:text-[#f5d0fe]">{t("dashboard.inflow")}</span>
              </span>
            </div>
            <span className="text-[#86198f] dark:text-[#f5d0fe] font-mono">
              {format(subDays(new Date(), 6), "MMM d")} – {format(new Date(), "MMM d")}
            </span>
          </div>
        </section>
      </div>

      {/* Row 3: Recent Activity */}
      <section className="summer-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#4a044e] dark:text-[#fdf4ff]">
              {t("dashboard.recentActivity")}
            </h2>
            <p className="text-xs text-[#86198f] dark:text-[#f5d0fe]">
              {t("dashboard.subtitle")}
            </p>
          </div>
          <Link
            to="/transactions"
            className="text-xs font-semibold text-[#701a75] dark:text-[#fae8ff] flex items-center gap-1 bg-fuchsia-500/15 hover:bg-fuchsia-500/25 px-3.5 py-1.5 rounded-full border border-fuchsia-400/40 transition-all"
          >
            <span>{t("dashboard.viewAll")}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentTx.length === 0 ? (
          <p className="text-xs text-[#86198f] dark:text-[#f5d0fe] py-6 text-center">
            {t("dashboard.noRecentTransactions")}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentTx.slice(0, 9).map((tx) => (
              <div
                key={tx.id}
                className="p-3 sm:p-3.5 rounded-2xl bg-white/75 dark:bg-fuchsia-950/40 border border-fuchsia-300/60 dark:border-fuchsia-500/25 hover:border-fuchsia-500/70 hover:-translate-y-0.5 transition-all flex items-center justify-between gap-3 min-w-0"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
                      tx.type === "income"
                        ? "bg-teal-500/15 text-teal-700 dark:text-teal-300"
                        : tx.type === "expense"
                        ? "bg-fuchsia-500/20 text-fuchsia-700 dark:text-fuchsia-300"
                        : "bg-pink-500/20 text-pink-800 dark:text-pink-300"
                    }`}
                  >
                    {tx.type === "income" ? (
                      <ArrowUpRight className="h-4 w-4" />
                    ) : tx.type === "expense" ? (
                      <ArrowDownRight className="h-4 w-4" />
                    ) : (
                      <ArrowLeftRight className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold truncate text-[#4a044e] dark:text-[#fdf4ff]">
                      {tx.comment || tx.category || (tx.type === "transfer" ? t("transactions.types.transfer") : "—")}
                    </p>
                    <p className="text-[10px] sm:text-xs text-[#86198f] dark:text-[#f5d0fe] truncate">
                      {tx.date ? format(parseISO(tx.date), "MMM d") : ""} · {tx.account || t("common.account")}
                    </p>
                  </div>
                </div>
                <span className={`text-xs sm:text-sm font-mono font-bold shrink-0 ${getTransactionColor(tx.type)}`}>
                  {getTransactionPrefix(tx.type)}{formatCompact(tx.amount, tx.currency_code)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Row 4: Top Categories + Asset Allocation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Top Categories */}
        <section className="summer-card p-6 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-[#4a044e] dark:text-[#fdf4ff]">
              {t("dashboard.topCategories")}
            </h2>
            <p className="text-xs text-[#86198f] dark:text-[#f5d0fe]">
              {t("dashboard.topCategoriesSubtitle")}
            </p>
          </div>

          {topCategories.length === 0 ? (
            <p className="text-sm text-[#86198f] dark:text-[#f5d0fe] py-8 text-center">
              {t("dashboard.noExpenseData")}
            </p>
          ) : (
            <div className="space-y-4">
              {topCategories.map((cat, i) => {
                const pct = Math.round((cat.total / topCatTotal) * 100);
                const color = SUMMER_CATEGORY_COLORS[i % SUMMER_CATEGORY_COLORS.length];
                return (
                  <div key={cat.category ?? i} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold truncate max-w-44 text-[#4a044e] dark:text-[#fdf4ff]">
                        {cat.category ?? t("common.all")}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-[#86198f] dark:text-[#f5d0fe] font-mono">{pct}%</span>
                        <span className="font-mono font-bold text-[#4a044e] dark:text-[#fdf4ff]">
                          {formatCompact(cat.total, primaryCurrency)}
                        </span>
                      </div>
                    </div>
                    <div className="h-2.5 w-full bg-fuchsia-200/70 dark:bg-fuchsia-950/70 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Asset Allocation */}
        <section className="summer-card p-6 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-[#4a044e] dark:text-[#fdf4ff]">
              {t("dashboard.assetAllocation")}
            </h2>
            <p className="text-xs text-[#86198f] dark:text-[#f5d0fe]">
              {t("dashboard.assetAllocationSubtitle")}
            </p>
          </div>

          {allocationData.length === 0 ? (
            <p className="text-sm text-[#86198f] dark:text-[#f5d0fe] py-8 text-center">
              {t("dashboard.noAccountsWithBalance")}
            </p>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="relative h-44 w-44 shrink-0 mx-auto">
                <Chart options={donutOptions} series={donutSeries} type="donut" height="100%" />
              </div>

              <div className="flex-1 space-y-2 min-w-0 w-full">
                {allocationData.map((entry, index) => (
                  <button
                    key={entry.name}
                    type="button"
                    onClick={() => setActiveAllocationSlice(activeAllocationSlice === index ? null : index)}
                    className={`w-full flex items-center justify-between text-xs transition-all duration-200 rounded-xl px-2.5 py-1.5 cursor-pointer hover:bg-fuchsia-500/15 ${
                      activeAllocationSlice === index ? "ring-1 ring-fuchsia-500/60 bg-fuchsia-500/15" : ""
                    } ${
                      activeAllocationSlice !== null && activeAllocationSlice !== index ? "opacity-45" : ""
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                      <span className="font-semibold truncate text-[#4a044e] dark:text-[#fdf4ff]">{entry.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 font-mono">
                      <span className="text-[#86198f] dark:text-[#f5d0fe]">{entry.percent}%</span>
                    </div>
                  </button>
                ))}
                {activeAllocationSlice !== null && allocationData[activeAllocationSlice] && (
                  <div className="mt-2 pt-2 border-t border-fuchsia-300/50 dark:border-fuchsia-500/25 text-xs space-y-0.5">
                    <p className="font-bold text-[#4a044e] dark:text-[#fdf4ff]">
                      {allocationData[activeAllocationSlice].name}
                    </p>
                    <p className="font-mono text-[#86198f] dark:text-[#f5d0fe]">
                      {formatCurrency(allocationData[activeAllocationSlice].value, allocationData[activeAllocationSlice].currency)}
                      {" · "}
                      {allocationData[activeAllocationSlice].percent}%
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
