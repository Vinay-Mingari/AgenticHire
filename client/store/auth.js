"use client";
import { create } from "zustand";

export const useAuthStore = create((set) => ({
  token: typeof window === "undefined" ? null : localStorage.getItem("agentichire_token"),
  user: typeof window === "undefined" ? null : JSON.parse(localStorage.getItem("agentichire_user") || "null"),
  setAuth(token, user) {
    localStorage.setItem("agentichire_token", token);
    localStorage.setItem("agentichire_user", JSON.stringify(user));
    set({ token, user });
  },
  logout() {
    localStorage.removeItem("agentichire_token");
    localStorage.removeItem("agentichire_user");
    set({ token: null, user: null });
  }
}));
