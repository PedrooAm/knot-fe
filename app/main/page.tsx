"use client";

import React, { useState } from "react";
import Bell from "@icons/Bell";
import User from "@icons/User";
import BlueLogo from "@icons/BlueLogo";
import Button from "@components/buttons";
import { ButtonVariants } from "@type/components/button";
import Input from "@components/input";
import { useUserContext } from "@context/UserContext";

export default function Home() {
  const [activeTab, setActiveTab] = useState("home");
  const{ users } = useUserContext();

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
     
      <nav className="bg-[#85A9FF] px-6 py-4 flex justify-between items-center text-white shadow-md">
        <div className="flex items-center gap-2 bg-white px-4 py-1 rounded text-blue-700 font-bold italic">
          <BlueLogo />
        </div>
        <div className="flex items-center gap-6">
          <Bell />
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="w-8 h-8 bg-slate-400 rounded-full flex items-center justify-center">
              <User />
            </div>
            <span className="font-medium">{users[0]?.name}</span>
          </div>
        </div>
      </nav>


      <div className="flex">

        <aside className="w-72 bg-white min-h-screen p-8 border-r border-slate-200">
          <h2 className="text-3xl font-bold text-secondary mb-6">Filters</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1"></label>
              <Input
                type="text"
                label="Name"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Status</label>
              <select className="w-full border p-2 rounded-md bg-slate-50 text-sm outline-none appearance-none">
                <option>Status</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1"></label>
              <Input
                type="text"
                label="Date"
                placeholder="Month / Year"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Location</label>
              <select className="w-full border p-2 rounded-md bg-slate-50 text-sm outline-none appearance-none">
                <option>Location</option>
              </select>
            </div>

            <Button variant={ButtonVariants.Primary} className="w-full mt-4">
              Apply Filters
            </Button>
          </div>
        </aside>

        {/* Main content goes here */}
      </div>
    </div>
  );
}