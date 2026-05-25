"use client";

import { useState, useMemo, useEffect } from "react";
import { getAbsoluteAssetUrl } from "@api/apiClient"; 
import { updateInvitationStatus } from "@api/userService";
import Button from "@components/buttons";
import { ButtonVariants } from "@type/components/button";
import Input from "@components/input";
import Dropdown from "@components/dropdown"; 
import { useUserContext } from "@context/UserContext";
import EventTabs from "@components/menu";
import Card from "@components/cards"; 
import Navbar from "@components/navbar";

export default function Home() {
  const { currentUserId, eventsList, loading } = useUserContext();
 
  const [activeTab, setActiveTab] = useState("all");
  const [localEvents, setLocalEvents] = useState<any[]>([]);

  const [searchName, setSearchName] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [searchDate, setSearchDate] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("all");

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

  const uniqueLocations = useMemo(() => {
    if (!localEvents) return [];
    const set = new Set<string>();
    localEvents.forEach((e) => {
      const loc = e.location || e.Location;
      if (loc) set.add(loc.trim());
    });
    return Array.from(set);
  }, [localEvents]);

  const locationOptions = useMemo(() => {
    const options = [{ value: "all", label: "All Locations" }];
    uniqueLocations.forEach((loc) => {
      options.push({ value: loc, label: loc });
    });
    return options;
  }, [uniqueLocations]);

  const statusOptions = [
    { value: "all", label: "All Statuses" },
    { value: "accepted", label: "Accepted" },
    { value: "pending", label: "Pending Invitation" },
  ];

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
      }

      const eventDate = new Date(event.endDate ?? (event.EndDate ?? (event.startDate ?? event.StartDate)));

      let matchesTab = true;
      switch (activeTab) {
        case "upcoming":
          matchesTab = (hasAccepted || isManager) && eventDate >= now;
          break;
        case "pending":
          matchesTab = !hasAccepted && !isManager;
          break;
        case "my-events":
          matchesTab = isManager;
          break;
        case "past":
          matchesTab = eventDate < now;
          break;
        default:
          matchesTab = true;
      }

      if (!matchesTab) return false;

      if (searchName.trim() !== "") {
        const title = (event.title || event.Title || "").toLowerCase();
        if (!title.includes(searchName.toLowerCase())) return false;
      }

      if (selectedStatus !== "all") {
        if (selectedStatus === "accepted" && !hasAccepted) return false;
        if (selectedStatus === "pending" && hasAccepted) return false;
      }

      if (searchDate.trim() !== "") {
        const formattedDateStr = eventDate.toLocaleDateString("en-US", {
          month: "long",
          year: "numeric"
        }).toLowerCase(); 
        
        if (!formattedDateStr.includes(searchDate.toLowerCase())) return false;
      }

      if (selectedLocation !== "all") {
        const loc = (event.location || event.Location || "").trim();
        if (loc !== selectedLocation) return false;
      }

      return true;
    });
  }, [activeTab, localEvents, userId, searchName, selectedStatus, searchDate, selectedLocation]);

  if (loading || !currentUserId) return null; 

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <Navbar  />

      <div className="flex">
        <aside className="w-72 bg-white min-h-screen p-8 border-r border-slate-200">
          <h2 className="text-3xl font-bold text-secondary mb-6">Filters</h2>
          <div className="space-y-4">
            
            <Input 
              type="text" 
              label="Name" 
              placeholder="Name"
              value={searchName}
              onChange={(e: any) => setSearchName(e.target.value)}
            />
            <div>
              <span className="block text-xs font-semibold text-secondary mb-1">
                Status
              </span>
              <Dropdown
                placeholder="Select Status"
                selectedValue={selectedStatus}
                options={statusOptions}
                onChange={(value) => setSelectedStatus(value)}
              />
            </div>
            
            <Input 
              type="text" 
              label="Date" 
              placeholder="Month/Year" 
              value={searchDate}
              onChange={(e: any) => setSearchDate(e.target.value)}
            />
            <div>
              <span className="block text-xs font-semibold text-secondary mb-1">
                Location
              </span>
              <Dropdown
                placeholder="Select Location"
                selectedValue={selectedLocation}
                options={locationOptions}
                onChange={(value) => setSelectedLocation(value)}
              />
            </div>

            <div className="flex justify-center flex-col items-center gap-2 pt-2">
              <Button 
                variant={ButtonVariants.Primary} 
                className="w-[150px] h-[32px] rounded-xl font-bold"
                onClick={() => {
                  setSearchName("");
                  setSelectedStatus("all");
                  setSearchDate("");
                  setSelectedLocation("all");
                }}
              >
                Clear Filters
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
            <div className="text-secondary flex justify-center items-center h-[50vh] w-full font-medium text-lg">
              There are currently no matching {activeTab === "all" ? "" : activeTab} events...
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