"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import api from "@/lib/api";
import { authService } from "@/lib/auth";
import toast from "react-hot-toast";

export default function InstructorLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post("/auth/login", { email, password });
      const { token, user } = response.data;

      if (!user) {
        toast.error("Login failed: Invalid response");
        return;
      }

      if (user.role !== "INSTRUCTOR") {
        toast.error("This login is for instructors only");
        authService.logout();
        return;
      }

      authService.setToken(token);
      toast.success("Login successful!");
      router.push("/instructor/dashboard");
    } catch (error: any) {
      console.error("Login error:", error);
      const errorMessage = error.response?.data?.message || error.response?.data?.errors?.[0]?.msg || "Login failed";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg">
      <Navbar />
      <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full space-y-8 glass p-8 rounded-2xl premium-shadow-lg"
        >
          <div>
            <h2 className="mt-6 text-center text-3xl title-font text-text-primary">
              Instructor Login
            </h2>
            <p className="mt-2 text-center text-sm body-font text-text-muted">
              Sign in to access your instructor dashboard
            </p>
          </div>
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm header-font text-text-primary mb-2">
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none relative block w-full px-4 py-3 glass border border-white/10 rounded-lg placeholder-text-muted text-text-primary focus:outline-none focus:ring-2 focus:ring-neon-cyan focus:border-transparent body-font"
                  placeholder="Email address"
                />
              </div>
              <div>
                <label htmlFor="password" className="block text-sm header-font text-text-primary mb-2">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none relative block w-full px-4 py-3 glass border border-white/10 rounded-lg placeholder-text-muted text-text-primary focus:outline-none focus:ring-2 focus:ring-neon-cyan focus:border-transparent body-font"
                  placeholder="Password"
                />
              </div>
            </div>

            <div>
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="group relative w-full flex justify-center py-3 px-4 btn-gradient rounded-lg text-text-primary body-font font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Signing in..." : "Sign in"}
              </motion.button>
            </div>

            <div className="text-center">
              <Link
                href="/login"
                className="text-sm text-neon-cyan hover:text-neon-green transition-colors body-font"
              >
                Regular user login
              </Link>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
