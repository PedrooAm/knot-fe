"use client";

import { useState, useMemo, useEffect } from "react";
import { getAbsoluteAssetUrl } from "@api/apiClient"; 
import { updateInvitationStatus } from "@api/userService";
import Button from "@components/buttons";
import { ButtonVariants } from "@type/components/button";
import Input from "@components/input";
import { useUserContext } from "@context/UserContext";
import EventTabs from "@components/menu";
import Card from "@components/cards"; 
import Navbar from "@components/navbar";

export default function Home() {
  const { currentUser, currentUserId, eventsList, loading } = useUserContext();
 
  const [activeTab, setActiveTab] = useState("all");
  const [localEvents, setLocalEvents] = useState<any[]>([]);

  const userId: string = String(currentUserId || "");

  useEffect(() => {
    if (!loading && !currentUserId) {
      window.location.href = "/login"; 
    }
  }, [currentUserId, loading]);

  useEffect(() => {
    if (!eventsList || !currentUserId) return;
  
    const savedActions = localStorage.getItem("event_invitation_choices");
    const actionsMap = savedActions ? JSON.parse(savedActions) : {};

    const mergedEvents = eventsList
      .filter((event: any) => {
        const idStr = String(event.id || event.Id || event._id || "");
        return actionsMap[idStr] !== "declined";
      })
      .map((event: any) => {
        const idStr = String(event.id || event.Id || event._id || "");
  
        if (actionsMap[idStr] === "accepted") {
          return {
            ...event,
            hasAccepted: true,
            HasAccepted: true,
          };
        }
        return event;
      });

    setLocalEvents(mergedEvents);
  }, [eventsList, currentUserId]);

  const handleInvitationUpdate = async (eventId: string, accept: boolean) => {
    const targetId = String(eventId);

    setLocalEvents((prevEvents) => {
      if (!accept) {
        return prevEvents.filter((e) => String(e.id || e.Id || e._id || "") !== targetId);
      }
      return prevEvents.map((e) => {
        if (String(e.id || e.Id || e._id || "") === targetId) {
          return {
            ...e,
            hasAccepted: true,
            HasAccepted: true,
          };
        }
        return e;
      });
    });

    const savedActions = localStorage.getItem("event_invitation_choices");
    const actionsMap = savedActions ? JSON.parse(savedActions) : {};
    actionsMap[targetId] = accept ? "accepted" : "declined";
    localStorage.setItem("event_invitation_choices", JSON.stringify(actionsMap));

    try {
      await updateInvitationStatus(eventId, userId, accept);
    } catch (error) {
      console.warn("sync failed", error);
    }
  };

  const displayEvents = useMemo(() => {
    if (!localEvents) return [];
    const now = new Date();

    return localEvents.filter((event: any) => {
      const isCreator = event.creatorId === userId || event.CreatorId === userId;
      const inlineManagerFlag = event.isManager ?? event.IsManager;
      const isManager = !!(inlineManagerFlag || isCreator);

      let hasAccepted = false;
      if (isManager) {
        hasAccepted = true;
      } else if (event.hasAccepted === true || event.HasAccepted === true) {
        hasAccepted = true;
      } else {
        hasAccepted = false;
      }

      const eventDate = new Date(event.endDate ?? (event.EndDate ?? (event.startDate ?? event.StartDate)));

      switch (activeTab) {
        case "upcoming":
          return (hasAccepted || isManager) && eventDate >= now;
        case "pending":
          return !hasAccepted && !isManager;
        case "my-events":
          return isManager;
        case "past":
          return eventDate < now;
        default:
          return true;
      }
    });
  }, [activeTab, localEvents, userId]);

  if (loading || !currentUserId) return null; 

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <Navbar  />

      <div className="flex">
        <aside className="w-72 bg-white min-h-screen p-8 border-r border-slate-200">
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
              events={localEvents} 
              participants={[]} 
              currentUserId={userId} 
              onTabChange={setActiveTab} 
            />
            <Button variant={ButtonVariants.Primary} className="w-[150px] h-[36px] rounded-xl font-bold shadow-sm">
              + Create Event
            </Button>
          </div>
          {displayEvents.length === 0 ? (
            <div className=" text-secondary flex justify-center items-center h-[50vh] w-full  font-medium text-lg">
              There are currently no {activeTab === "all" ? "" : activeTab} events...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-y-8 gap-x-6 justify-items-start max-w-[1440px] mx-auto">
              {displayEvents.map((event: any, index: number) => {
                 const dateObj = new Date(event.startDate || event.StartDate);
                 const formattedDate = dateObj.toLocaleDateString("en-US", {
                   month: "long",
                   day: "numeric",
                   year: "numeric",
                 }) + ` at ${dateObj.getHours()}`;

                 const rawImagePath = event.imageUrl || event.ImageUrl || event.image || event.Image;
                 const imageSrc = getAbsoluteAssetUrl(rawImagePath);
                 const currentEventId = String(event.id || event.Id || event._id || "");
                 
                 const isCreator = event.creatorId === userId || event.CreatorId === userId;
                 const isManager = !!((event.isManager ?? event.IsManager) || isCreator);

                 let hasAccepted = false;
                 if (isManager) {
                   hasAccepted = true;
                 } else if (event.hasAccepted === true || event.HasAccepted === true) {
                   hasAccepted = true;
                 } else {
                   hasAccepted = false;
                 }

                 const isCardPending = !hasAccepted && !isManager;
                 const liveConfirmedCount = event.confirmedCount ?? event.ConfirmedCount ?? 0;

                 const CardComponent = Card as any;
                 const strictKey = `${activeTab}-${currentEventId || index}-${hasAccepted}-${isCardPending}`;

                 return (
                  <CardComponent 
                    id={currentEventId}
                    key={strictKey} 
                    title={event.title || event.Title || "Untitled Event"}
                    image={imageSrc} 
                    location={event.location || event.Location || "TBD"}
                    price={event.pricePerPerson || event.PricePerPerson || event.price || 0}
                    date={formattedDate}
                    confirmedCount={liveConfirmedCount} 
                    isPending={isCardPending}
                    onAccept={(id: any) => handleInvitationUpdate(id, true)}
                    onDecline={(id: any) => handleInvitationUpdate(id, false)}
                  />
                 );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}