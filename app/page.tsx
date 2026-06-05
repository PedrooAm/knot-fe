"use client";

import { useState, useMemo, useEffect } from "react";
import { getAbsoluteAssetUrl } from "@api/apiClient";
import { updateInvitationStatus, getEventsByCreator } from "@api/userService";
import Button from "@components/buttons";
import { ButtonVariants } from "@type/components/button";
import Input from "@components/input";
import Dropdown from "@components/dropdown";
import { useUserContext } from "@context/UserContext";
import EventTabs from "@components/menu";
import Card from "@components/cards";
import Navbar from "@components/navbar";
import { useRouter } from "next/navigation";

export default function Home() {
  const { currentUserId, eventsList, participantsList, loading } = useUserContext();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState("all");
  const [searchName, setSearchName] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [searchDate, setSearchDate] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("all");

    const [localEvents, setLocalEvents] = useState<any[]>([]);

    const [ownedEventIds, setOwnedEventIds] = useState<Set<string>>(new Set());

  const userId: string = String(currentUserId || "").toLowerCase().trim();

  const currentUserParticipantByEvent = useMemo(() => {
    const map = new Map<string, Record<string, unknown>>();

    participantsList.forEach((participant) => {
      const item = participant as Record<string, unknown>;
      const participantUserId = String(
        item.userId || item.UserId || ""
      ).toLowerCase().trim();
      const eventId = String(
        item.eventId || item.EventId || ""
      ).toLowerCase().trim();

      if (participantUserId === userId && eventId) {
        map.set(eventId, item);
      }
    });

    return map;
  }, [participantsList, userId]);

  useEffect(() => {
    if (!loading && !currentUserId) {
      window.location.href = "/login";
    }
  }, [currentUserId, loading]);

    useEffect(() => {
    if (!userId) return;

    let cancelled = false;

    const fetchOwnedIds = async () => {
      try {
        const createdEvents = await getEventsByCreator(userId);

        if (cancelled) return;

        const rawCreated: any[] = Array.isArray(createdEvents)
          ? createdEvents
          : (createdEvents as any)?.items ?? [];

        const ids = new Set<string>(
          rawCreated
            .map((ev: any) => String(ev.id || ev.Id || "").toLowerCase().trim())
            .filter(Boolean)
        );

        setOwnedEventIds(ids);
      } catch (err) {
        console.warn("[Dashboard] Could not fetch owned event IDs:", err);
        setOwnedEventIds(new Set());
      }
    };

    fetchOwnedIds();

    return () => {
      cancelled = true;
    };
  }, [userId]);

    useEffect(() => {
    if (!eventsList || !currentUserId) return;

    const raw = localStorage.getItem("event_invitation_choices");
    const actionsMap: Record<string, "accepted" | "declined"> = raw
      ? JSON.parse(raw)
      : {};

    const resolved = eventsList
      .map((event: any) => {
        const id = normalizeId(event);

        const participant = currentUserParticipantByEvent.get(id);
        const isParticipatingEvent = event.__fromParticipating === true;
        const eventIsManager = readBoolean(
          event.isEventOwner ?? event.isDonoDoEvento ?? event.isManager ?? event.IsManager
        );
        const participantIsManager = readBoolean(
          participant?.isManager ?? participant?.IsManager
        );
        const resolvedIsManager = participantIsManager ?? eventIsManager;
        const participantAcceptanceValue = readField(participant, [
          "hasAccepted",
          "HasAccepted",
        ]);
        const eventAcceptanceValue = readAcceptanceValue(event);
        const isExplicitPending =
          participantAcceptanceValue === null ||
          eventAcceptanceValue === null ||
          hasNestedNullAcceptance(event);
        const wasLocallyDeclined = actionsMap[id] === "declined";
        const isOwned =
          resolvedIsManager === true
            ? true
            : isExplicitPending
              ? false
              : resolvedIsManager === false
                ? false
                : isParticipatingEvent
                  ? false
            : ownedEventIds.has(id);
        const eventHasAccepted = readBoolean(
          eventAcceptanceValue
        );
        const participantHasAccepted = readBoolean(
          participantAcceptanceValue
        );
        const resolvedHasAccepted = participantHasAccepted ?? eventHasAccepted;

        const hasAccepted: boolean = isOwned
          ? true
          : actionsMap[id] === "accepted"
            ? true
          : wasLocallyDeclined
            ? false
          : isExplicitPending
            ? false
            : typeof resolvedHasAccepted === "boolean"
            ? resolvedHasAccepted
            : false;

        return {
          ...event,
          isEventOwner: isOwned,
          hasAccepted,
          HasAccepted: hasAccepted,
          isPendingInvitation: !isOwned && !hasAccepted,
          wasLocallyDeclined,
        };
      })
      .filter((event: any) => {
        return event.wasLocallyDeclined !== true;
      });

    setLocalEvents(resolved);
  }, [eventsList, currentUserId, userId, ownedEventIds, currentUserParticipantByEvent]);

    const handleInvitationUpdate = async (eventId: string, accept: boolean) => {
    const targetId = String(eventId);

    setLocalEvents((prev) => {
      if (!accept) {
        return prev.filter((e) => normalizeId(e) !== targetId);
      }
      return prev.map((e) => {
        if (normalizeId(e) !== targetId) return e;
        return { ...e, hasAccepted: true, HasAccepted: true };
      });
    });

    const raw = localStorage.getItem("event_invitation_choices");
    const actionsMap = raw ? JSON.parse(raw) : {};
    actionsMap[targetId] = accept ? "accepted" : "declined";
    localStorage.setItem("event_invitation_choices", JSON.stringify(actionsMap));

    try {
      await updateInvitationStatus(eventId, userId, accept);
    } catch (error) {
      console.warn("[Dashboard] Invitation sync failed:", error);
    }
  };

  const uniqueLocations = useMemo(() => {
    const set = new Set<string>();
    localEvents.forEach((e) => {
      const loc = (e.location || e.Location || "").trim();
      if (loc) set.add(loc);
    });
    return Array.from(set);
  }, [localEvents]);

  const locationOptions = useMemo(() => [
    { value: "all", label: "All Locations" },
    ...uniqueLocations.map((loc) => ({ value: loc, label: loc })),
  ], [uniqueLocations]);

  const statusOptions = [
    { value: "all", label: "All Statuses" },
    { value: "accepted", label: "Accepted" },
    { value: "pending", label: "Pending Invitation" },
  ];

  const displayEvents = useMemo(() => {
    const now = new Date();

    return localEvents.filter((event: any) => {
      const isManager = event.isEventOwner === true;
      const accepted = event.hasAccepted === true;
      const eventDate = resolveDate(event);

      switch (activeTab) {
        case "upcoming":
          if (!(accepted && eventDate >= now)) return false;
          break;
        case "pending":
          if (accepted || isManager) return false;
          break;
        case "my-events":
          if (!isManager) return false;
          break;
        case "past":
          if (!(eventDate < now)) return false;
          break;
      }

      if (searchName.trim()) {
        const title = (event.title || event.Title || "").toLowerCase();
        if (!title.includes(searchName.toLowerCase())) return false;
      }

      if (selectedStatus === "accepted" && !accepted) return false;
      if (selectedStatus === "pending" && (accepted || isManager)) return false;

      if (searchDate.trim()) {
        const formatted = eventDate
          .toLocaleDateString("en-US", { month: "long", year: "numeric" })
          .toLowerCase();
        if (!formatted.includes(searchDate.toLowerCase())) return false;
      }

      if (selectedLocation !== "all") {
        const loc = (event.location || event.Location || "").trim();
        if (loc !== selectedLocation) return false;
      }

      return true;
    });
  }, [activeTab, localEvents, searchName, selectedStatus, searchDate, selectedLocation]);

  if (loading || !currentUserId) return null;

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
            <Button
              variant={ButtonVariants.Primary}
              className="w-[150px] h-[36px] rounded-xl font-bold shadow-sm"
              onClick={() => router.push("/event")}
            >
              + Create Event
            </Button>
          </div>

          {displayEvents.length === 0 ? (
            <div className="text-secondary flex justify-center items-center h-[50vh] w-full font-medium text-lg">
              There are currently no matching{" "}
              {activeTab === "all" ? "" : activeTab} events...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-y-8 gap-x-6 justify-items-start max-w-[1440px] mx-auto">
              {displayEvents.map((event: any, index: number) => {
                const eventId = normalizeId(event);
                const eventDate = resolveDate(event);

                const formattedDate =
                  eventDate.toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  }) + ` at ${eventDate.getHours()}`;

                const rawImagePath =
                  event.imageUrl || event.ImageUrl || event.image || event.Image;
                const imageSrc = getAbsoluteAssetUrl(rawImagePath);

                                const isCardPending: boolean =
                  event.isEventOwner === true ? false : !event.hasAccepted;

                const confirmedCount =
                  event.confirmedCount ?? event.ConfirmedCount ?? 0;

                const cardKey = `${activeTab}-${eventId || index}-${event.hasAccepted}-${isCardPending}`;

                const CardComponent = Card as any;

                return (
                  <CardComponent
                    key={cardKey}
                    id={eventId}
                    title={event.title || event.Title || "Untitled Event"}
                    image={imageSrc}
                    location={event.location || event.Location || "TBD"}
                    price={
                      event.pricePerPerson ??
                      event.PricePerPerson ??
                      event.price ??
                      0
                    }
                    date={formattedDate}
                    confirmedCount={confirmedCount}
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


function normalizeId(event: any): string {
  return String(event.id || event.Id || "").toLowerCase().trim();
}

function readField(
  source: Record<string, unknown> | null | undefined,
  keys: string[]
): unknown {
  if (!source) return undefined;

  for (const key of keys) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      return source[key];
    }
  }

  return undefined;
}

function readAcceptanceValue(event: Record<string, unknown>): unknown {
  const direct = readField(event, [
    "hasAccepted",
    "HasAccepted",
    "has_accepted",
    "acceptanceStatus",
    "AcceptanceStatus",
  ]);

  if (direct !== undefined) return direct;

  const participantLike = readField(event, [
    "participant",
    "Participant",
    "eventParticipant",
    "EventParticipant",
  ]);

  if (participantLike && typeof participantLike === "object") {
    return readField(participantLike as Record<string, unknown>, [
      "hasAccepted",
      "HasAccepted",
      "has_accepted",
      "acceptanceStatus",
      "AcceptanceStatus",
    ]);
  }

  return undefined;
}

function hasNestedNullAcceptance(value: unknown, depth = 0): boolean {
  if (!value || typeof value !== "object" || depth > 4) return false;

  if (Array.isArray(value)) {
    return value.some((item) => hasNestedNullAcceptance(item, depth + 1));
  }

  const record = value as Record<string, unknown>;

  for (const [key, entry] of Object.entries(record)) {
    const normalizedKey = key.toLowerCase();
    if (
      (normalizedKey === "hasaccepted" ||
        normalizedKey === "has_accepted" ||
        normalizedKey === "acceptancestatus") &&
      entry === null
    ) {
      return true;
    }

    if (entry && typeof entry === "object" && hasNestedNullAcceptance(entry, depth + 1)) {
      return true;
    }
  }

  return false;
}

function readBoolean(value: unknown): boolean | undefined {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  if (typeof value === "string") {
    const normalized = value.toLowerCase().trim();
    if (normalized === "true") return true;
    if (normalized === "false") return false;
  }

  return undefined;
}

function resolveDate(event: any): Date {
  const raw =
    event.date ?? event.Date ?? event.startDate ?? event.StartDate ?? null;
  return raw ? new Date(raw) : new Date();
}
