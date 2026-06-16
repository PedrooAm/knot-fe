"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@components/navbar";
import Button from "@components/buttons/Button";
import { ButtonVariants } from "@type/components/button";
import { useUserContext } from "@context/UserContext";
import { getAbsoluteAssetUrl } from "@api/apiClient";
import Calendar from "@icons/Calendar";
import Capacity from "@icons/Capacity";
import Fileb from "@icons/Fileb";
import Location from "@icons/Location";
import Money from "@icons/Money";
import People from "@icons/People";
import Trash from "@icons/Trash";
import User from "@icons/User";

type Guest = {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: "Manager" | "Guest";
  status: "confirmed" | "pending";
};

type ActiveTab = "information" | "participants" | "items";

type BackendUser = {
  id: string;
  email: string;
  name: string;
};

type EventDetailsData = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  location: string;
  startDate: string;
  endDate: string;
  capacity: number | null;
  pricePerPerson: number;
  isPrivate: boolean;
  creatorUserId: string;
  creatorEmail: string;
};

type LookupStatus = "idle" | "found" | "already_invited";

type InvitationRow = {
  id: string;
  email: string;
  resolvedUserId: string;
  resolvedName: string;
  role: "Manager" | "Guest";
  status: LookupStatus;
};

type EventItem = {
  id: string;
  name: string;
  amount: number;
  isOptional: boolean;
  assignedUserId: string;
  isConfirmed?: boolean;
};

type ApiRecord = Record<string, unknown>;

const tabs: { id: ActiveTab; label: string }[] = [
  { id: "information", label: "Information" },
  { id: "participants", label: "Participants" },
  { id: "items", label: "Items" },
];

const createInvitationRow = (): InvitationRow => ({
  id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(),
  email: "",
  resolvedUserId: "",
  resolvedName: "",
  role: "Guest",
  status: "idle",
});

const isRecord = (value: unknown): value is ApiRecord => typeof value === "object" && value !== null;
const getValue = (value: unknown, key: string): unknown => isRecord(value) ? value[key] : undefined;

const getApiArray = (value: unknown): unknown[] => {
  if (Array.isArray(value)) return value;
  if (!isRecord(value)) return [];
  if (Array.isArray(value.value)) return value.value;
  if (Array.isArray(value.$values)) return value.$values;
  if (Array.isArray(value.data)) return value.data;
  if (isRecord(value.data)) return getApiArray(value.data);
  if (Array.isArray(value.items)) return value.items;
  if (Array.isArray(value.users)) return value.users;
  if (Array.isArray(value.result)) return value.result;
  return [];
};

const asString = (...values: unknown[]) => {
  for (const value of values) {
    if (value !== null && value !== undefined && String(value).trim() !== "") {
      return String(value).trim();
    }
  }
  return "";
};

const asBoolean = (...values: unknown[]) => {
  for (const value of values) {
    if (value === true || value === 1 || String(value).toLowerCase() === "true") return true;
    if (value === false || value === 0 || String(value).toLowerCase() === "false") return false;
  }
  return false;
};

const parseJwtId = (token: string | null): string => {
  if (!token) return "";
  try {
    const payload = token.split(".")[1];
    if (!payload) return "";
    const decoded: unknown = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    return asString(
      getValue(decoded, "sub"),
      getValue(decoded, "id"),
      getValue(decoded, "nameid"),
      getValue(decoded, "userId"),
      getValue(decoded, "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier")
    );
  } catch {
    return "";
  }
};

const formatDateTime = (rawDate: string) => {
  if (!rawDate) return "TBD";
  const date = new Date(rawDate);
  if (Number.isNaN(date.getTime())) return "TBD";
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "short", timeStyle: "short" }).format(date);
};

export default function EventDetails() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const eventId = searchParams?.get("eventId") ?? searchParams?.get("id") ?? "";
  const { currentUser, currentUserId, eventsList } = useUserContext();

  const [activeTab, setActiveTab] = useState<ActiveTab>("information");
  const [eventData, setEventData] = useState<EventDetailsData | null>(null);
  const [confirmedGuests, setConfirmedGuests] = useState<Guest[]>([]);
  const [pendingGuests, setPendingGuests] = useState<Guest[]>([]);
  const [backendUsers, setBackendUsers] = useState<BackendUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [invitationRows, setInvitationRows] = useState<InvitationRow[]>([createInvitationRow()]);

  const [items, setItems] = useState<EventItem[]>([]);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [newItemName, setNewItemName] = useState("");
  const [newItemAmount, setNewItemAmount] = useState<number>(1);

  const tokenUserId = useMemo(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    return parseJwtId(token).toLowerCase();
  }, []);

  const activeUserKeys = useMemo(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const savedEmail = typeof window !== "undefined" ? localStorage.getItem("email") : null;
    return [
      currentUserId,
      currentUser?.id,
      getValue(currentUser, "Id"),
      currentUser?.email,
      getValue(currentUser, "Email"),
      savedEmail,
      parseJwtId(token),
    ]
      .map((value) => asString(value).toLowerCase())
      .filter((value) => value && value !== "string");
  }, [currentUser, currentUserId]);

  const roleOptions = useMemo(() => [{ label: "Guest", value: "Guest" }, { label: "Manager", value: "Manager" }], []);

  const authHeaders = useCallback(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }, []);

  const normalizeUsers = (rawUsers: unknown[]) => {
    const seenIds = new Set<string>();
    return rawUsers
      .map((user) => ({
        id: asString(getValue(user, "id"), getValue(user, "Id"), getValue(user, "userId"), getValue(user, "UserId")),
        email: asString(getValue(user, "email"), getValue(user, "Email")),
        name: asString(
          getValue(user, "name"), getValue(user, "Name"),
          getValue(user, "userName"), getValue(user, "UserName"),
          getValue(user, "email"), getValue(user, "Email"),
          "Unknown"
        ),
      }))
      .filter((user) => {
        if (!user.id || seenIds.has(user.id.toLowerCase())) return false;
        seenIds.add(user.id.toLowerCase());
        return true;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  };

  const mapParticipants = useCallback((participants: unknown[], users: BackendUser[]) => {
    const seenUserIds = new Set<string>();
    const mapped = participants
      .map((participant) => {
        const userId = asString(
          getValue(participant, "userId"), getValue(participant, "UserId"),
          getValue(getValue(participant, "user"), "id"), getValue(getValue(participant, "User"), "Id")
        );
        const fallbackUser = users.find((u) => u.id.toLowerCase() === userId.toLowerCase());
        return {
          id: asString(getValue(participant, "id"), getValue(participant, "Id"), getValue(participant, "participantId"), getValue(participant, "ParticipantId"), userId),
          userId,
          name: asString(
            getValue(participant, "name"), getValue(participant, "Name"),
            getValue(participant, "userName"), getValue(participant, "UserName"),
            getValue(getValue(participant, "user"), "name"), getValue(getValue(participant, "User"), "Name"),
            fallbackUser?.name, getValue(participant, "email"), getValue(participant, "Email"), "Unknown"
          ),
          email: asString(getValue(participant, "email"), getValue(participant, "Email"), getValue(getValue(participant, "user"), "email"), getValue(getValue(participant, "User"), "Email"), fallbackUser?.email),
          role: asBoolean(getValue(participant, "isManager"), getValue(participant, "IsManager")) ? "Manager" : "Guest",
          status: asBoolean(getValue(participant, "hasAccepted"), getValue(participant, "HasAccepted")) ? "confirmed" : "pending",
        } satisfies Guest;
      })
      .filter((guest) => {
        const dedupeKey = (guest.userId || guest.id).toLowerCase();
        if (!dedupeKey || seenUserIds.has(dedupeKey)) return false;
        seenUserIds.add(dedupeKey);
        return true;
      });
    setConfirmedGuests(mapped.filter((g) => g.status === "confirmed"));
    setPendingGuests(mapped.filter((g) => g.status === "pending"));
  }, []);

  const reloadItems = useCallback(async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/items`, {
        headers: authHeaders(),
      });
      if (response.ok) {
        const rawItems = getApiArray(await response.json());
        const mappedItems = rawItems.map((item) => {
          const desc = asString(getValue(item, "description"), getValue(item, "Description"));
          const isOptionalMapped = desc.toLowerCase().includes("optional");
          const rawIsConfirmed = getValue(item, "isConfirmed") ?? getValue(item, "IsConfirmed") ?? getValue(item, "accepted") ?? getValue(item, "Accepted");

          return {
            id: asString(getValue(item, "id"), getValue(item, "Id")),
            name: asString(getValue(item, "name"), getValue(item, "Name")),
            amount: Number(getValue(item, "amount") ?? getValue(item, "Amount") ?? 1),
            isOptional: isOptionalMapped,
            assignedUserId: asString(getValue(item, "assignedUserId"), getValue(item, "AssignedUserId")),
            isConfirmed: rawIsConfirmed !== null && rawIsConfirmed !== undefined ? asBoolean(rawIsConfirmed) : undefined,
          };
        });
        setItems(mappedItems);
      }
    } catch {}
  }, [authHeaders, eventId]);

  const reloadParticipants = useCallback(async (users: BackendUser[]) => {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/participants`, {
      headers: authHeaders(),
    });
    if (!response.ok) throw new Error("Could not load participants.");
    mapParticipants(getApiArray(await response.json()), users);
  }, [authHeaders, eventId, mapParticipants]);

  useEffect(() => {
    if (!eventId) {
      setError("Event ID not found.");
      setIsLoading(false);
      return;
    }
    const loadData = async () => {
      try {
        setIsLoading(true);
        setError("");
        const [usersResponse, eventResponse, participantsResponse] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/User`, { headers: authHeaders() }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}`, { headers: authHeaders() }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/participants`, { headers: authHeaders() }),
        ]);
        if (!eventResponse.ok) throw new Error("Could not load this event.");
        if (!participantsResponse.ok) throw new Error("Could not load participants.");

        const rawUsers = usersResponse.ok ? await usersResponse.json() : [];
        const users = normalizeUsers(getApiArray(rawUsers));
        setBackendUsers(users);

        const event = await eventResponse.json();
        setEventData({
          id: asString(getValue(event, "id"), getValue(event, "Id"), eventId),
          title: asString(getValue(event, "title"), getValue(event, "Title"), "Event"),
          description: asString(getValue(event, "description"), getValue(event, "Description"), "No description available."),
          imageUrl: asString(getValue(event, "imageUrl"), getValue(event, "ImageUrl"), getValue(event, "image"), getValue(event, "Image")),
          location: asString(getValue(event, "location"), getValue(event, "Location"), "TBD"),
          startDate: asString(getValue(event, "startDate"), getValue(event, "StartDate")),
          endDate: asString(getValue(event, "endDate"), getValue(event, "EndDate")),
          capacity: Number(getValue(event, "capacity") ?? getValue(event, "Capacity")) || null,
          pricePerPerson: Number(getValue(event, "pricePerPerson") ?? getValue(event, "PricePerPerson") ?? getValue(event, "price") ?? 0),
          isPrivate: asBoolean(getValue(event, "isPrivate"), getValue(event, "IsPrivate")),
          creatorUserId: asString(
            getValue(event, "creatorUserId"), getValue(event, "CreatorUserId"),
            getValue(event, "creatorId"), getValue(event, "CreatorId"),
            getValue(event, "ownerId"), getValue(event, "OwnerId"),
            getValue(event, "userId"), getValue(event, "UserId"),
            getValue(event, "createdBy"), getValue(event, "createdById"), getValue(event, "CreatedById"),
            getValue(getValue(event, "creator"), "id"), getValue(getValue(event, "Creator"), "Id"),
            getValue(getValue(event, "creatorUser"), "id"), getValue(getValue(event, "CreatorUser"), "Id")
          ),
          creatorEmail: asString(
            getValue(event, "creatorEmail"), getValue(event, "CreatorEmail"),
            getValue(getValue(event, "creator"), "email"), getValue(getValue(event, "Creator"), "Email"),
            getValue(getValue(event, "creatorUser"), "email"), getValue(getValue(event, "CreatorUser"), "Email")
          ),
        });

        mapParticipants(getApiArray(await participantsResponse.json()), users);
        await reloadItems();
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Could not load event details.");
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [authHeaders, eventId, mapParticipants, reloadItems]);

  const canManageEvent = useMemo(() => {
    if (activeUserKeys.length === 0) return false;
    const contextEvent = eventsList.find((event) => {
      const contextEventId = asString(getValue(event, "id"), getValue(event, "Id"));
      return contextEventId && contextEventId === eventId;
    });
    const creatorKeys = [
      eventData?.creatorUserId, eventData?.creatorEmail,
      getValue(contextEvent, "creatorUserId"), getValue(contextEvent, "CreatorUserId"),
      getValue(contextEvent, "creatorId"), getValue(contextEvent, "CreatorId"),
      getValue(contextEvent, "ownerId"), getValue(contextEvent, "OwnerId"),
      getValue(contextEvent, "userId"), getValue(contextEvent, "UserId"),
      getValue(contextEvent, "createdBy"), getValue(contextEvent, "createdById"), getValue(contextEvent, "CreatedById"),
      getValue(contextEvent, "creatorEmail"), getValue(contextEvent, "CreatorEmail"),
      getValue(getValue(contextEvent, "creator"), "id"), getValue(getValue(contextEvent, "Creator"), "Id"),
      getValue(getValue(contextEvent, "creator"), "email"), getValue(getValue(contextEvent, "Creator"), "Email"),
    ]
      .map((value) => asString(value).toLowerCase())
      .filter((value) => value && value !== "string");

    const isCreator = creatorKeys.some((key) => activeUserKeys.includes(key));
    const isManager = [...confirmedGuests, ...pendingGuests].some(
      (guest) => guest.role === "Manager" && [guest.userId, guest.email].some((v) => activeUserKeys.includes(v.toLowerCase()))
    );
    return isCreator || isManager;
  }, [activeUserKeys, confirmedGuests, eventData?.creatorEmail, eventData?.creatorUserId, eventId, eventsList, pendingGuests]);

  const imageSrc = useMemo(() => getAbsoluteAssetUrl(eventData?.imageUrl), [eventData?.imageUrl]);

  const alreadyInvitedIds = useMemo(() => new Set([
    ...confirmedGuests.map((g) => g.userId.toLowerCase()),
    ...pendingGuests.map((g) => g.userId.toLowerCase()),
  ]), [confirmedGuests, pendingGuests]);

  const alreadyInvitedEmails = useMemo(() => new Set([
    ...confirmedGuests.map((g) => g.email.toLowerCase()),
    ...pendingGuests.map((g) => g.email.toLowerCase()),
  ]), [confirmedGuests, pendingGuests]);

  const availableUsers = useMemo(() =>
    backendUsers.filter(
      (u) =>
        !alreadyInvitedIds.has(u.id.toLowerCase()) &&
        !alreadyInvitedEmails.has(u.email.toLowerCase())
    ),
    [backendUsers, alreadyInvitedIds, alreadyInvitedEmails]
  );

  const selectedUserIdsInRows = useMemo(
    () => new Set(invitationRows.map((r) => r.resolvedUserId).filter(Boolean)),
    [invitationRows]
  );

  const handleAddItemClick = async () => {
    if (!newItemName.trim()) return;
    try {
      setError("");
      
      const itemPayload = {
        Name: newItemName,
        Amount: newItemAmount,
        Description: "Required", 
        AssignedUserId: null
      };

      const body = [itemPayload];

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/items`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.title || "Could not add item.");
      }

      await reloadItems();
      setIsItemModalOpen(false);
      setNewItemName("");
      setNewItemAmount(1);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error creating item.");
    }
  };

  const handleAssignItemUser = async (item: EventItem, userId: string) => {
    try {
      setError("");
      const targetUserId = userId || null;

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/items/${item.id}`, {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify({
          Name: item.name,
          Amount: item.amount,
          Description: item.isOptional ? "Optional" : "Required",
          AssignedUserId: targetUserId
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.title || "Could not assign user to this item.");
      }

      await reloadItems();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error assigning user.");
    }
  };

  const handleConfirmItemStatus = async (itemId: string, isConfirmed: boolean) => {
    try {
      setItems((prevItems) =>
        prevItems.map((item) =>
          item.id === itemId ? { ...item, isConfirmed: isConfirmed } : item
        )
      );

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/items/${itemId}/status?accepted=${isConfirmed}`, {
        method: "PATCH",
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error("Could not update item status.");
      
      await reloadItems();
    } catch {
      await reloadItems();
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/items?itemIds=${itemId}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (!res.ok) throw new Error("Could not delete item.");
      await reloadItems();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error removing item.");
    }
  };

  const handleUserSelect = (rowId: string, userId: string) => {
    if (!userId) {
      setInvitationRows((prev) =>
        prev.map((r) => r.id === rowId ? { ...r, email: "", resolvedUserId: "", resolvedName: "", status: "idle" } : r)
      );
      return;
    }
    const user = backendUsers.find((u) => u.id === userId);
    if (!user) return;
    setInvitationRows((prev) =>
      prev.map((r) => r.id === rowId ? { ...r, email: user.email, resolvedUserId: user.id, resolvedName: user.name, status: "found" } : r)
    );
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setInvitationRows([createInvitationRow()]);
  };

  const postInvites = async (listPayload: { userId: string; isManager: boolean }[]) => {
    const bodies = [listPayload, { participants: listPayload }, { Participants: listPayload }];
    let lastResponse: Response | null = null;
    for (const body of bodies) {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/participants`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(body),
      });
      if (res.ok) return;
      lastResponse = res;
      if (res.status !== 400) break;
    }
    const rawText = await lastResponse?.text().catch(() => "") ?? "";
    let parsedMessage = "";
    try {
      if (rawText) {
        const parsed = JSON.parse(rawText);
        const errors = parsed?.errors;
        if (errors && typeof errors === "object") {
          const firstKey = Object.keys(errors)[0];
          parsedMessage = Array.isArray(errors[firstKey]) ? errors[firstKey][0] : "";
        }
        parsedMessage = parsedMessage || parsed?.title || parsed?.error || parsed?.message || "";
      }
    } catch {}
    throw new Error(parsedMessage || "Failed to invite. Please try again.");
  };

  const handleRemoveGuest = async (guest: Guest) => {
    if (!canManageEvent) return;
    try {
      setError("");
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/participants/${guest.userId}`, { method: "DELETE", headers: authHeaders() });
      if (!response.ok) {
        const serverError = await response.json().catch(() => null);
        throw new Error(serverError?.error ?? serverError?.message ?? "Could not remove this participant.");
      }
      setConfirmedGuests((prev) => prev.filter((item) => item.userId !== guest.userId));
      setPendingGuests((prev) => prev.filter((item) => item.userId !== guest.userId));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not remove this participant.");
    }
  };

  const handleInviteClick = async () => {
    if (!canManageEvent) {
      setError("Only the event creator or a manager can invite guests.");
      return;
    }
    const listPayload = invitationRows
      .filter((r) => r.status === "found" && r.resolvedUserId)
      .map((r) => ({ userId: r.resolvedUserId, isManager: r.role === "Manager" }));

    if (listPayload.length === 0) {
      setError("Select at least one user to invite.");
      return;
    }
    try {
      setError("");
      setIsLoading(true);
      await postInvites(listPayload);
      await reloadParticipants(backendUsers);
      handleCloseModal();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not invite guests.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading && !eventData) {
    return (
      <div className="min-h-screen bg-white font-sans">
        <Navbar />
        <main className="p-8 text-center text-gray">Loading...</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-white font-sans text-secondary">
      <Navbar />

      <main className="mx-auto flex w-full max-w-[900px] flex-col px-5 pb-20 pt-5">
        <Button
          variant={ButtonVariants.Tertiary}
          onClick={() => router.back()}
          className="mb-2 w-fit text-sm font-medium text-secondary hover:text-primary cursor-pointer"
        >
          &lt;- Back
        </Button>

        <section className="flex flex-col items-center text-center">
          <div className="flex items-center gap-2">
            <h1 className="text-[32px] font-medium leading-tight text-secondary">{eventData?.title ?? "Event"}</h1>
            {eventData?.isPrivate && <span className="text-primary" title="Private event">lock</span>}
          </div>
          <div className="mt-2 h-[3px] w-[180px] rounded-full bg-primary" />
          <img
            src={imageSrc}
            alt={eventData?.title ?? "Event image"}
            className="mt-8 h-[220px] w-full max-w-[520px] rounded-[7px] object-cover"
            onError={(e) => { e.currentTarget.src = "/file.svg"; }}
          />
        </section>

        {error && (
          <div className="mt-5 rounded-[7px] border border-close/20 bg-close/10 p-3 text-sm font-medium text-close">
            {error}
          </div>
        )}

        <div className="mx-auto mt-5 flex w-full max-w-[520px] rounded-[7px] bg-offwhite p-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`h-9 flex-1 rounded-[5px] text-xs font-bold uppercase transition cursor-pointer ${
                activeTab === tab.id ? "bg-primary text-white" : "text-secondary hover:bg-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "information" && (
          <section className="mx-auto mt-8 w-full max-w-[520px] text-left">
            <div className="mb-7">
              <div className="mb-2 flex items-center gap-2 text-primary">
                <Fileb />
                <h2 className="text-base font-bold">Description</h2>
              </div>
              <p className="text-sm leading-relaxed text-gray">{eventData?.description}</p>
            </div>
            <div className="grid grid-cols-1 gap-x-14 gap-y-5 sm:grid-cols-2">
              <InfoItem icon={<Location />} label="Location" value={eventData?.location ?? "TBD"} />
              <InfoItem icon={<Calendar />} label="Date and Time" value={formatDateTime(eventData?.startDate ?? "")} />
              <InfoItem icon={<Capacity />} label="Capacity" value={eventData?.capacity ? String(eventData.capacity) : "No limit"} />
              <InfoItem icon={<Money />} label="Per person" value={`${eventData?.pricePerPerson ?? 0} euros`} />
            </div>
          </section>
        )}

        {activeTab === "participants" && (
          <section className="mx-auto mt-8 w-full max-w-[620px] space-y-9 text-left">
            <GuestList title="Confirmed Guests" guests={confirmedGuests} canManageEvent={canManageEvent} emptyText="No confirmed guests yet." onRemoveGuest={handleRemoveGuest} />
            <div>
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-primary">
                  <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full"><User /></span>
                  <h2 className="text-lg font-bold">Pending Guests</h2>
                </div>
                {canManageEvent && (
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="rounded-[7px] border border-primary px-4 py-2 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white cursor-pointer"
                  >
                    Invite guests
                  </button>
                )}
              </div>
              <GuestRows guests={pendingGuests} canManageEvent={canManageEvent} emptyText="No pending guests." onRemoveGuest={handleRemoveGuest} />
            </div>
          </section>
        )}

        {activeTab === "items" && (
          <section className="mx-auto mt-8 w-full max-w-[680px] space-y-10 text-left">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-secondary font-medium text-xl">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary shrink-0">
                    <line x1="8" y1="6" x2="21" y2="6"></line>
                    <line x1="8" y1="12" x2="21" y2="12"></line>
                    <line x1="8" y1="18" x2="21" y2="18"></line>
                    <line x1="3" y1="6" x2="3.01" y2="6"></line>
                    <line x1="3" y1="12" x2="3.01" y2="12"></line>
                    <line x1="3" y1="18" x2="3.01" y2="18"></line>
                  </svg>
                  <h2 className="font-bold">Items</h2>
                </div>
                {canManageEvent && (
                  <Button
                    variant={ButtonVariants.Primary}
                    onClick={() => setIsItemModalOpen(true)}
                    className="h-9 px-4 text-xs font-semibold rounded-full cursor-pointer"
                  >
                    Add item
                  </Button>
                )}
              </div>

              <div className="divide-y divide-gray-100 border-t border-b border-gray-100">
                {items.length === 0 && <p className="py-4 text-sm text-gray">No items added yet.</p>}
                {items.map((item, index) => {
                  const isAssignedToMe = item.assignedUserId && activeUserKeys.includes(item.assignedUserId.toLowerCase());
                  const hasStatusBeenSet = item.isConfirmed !== undefined;

                  return (
                    <div key={item.id} className="flex items-center justify-between py-3 text-sm text-secondary">
                      <div className="flex items-center gap-3">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full border border-blue-500 text-xs text-blue-500 font-bold">{index + 1}</span>
                        <span className="flex items-center gap-2">
                          {item.name} {item.amount && `(${item.amount})`}
                          {item.isConfirmed === true && (
                            <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-medium">Accepted</span>
                          )}
                          {item.isConfirmed === false && (
                            <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-medium">Declined</span>
                          )}
                        </span>
                      </div>

                      <div className="flex items-center gap-4">
                        {isAssignedToMe && !hasStatusBeenSet && (
                          <div className="flex items-center gap-1">
                            <button 
                              type="button" 
                              onClick={() => handleConfirmItemStatus(item.id, false)}
                              className="px-2 py-0.5 bg-red-400 hover:bg-red-500 text-white font-bold text-xs rounded transition cursor-pointer"
                              title="Decline item"
                            >
                              ✕
                            </button>
                            <button 
                              type="button" 
                              onClick={() => handleConfirmItemStatus(item.id, true)}
                              className="px-2 py-0.5 bg-green-400 hover:bg-green-500 text-white font-bold text-xs rounded transition cursor-pointer"
                              title="Accept item"
                            >
                              ✓
                            </button>
                          </div>
                        )}

                        <div className="relative">
                          <select
                            value={item.assignedUserId}
                            disabled={!canManageEvent}
                            onChange={(e) => handleAssignItemUser(item, e.target.value)}
                            className="h-[34px] min-w-[140px] appearance-none rounded-md border border-gray-200 bg-white px-3 pr-8 text-xs font-medium text-gray-600 outline-none hover:border-gray-300 focus:border-primary transition cursor-pointer disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400"
                            style={{
                              backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>")`,
                              backgroundRepeat: "no-repeat",
                              backgroundPosition: "right 8px center",
                              backgroundSize: "12px",
                            }}
                          >
                            <option value="">Assign guest...</option>
                            {confirmedGuests.map((g) => (
                              <option key={g.userId} value={g.userId}>{g.name}</option>
                            ))}
                          </select>
                        </div>

                        {canManageEvent && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.id)}
                            className="rounded p-1 text-gray hover:bg-red-50 hover:text-red-500 transition cursor-pointer"
                            title="Delete item"
                          >
                            <Trash fill="currentColor" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </main>

      {isItemModalOpen && canManageEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4">
          <div className="w-full max-w-[440px] rounded-[20px] bg-white p-6 shadow-2xl text-left">
            
            <div className="flex items-center gap-2 text-blue-900 font-bold text-lg mb-1">
              <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-blue-900 font-black text-sm">+</span>
              <h3>Add a new Item</h3>
            </div>
            <p className="text-xs text-gray-500 mb-6">Add an item for the event</p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Item name</label>
                <input
                  type="text"
                  placeholder="Type here"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="w-full h-11 px-3 border border-gray-300 rounded-xl outline-none focus:border-blue-500 transition text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Amount</label>
                <input
                  type="number"
                  min="1"
                  placeholder="1"
                  value={newItemAmount}
                  onChange={(e) => setNewItemAmount(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-28 h-11 px-3 border border-gray-300 rounded-xl outline-none focus:border-blue-500 transition text-sm"
                />
              </div>
            </div>

            <div className="mt-8 flex justify-end gap-3">
              <Button
                variant={ButtonVariants.Secondary}
                onClick={() => setIsItemModalOpen(false)}
                className="px-6 h-11 text-sm font-semibold rounded-xl cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                variant={ButtonVariants.Primary}
                onClick={handleAddItemClick}
                className="px-6 h-11 text-sm font-semibold rounded-xl cursor-pointer"
              >
                Create
              </Button>
            </div>

          </div>
        </div>
      )}

      {isModalOpen && canManageEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4">
          <div className="flex max-h-[90vh] w-full max-w-[480px] flex-col rounded-[12px] border border-grey bg-white px-[30px] pb-[32px] pt-[38px] shadow-xl">
            <div className="mb-[24px] flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold leading-none text-secondary">Add Guest</h2>
                <p className="mt-2 text-sm leading-snug text-gray">Select the person you want to invite.</p>
              </div>
              <button
                type="button"
                onClick={() => setInvitationRows((prev) => [...prev, createInvitationRow()])}
                className="flex h-[31px] w-[31px] shrink-0 items-center justify-center rounded-full border-2 border-primary text-[28px] font-normal leading-none text-primary hover:bg-primary/10 cursor-pointer"
                title="Add another guest"
              >
                +
              </button>
            </div>

            <div className="max-h-[340px] flex-1 space-y-4 overflow-y-auto pr-1">
              {invitationRows.map((row) => (
                <div key={row.id} className="space-y-1.5">
                  <div className="flex w-full items-center gap-3">
                    <div className="relative min-w-0 flex-1">
                      <select
                        value={row.resolvedUserId}
                        onChange={(e) => handleUserSelect(row.id, e.target.value)}
                        className={`h-[46px] w-full appearance-none rounded-[8px] border-2 bg-white pl-[14px] pr-[38px] text-sm font-medium outline-none transition cursor-pointer ${
                          row.status === "found" ? "border-green-500 text-secondary focus:border-green-500" : row.status === "already_invited" ? "border-close text-secondary focus:border-close" : "border-secondary text-gray focus:border-primary"
                        }`}
                        style={{
                          backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%230f172a' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>")`,
                          backgroundRepeat: "no-repeat",
                          backgroundPosition: "right 12px center",
                          backgroundSize: "14px",
                        }}
                      >
                        <option value="">Select a user...</option>
                        {availableUsers
                          .filter((u) => !selectedUserIdsInRows.has(u.id) || u.id === row.resolvedUserId)
                          .map((u) => (
                            <option key={u.id} value={u.id}>{u.name} — {u.email}</option>
                          ))}
                      </select>
                    </div>

                    <select
                      value={row.role}
                      onChange={(e) => setInvitationRows((prev) => prev.map((r) => r.id === row.id ? { ...r, role: e.target.value as "Manager" | "Guest" } : r))}
                      className="h-[46px] w-[100px] appearance-none rounded-[8px] border-2 border-secondary bg-white pl-[12px] pr-[28px] text-sm font-medium text-secondary outline-none focus:border-primary transition cursor-pointer"
                      style={{
                        backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%230f172a' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>")`,
                        backgroundRepeat: "no-repeat",
                        backgroundPosition: "right 8px center",
                        backgroundSize: "14px",
                      }}
                    >
                      {roleOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>

                    {invitationRows.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setInvitationRows((prev) => prev.filter((item) => item.id !== row.id))}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray hover:bg-close/10 hover:text-close cursor-pointer"
                        title="Remove"
                      >
                        ×
                      </button>
                    )}
                  </div>
                  {row.status === "found" && <p className="pl-1 text-xs text-green-600">✓ {row.resolvedName}</p>}
                  {row.status === "already_invited" && <p className="pl-1 text-xs text-close">This person is already invited.</p>}
                </div>
              ))}
              {availableUsers.length === 0 && <p className="py-4 text-center text-sm text-gray">All users have already been invited.</p>}
            </div>

            <div className="mt-[40px] grid grid-cols-2 gap-[18px]">
              <Button variant={ButtonVariants.Secondary} onClick={handleCloseModal} className="h-[53px] rounded-[12px] text-xl font-medium cursor-pointer">Cancel</Button>
              <Button variant={ButtonVariants.Primary} onClick={handleInviteClick} className="h-[53px] rounded-[12px] text-xl font-medium cursor-pointer">Invite</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoItem({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 flex h-5 w-5 items-center justify-center text-primary">{icon}</span>
      <div>
        <p className="text-xs font-bold text-primary">{label}</p>
        <p className="mt-1 text-sm text-secondary">{value}</p>
      </div>
    </div>
  );
}

function GuestList({ title, guests, canManageEvent, emptyText, onRemoveGuest }: { title: string; guests: Guest[]; canManageEvent: boolean; emptyText: string; onRemoveGuest: (guest: Guest) => void }) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2 text-primary">
        <span className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full"><User /></span>
        <h2 className="text-lg font-bold">{title}</h2>
      </div>
      <GuestRows guests={guests} canManageEvent={canManageEvent} emptyText={emptyText} onRemoveGuest={onRemoveGuest} />
    </div>
  );
}

function GuestRows({ guests, canManageEvent, emptyText, onRemoveGuest }: { guests: Guest[]; canManageEvent: boolean; emptyText: string; onRemoveGuest: (guest: Guest) => void }) {
  return (
    <div className="border-t border-grey">
      {guests.length === 0 && <p className="border-b border-grey py-4 text-sm text-gray">{emptyText}</p>}
      {guests.map((guest) => (
        <div key={guest.id} className="flex items-center justify-between gap-4 border-b border-grey py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center text-primary"><People /></span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-secondary">{guest.name}</p>
              {guest.email && <p className="truncate text-xs text-gray">{guest.email}</p>}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="min-w-[96px] rounded-[7px] border border-secondary px-3 py-1.5 text-center text-xs font-semibold text-secondary">
              {guest.role}
            </span>
            {canManageEvent && (
              <button
                type="button"
                onClick={() => onRemoveGuest(guest)}
                className="rounded-full p-1.5 text-gray transition hover:bg-close/10 hover:text-close cursor-pointer"
                title="Remove guest"
              >
                <Trash fill="currentColor" />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}