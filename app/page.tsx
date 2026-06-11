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

const getEventId = (event: any) => String(event.id ?? "");

const getEventActionKey = (event: any) => {
  const eventId = getEventId(event);
  if (eventId) return eventId;

  return [
    event.title ?? event.Title ?? "untitled",
    event.startDate ?? event.StartDate ?? "",
    event.location ?? event.Location ?? "",
  ].join("|");
};

const getParticipantEventId = (participant: any) => String(participant.eventId ?? "");

const getParticipantUserId = (participant: any) => String(participant.userId ?? "");

const getParticipantId = (participant: any) => String(participant.participantId ?? "");

const isParticipantManager = (participant: any) => {
  if (!participant) return false;
  return (
    participant.IsManager === true ||
    participant.isManager === true ||
    participant.IsManager === 1 ||
    participant.isManager === 1 ||
    String(participant.IsManager).toLowerCase() === "true" ||
    String(participant.isManager).toLowerCase() === "true"
  );
};

const isParticipantAccepted = (participant: any) => {
  if (!participant) return false;
  return (
    participant.HasAccepted === true ||
    participant.hasAccepted === true ||
    participant.HasAccepted === 1 ||
    participant.hasAccepted === 1 ||
    String(participant.HasAccepted).toLowerCase() === "true" ||
    String(participant.hasAccepted).toLowerCase() === "true"
  );
};

const getParticipantForEvent = (
  event: any,
  participantsList: any[],
  alternativeUserIds: string[]
) => {
  if (!participantsList || participantsList.length === 0) return null;
  const eventId = getEventId(event);
  if (!eventId) return null;

  return participantsList.find((participant: any) => {
    if (getParticipantEventId(participant) !== eventId) return false;
    const participantUserId = getParticipantUserId(participant);
    return !participantUserId || alternativeUserIds.includes(participantUserId);
  }) ?? null;
};

const isEventManager = (
  event: any,
  userId: string,
  alternativeUserIds: string[] = [],
  participant: any = null
) => {
  if (event.isManager === true || event.IsManager === true) return true;
  if (isParticipantManager(participant)) return true;

  const cleanUserIds = [userId, ...alternativeUserIds]
    .map((id) => String(id || "").trim().toLowerCase())
    .filter((id) => id && id !== "string" && id !== "undefined");

  if (cleanUserIds.length === 0) return false;

  const creatorId = String(event.creatorUserId ?? event.CreatorUserId ?? event.creatorId ?? event.CreatorId ?? "").trim().toLowerCase();
  return creatorId !== "" && cleanUserIds.includes(creatorId);
};

const hasAcceptedInvitation = (
  event: any,
  userId: string,
  alternativeUserIds: string[] = [],
  participant: any = null
) =>
  isEventManager(event, userId, alternativeUserIds, participant) ||
  event.hasAccepted === true ||
  event.HasAccepted === true ||
  isParticipantAccepted(participant);

const getConfirmedCount = (event: any) =>
  Number(event.confirmedCount ?? event.ConfirmedCount ?? 0);

const getSavedInvitationActions = () => {
  try {
    const savedActions = localStorage.getItem("event_invitation_choices");
    return savedActions ? JSON.parse(savedActions) : {};
  } catch {
    return {};
  }
};

export default function Home() {
  const { currentUser, currentUserId, eventsList, participantsList, loading } = useUserContext();

  const [activeTab, setActiveTab] = useState("all");
  const [localEvents, setLocalEvents] = useState<any[]>([]);

  const [searchName, setSearchName] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [searchDate, setSearchDate] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("all");

  const userId: string = String(currentUser?.id || (currentUser as any)?.Id || currentUserId || "").trim();

  const alternativeUserIds = useMemo(() => {
    return Array.from(
      new Set(
        [currentUser?.id, (currentUser as any)?.Id, currentUserId]
          .map((id) => String(id || "").trim())
          .filter(id => id && id !== "string" && id !== "undefined")
      )
    );
  }, [currentUser, currentUserId]);

  useEffect(() => {
    if (!loading && (!currentUserId || currentUserId === "string")) {
      window.location.href = "/login"; 
    }
  }, [currentUserId, loading]);

  useEffect(() => {
    if (!eventsList || !currentUserId || currentUserId === "string") return;

    const actionsMap = getSavedInvitationActions();

    const mergedEvents = eventsList
      .filter((event: any) => {
        const actionKey = getEventActionKey(event);
        return actionsMap[actionKey] !== "declined";
      })
      .map((event: any) => {
        const actionKey = getEventActionKey(event);

        if (actionsMap[actionKey] === "accepted") {
          const alreadyAccepted = event.hasAccepted === true || event.HasAccepted === true;
          const confirmedCount = getConfirmedCount(event) + (alreadyAccepted ? 0 : 1);

          return {
            ...event,
            hasAccepted: true,
            HasAccepted: true,
            confirmedCount,
            ConfirmedCount: confirmedCount,
          };
        }
        return event;
      })
      .map((event: any) => {
        const participant = getParticipantForEvent(event, participantsList, alternativeUserIds);
        const isManager = isEventManager(event, userId, alternativeUserIds, participant);
        const hasAccepted = hasAcceptedInvitation(event, userId, alternativeUserIds, participant);

        return {
          ...event,
          isManager,
          hasAccepted,
        };
      });

    setLocalEvents(mergedEvents);
  }, [eventsList, currentUserId, participantsList, userId, alternativeUserIds]);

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

  const handleInvitationUpdate = async (eventActionKey: string, accept: boolean) => {
    const targetKey = String(eventActionKey);
    const targetEvent = localEvents.find((event) => getEventActionKey(event) === targetKey);
    const syncEventId = targetEvent ? getEventId(targetEvent) : targetKey;

    if (syncEventId === "string" || !syncEventId) return;

    setLocalEvents((prevEvents) => {
      if (!accept) {
        return prevEvents.filter((e) => getEventActionKey(e) !== targetKey);
      }
      return prevEvents.map((e) => {
        if (getEventActionKey(e) === targetKey) {
          const alreadyAccepted = e.hasAccepted === true || e.HasAccepted === true;
          const confirmedCount = getConfirmedCount(e) + (alreadyAccepted ? 0 : 1);

          return {
            ...e,
            hasAccepted: true,
            HasAccepted: true,
            confirmedCount,
            ConfirmedCount: confirmedCount,
          };
        }
        return e;
      });
    });

    const actionsMap = getSavedInvitationActions();
    actionsMap[targetKey] = accept ? "accepted" : "declined";
    try {
      localStorage.setItem("event_invitation_choices", JSON.stringify(actionsMap));
    } catch (error) {
      console.warn("Saving invitation choice failed", error);
    }

    const matchingParticipants = participantsList.filter((participant: any) => {
      if (getParticipantEventId(participant) !== syncEventId) return false;
      const participantUserId = getParticipantUserId(participant);
      return !participantUserId || alternativeUserIds.includes(participantUserId);
    });

    const participantIdCandidates = matchingParticipants
      .map(getParticipantId)
      .filter(Boolean);

    const updateIdCandidates = Array.from(
      new Set([...alternativeUserIds, ...participantIdCandidates].filter(id => id && id !== "string" && id !== "undefined"))
    );

    try {
      if (syncEventId && updateIdCandidates.length > 0) {
        await updateInvitationStatus(syncEventId, updateIdCandidates[0], accept);
      }
    } catch (error) {
      console.warn("Invitation update failed", error);
    }
  };

  const displayEvents = useMemo(() => {
    if (!localEvents) return [];
    const now = new Date();

    return localEvents.filter((event: any) => {
      const participant = getParticipantForEvent(event, participantsList, alternativeUserIds);
      const isManager = isEventManager(event, userId, alternativeUserIds, participant);
      const hasAccepted = hasAcceptedInvitation(event, userId, alternativeUserIds, participant);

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
        case "all":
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
  }, [activeTab, localEvents, userId, alternativeUserIds, searchName, selectedStatus, searchDate, selectedLocation]);

  if (loading || !currentUserId || currentUserId === "string") return null; 

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <Navbar />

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
            <Button variant={ButtonVariants.Primary} className="w-[150px] h-[36px] rounded-xl font-bold shadow-sm"
              onClick={() => window.location.href = "/create"}
            >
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
                 const currentEventId = getEventId(event);
                 const eventActionKey = getEventActionKey(event);

const participant = getParticipantForEvent(event, participantsList, alternativeUserIds);
              const isManager = isEventManager(event, userId, alternativeUserIds, participant);
              const hasAccepted = hasAcceptedInvitation(event, userId, alternativeUserIds, participant);

                 const isCardPending = !hasAccepted && !isManager;
                 const liveConfirmedCount = event.confirmedCount ?? event.ConfirmedCount ?? 0;

                 const CardComponent = Card as any;
                 const strictKey = `${activeTab}-${eventActionKey || index}-${hasAccepted}-${isCardPending}`;

                 return (
                  <CardComponent 
                    id={eventActionKey}
                    participantEventId={currentEventId}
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