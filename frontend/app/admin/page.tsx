"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import api from "@/lib/api";
import { authService, User } from "@/lib/auth";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { DollarSign, Users, Calendar, TrendingUp } from "lucide-react";
import toast from "react-hot-toast";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface DashboardData {
  occupancyRate: number;
  totalBookings: {
    rooms: number;
    activities: number;
    total: number;
  };
  revenue: {
    rooms: number;
    activities: number;
    total: number;
  };
  popularActivities: Array<{
    name: string;
    bookings: number;
  }>;
}

export default function AdminDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const currentUser = await authService.getCurrentUser();
      if (!currentUser || currentUser.role !== "ADMIN") {
        router.push("/");
        return;
      }
      setUser(currentUser);
      loadDashboard();
    };
    checkAuth();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await api.get("/admin/dashboard");
      setData(response.data);
    } catch (error) {
      console.error("Error loading dashboard:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  const revenueChartData = {
    labels: ["Rooms", "Activities"],
    datasets: [
      {
        label: "Revenue",
        data: [data.revenue.rooms, data.revenue.activities],
        backgroundColor: ["#0ea5e9", "#10b981"],
      },
    ],
  };

  const bookingsChartData = {
    labels: ["Rooms", "Activities"],
    datasets: [
      {
        label: "Bookings",
        data: [data.totalBookings.rooms, data.totalBookings.activities],
        backgroundColor: ["#0ea5e9", "#10b981"],
      },
    ],
  };

  const popularActivitiesData = {
    labels: data.popularActivities.map((a) => a.name),
    datasets: [
      {
        label: "Bookings",
        data: data.popularActivities.map((a) => a.bookings),
        backgroundColor: [
          "#0ea5e9",
          "#10b981",
          "#f59e0b",
          "#ef4444",
          "#8b5cf6",
        ],
      },
    ],
  };

  const baseChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: "#94a3b8",
          font: { size: 12 },
        },
      },
      title: {
        display: false,
      },
    },
    scales: {
      x: {
        ticks: {
          color: "#94a3b8",
        },
        grid: {
          color: "rgba(148,163,184,0.1)",
        },
      },
      y: {
        ticks: {
          color: "#94a3b8",
        },
        grid: {
          color: "rgba(148,163,184,0.1)",
        },
      },
    },
  } as const;

  const chartCardClass =
    "bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 flex flex-col gap-4";

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold mb-8 text-gray-900 dark:text-white">
          Admin Dashboard
        </h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  Total Revenue
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  ${data.revenue.total.toFixed(2)}
                </p>
              </div>
              <DollarSign className="w-12 h-12 text-primary-600" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  Total Bookings
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {data.totalBookings.total}
                </p>
              </div>
              <Calendar className="w-12 h-12 text-green-600" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  Occupancy Rate
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {data.occupancyRate.toFixed(1)}%
                </p>
              </div>
              <TrendingUp className="w-12 h-12 text-yellow-600" />
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  Active Users
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {data.totalBookings.total}
                </p>
              </div>
              <Users className="w-12 h-12 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className={`${chartCardClass} min-h-[320px]`}>
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                Revenue by Type
              </h3>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Last 6 months
              </span>
            </div>
            <div className="flex-1 relative">
              <Bar data={revenueChartData} options={baseChartOptions} />
            </div>
          </div>

          <div className={`${chartCardClass} min-h-[320px]`}>
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                Bookings by Type
              </h3>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Rooms vs Activities
              </span>
            </div>
            <div className="flex-1 relative">
              <Doughnut data={bookingsChartData} options={baseChartOptions} />
            </div>
          </div>
        </div>

        <div className={`${chartCardClass} min-h-[360px]`}>
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
              Popular Activities
            </h3>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Top performers
            </span>
          </div>
          {data.popularActivities.length > 0 ? (
            <div className="flex-1 relative">
              <Bar data={popularActivitiesData} options={baseChartOptions} />
            </div>
          ) : (
            <p className="text-gray-600 dark:text-gray-400">
              No activity data available
            </p>
          )}
        </div>

        {/* Quick Links */}
        <div className="mt-8 grid md:grid-cols-3 gap-4">
          <a
            href="/admin/rooms"
            className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg hover:shadow-xl transition text-center"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Manage Rooms
            </h3>
          </a>
          <a
            href="/admin/activities"
            className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg hover:shadow-xl transition text-center"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Manage Activities
            </h3>
          </a>
          <a
            href="/admin/bookings"
            className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg hover:shadow-xl transition text-center"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              View All Bookings
            </h3>
          </a>
        </div>
      </div>
    </div>
  );
}
