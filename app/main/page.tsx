"use client";

import { useState, useMemo } from "react";
import Bell from "@icons/Bell";
import UserIcon from "@icons/User";
import BlueLogo from "@icons/BlueLogo";
import Button from "@components/buttons";
import { ButtonVariants } from "@type/components/button";
import Input from "@components/input";
import { useUserContext } from "@context/UserContext";
import EventTabs from "@components/menu";
import Card from "@components/cards"; 
import Navbar from "@components/navbar";

export default function Home() {
  const { currentUser, eventsList, participantsList, loading } = useUserContext();
  const [activeTab, setActiveTab] = useState("all");

  const userName = currentUser?.name || "Guest";
  const userId: string = String(currentUser?.id || "");

  const displayEvents = useMemo(() => {
    if (!eventsList) return [];
    const now = new Date();

    return eventsList.filter((event: any) => {
      const p = (event.participants || participantsList)?.find(
        (part: any) => 
          (String(part.EventId) === String(event.id || event.Id)) && 
          (String(part.UserId) === userId)
      );

      const eventDate = new Date(event.endDate || event.EndDate);

      switch (activeTab) {
        case "upcoming":
          return !!p?.HasAccepted && eventDate >= now;
        case "pending":
          return !p?.HasAccepted && !p?.IsManager;
        case "my-events":
          return !!p?.IsManager;
        case "past":
          return eventDate < now;
        default:
          return true;
      }
    });
  }, [activeTab, eventsList, participantsList, userId]);

  if (loading) return null; 

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      
      <Navbar userName={userName} />

      <div className="flex">
        
        <aside className="w-72 bg-white min-h-screen p-8 border-r border-[#85A9FF]">
          <h2 className="text-3xl font-bold text-secondary mb-6">Filters</h2>
          <div className="space-y-4">
            <Input type="text" label="Name" />
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Status</label>
              <select className="w-full border p-2 rounded-md bg-slate-50 text-sm outline-none">
                <option>Status</option>
              </select>
            </div>
            <Input type="text" label="Date" placeholder="Month / Year" />
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Location</label>
              <select className="w-full border p-2 rounded-md bg-slate-50 text-sm outline-none">
                <option>Location</option>
              </select>
            </div>
            <div className="flex justify-center">
              <Button variant={ButtonVariants.Primary} className="w-[150px] mt-4 h-[32px] rounded-xl font-bold">
                Apply Filters
              </Button>
            </div>
          </div>
        </aside>

        <main className="flex-1 p-8">
          <div className="flex justify-between items-start mb-8">
            <EventTabs 
              events={eventsList || []} 
              participants={participantsList || []} 
              currentUserId={userId} 
              onTabChange={setActiveTab} 
            />
            <Button variant={ButtonVariants.Primary} className="w-[150px] h-[32px] rounded-xl font-bold">
              + Create event
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayEvents.map((event: any, index: number) => {
            
               const dateObj = new Date(event.startDate || event.StartDate);
               const formattedDate = dateObj.toLocaleDateString("en-US", {
                 month: "long",
                 day: "numeric",
                 year: "numeric",
               }) + ` at ${dateObj.getHours()}`;

               return (
                <Card 
                  key={String(event.id || event.Id || index)}
                  title={event.title || event.Title || "Untitled Event"}
                  image={event.imageUrl || event.ImageUrl || ""}
                  location={event.location || event.Location || "TBD"}
                  price={event.price || event.Price || 0}
                  date={formattedDate}
                  confirmedCount={event.confirmedCount || 0}
                />
               );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}