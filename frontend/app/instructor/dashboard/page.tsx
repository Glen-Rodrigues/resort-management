"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import api from "@/lib/api";
import { authService, User } from "@/lib/auth";
import { Calendar, Users, Clock, Activity } from "lucide-react";
import { format } from "date-fns";
import toast from "react-hot-toast";

interface Slot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  bookedCount: number;
  activity: {
    id: string;
    name: string;
  };
  bookings: Array<{
    id: string;
    user: {
      name: string;
      email: string;
    };
    participants: number;
  }>;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

export default function InstructorDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const currentUser = await authService.getCurrentUser();
      if (!currentUser || currentUser.role !== "INSTRUCTOR") {
        router.push("/instructor-login");
        return;
      }
      setUser(currentUser);
      loadSlots();
    };
    checkAuth();
  }, []);

  const loadSlots = async () => {
    try {
      const response = await api.get("/instructors/me/dashboard");
      const instructor = response.data.instructor;
      
      if (instructor && instructor.slots) {
        const slotsWithBookings = instructor.slots.map((slot: any) => ({
          ...slot,
          bookings: slot.bookings || []
        }));
        setSlots(slotsWithBookings);
      }
    } catch (error) {
      console.error("Error loading slots:", error);
      toast.error("Failed to load your slots");
    } finally {
      setLoading(false);
    }
  };

  const upcomingSlots = slots.filter(
    (slot) => new Date(slot.date) >= new Date()
  );
  const pastSlots = slots.filter((slot) => new Date(slot.date) < new Date());

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-bg">
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 border-4 border-neon-cyan border-t-transparent rounded-full"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl title-font mb-8 text-text-primary"
        >
          Instructor Dashboard
        </motion.h1>

        {/* Stats */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          <motion.div variants={itemVariants} className="glass p-6 rounded-2xl premium-shadow card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-muted text-sm body-font mb-2">Upcoming Slots</p>
                <p className="text-3xl title-font text-text-primary">{upcomingSlots.length}</p>
              </div>
              <Calendar className="w-12 h-12 text-neon-cyan" />
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="glass p-6 rounded-2xl premium-shadow card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-muted text-sm body-font mb-2">Total Bookings</p>
                <p className="text-3xl title-font text-text-primary">
                  {slots.reduce((sum, slot) => sum + (slot.bookings?.length || 0), 0)}
                </p>
              </div>
              <Users className="w-12 h-12 text-neon-green" />
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="glass p-6 rounded-2xl premium-shadow card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-muted text-sm body-font mb-2">Total Participants</p>
                <p className="text-3xl title-font text-text-primary">
                  {slots.reduce(
                    (sum, slot) =>
                      sum + (slot.bookings?.reduce((s, b) => s + b.participants, 0) || 0),
                    0
                  )}
                </p>
              </div>
              <Users className="w-12 h-12 text-neon-cyan" />
            </div>
          </motion.div>
        </motion.div>

        {/* Upcoming Slots */}
        {upcomingSlots.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mb-8"
          >
            <h2 className="text-2xl header-font mb-4 text-text-primary">Upcoming Slots</h2>
            <div className="space-y-4">
              {upcomingSlots.map((slot, index) => (
                <motion.div
                  key={slot.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="glass p-6 rounded-2xl premium-shadow card-hover"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl header-font text-text-primary mb-2">{slot.activity.name}</h3>
                      <div className="flex items-center gap-4 mt-2 text-text-muted body-font">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>{format(new Date(slot.date), "MMM d, yyyy")}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          <span>{slot.startTime} - {slot.endTime}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4" />
                          <span>{slot.bookedCount}/{slot.capacity} booked</span>
                        </div>
                      </div>
                      {slot.bookings && slot.bookings.length > 0 && (
                        <div className="mt-4">
                          <p className="text-sm header-font text-text-primary mb-2">Bookings:</p>
                          <div className="space-y-2">
                            {slot.bookings.map((booking) => (
                              <div key={booking.id} className="text-sm body-font text-text-muted">
                                {booking.user.name} ({booking.user.email}) - {booking.participants} participant{booking.participants > 1 ? "s" : ""}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {slots.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 text-text-muted body-font"
          >
            No slots assigned yet.
          </motion.div>
        )}
      </div>
    </div>
  );
}
