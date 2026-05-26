"use client";

import React from "react";
import BlueLogo from "@icons/BlueLogo";
import Bell from "@icons/Bell";
import UserIcon from "@icons/User";
import { useUserContext } from "@context/UserContext";

const Navbar: React.FC = () => {
  const { currentUser } = useUserContext();

  const userName = currentUser?.name || "Guest";

  return (
    <nav className="flex h-[98px] w-full items-center justify-between bg-primary/80 px-6 py-4 text-white shadow-md">
      <div className="flex items-center gap-2 rounded px-4 py-1">
        <BlueLogo />
      </div>

      <div className="flex items-center gap-6">
        <button
          type="button"
          className="cursor-pointer transition-all hover:text-secondary"
          aria-label="Notifications"
        >
          <Bell />
        </button>

        <div className="group flex cursor-pointer items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-tertiary text-white transition-all duration-200">
            <UserIcon />
          </div>

          <span className="font-medium transition-all group-hover:underline">
            {userName}
          </span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;