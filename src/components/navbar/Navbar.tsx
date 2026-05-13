"use client";

import React from "react";
import BlueLogo from "@icons/BlueLogo";
import Bell from "@icons/Bell";
import UserIcon from "@icons/User";

const Navbar: React.FC<NavbarProps> = ({ userName }) => {
  return (
    <nav className="bg-primary/80 w-[1440px] h-[98px] px-6 py-4 flex justify-between items-center text-white shadow-md w-full">
     
      <div className="flex items-center gap-2 px-4 py-1 rounded">
        <BlueLogo />
      </div>

      <div className="flex items-center gap-6 ">
        <div className="cursor-pointer hover:text-secondary transition-all">
        <Bell />
        </div>

        <div className="flex items-center gap-2 cursor-pointer group">
          <div className="w-8 h-8 bg-slate-400 rounded-full flex items-center justify-center border border-white/20 overflow-hidden">
            <UserIcon />
          </div>
          <span className="font-medium group-hover:underline transition-all">
            {userName}
          </span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;