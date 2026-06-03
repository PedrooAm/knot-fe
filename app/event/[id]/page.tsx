"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@components/navbar";
import User from "@icons/User";
import People from "@icons/People";
import Trash from "@icons/Trash";
import Fileb from "@icons/Fileb";
import Box from "@icons/Box";
import Money from "@icons/Money";
import Dropdown from "@components/dropdown";
import Button from "@components/buttons/Button";
import { ButtonVariants } from "@type/components/button";
import Input from "@components/input/Input";
import RadioButton from "@components/radio/RadioButton";

const ListIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16M4 6h.01M4 12h.01M4 18h.01" />
  </svg>
);

type Guest = {
  id: string;
  userId: string;
  name: string;
  role: "Manager" | "Guest";
  status: "confirmed" | "pending";
  invitedAt?: string;
};

type ActiveTab = "information" | "participants" | "items";

type EventDetailsType = {
  id: string;
  title: string;
  description?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  capacity?: number;
  perPerson?: number;
  imageUrl?: string;
};

type BackendUser = {
  id?: string;
  Id?: string;
  userId?: string;
  UserId?: string;
  email?: string;
  Email?: string;
  name?: string;
  Name?: string;
  userName?: string;
  UserName?: string;
};

type EventItem = {
  id: string;
  name: string;
  amount?: string;
  type: "required" | "optional";
  assignedGuestId?: string;
  status?: "approved" | "rejected" | "pending";
};

const tabs: { id: ActiveTab; label: string }[] = [
  { id: "information", label: "Information" },
  { id: "participants", label: "Participants" },
  { id: "items", label: "Items" },
];

export default function EventDetails() {
  const router = useRouter();
  const params = useParams();
  const eventId = typeof params?.id === "string" ? params.id : "";

  const [activeTab, setActiveTab] = useState<ActiveTab>("participants");
  const [eventData, setEventData] = useState<EventDetailsType | null>(null);
  const [confirmedGuests, setConfirmedGuests] = useState<Guest[]>([]);
  const [pendingGuests, setPendingGuests] = useState<Guest[]>([]);
  const [backendUsers, setBackendUsers] = useState<BackendUser[]>([]);
  const [items, setItems] = useState<EventItem[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isLoadingItems, setIsLoadingItems] = useState(false);
  const [usersLoaded, setUsersLoaded] = useState(false);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(""); 
  const [selectedRole, setSelectedRole] = useState("Guest"); 

  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [newItemName, setNewItemName] = useState("");
  const [newItemAmount, setNewItemAmount] = useState("");
  const [newItemType, setNewItemType] = useState<"required" | "optional">("required");

  const roleOptions = useMemo(
    () => [
      { label: "Guest", value: "Guest" },
      { label: "Manager", value: "Manager" },
    ],
    []
  );

  const getToken = () =>
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const authHeaders = () => ({
    "Content-Type": "application/json",
    ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
  });

  const formatEventDate = (dateStr?: string) => {
    if (!dateStr || dateStr.startsWith("0001-01-01")) return "Not specified";

    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "Not specified";

    return `${d.toLocaleDateString("pt-PT")} ${d.toLocaleTimeString("pt-PT", {
      hour: "2-digit",
      minute: "2-digit",
    })}H`;
  };

  const mapGuestsFromParticipants = (
    participants: any[],
    globalUsers: BackendUser[]
  ) => {
    const seenUserIds = new Set<string>();
    const mappedGuests: Guest[] = [];

    participants.forEach((p: any) => {
      const userId = String(p.userId ?? p.UserId ?? p.user?.id ?? p.User?.Id ?? "");
      const participantId = String(p.id ?? p.Id ?? p.participantId ?? p.ParticipantId ?? userId);

      if (userId && seenUserIds.has(userId)) return;
      if (userId) seenUserIds.add(userId);

      let resolvedName = p.name ?? p.Name ?? p.userName ?? p.UserName ?? p.user?.name ?? p.User?.Name;

      if (!resolvedName || resolvedName === "Unknown") {
        const foundGlobalUser = globalUsers.find(
          (u) => String(u.id ?? u.Id ?? u.userId ?? u.UserId) === userId
        );
        if (foundGlobalUser) {
          resolvedName = foundGlobalUser.name ?? foundGlobalUser.Name ?? foundGlobalUser.userName ?? foundGlobalUser.UserName;
        }
      }

      mappedGuests.push({
        id: participantId,
        userId,
        name: resolvedName ?? p.email ?? p.Email ?? "Unknown",
        role: p.isManager ?? p.IsManager ? "Manager" : "Guest",
        status: (p.hasAccepted ?? p.HasAccepted) === true ? "confirmed" : "pending",
        invitedAt: p.invitedAt ?? p.InvitedAt ?? p.createdAt ?? p.CreatedAt ?? null,
      });
    });

    setConfirmedGuests(mappedGuests.filter((g) => g.status === "confirmed"));
    setPendingGuests(mappedGuests.filter((g) => g.status === "pending"));
  };

  useEffect(() => {
    const fetchGlobalUsers = async () => {
      try {
        setIsLoadingUsers(true);
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/User`, {
          headers: authHeaders(),
        });

        if (response.ok) {
          const data = await response.json();
          const rawUsers = Array.isArray(data) ? data : data.value ?? data.items ?? data.data ?? [];
          setBackendUsers(rawUsers);
        }
      } catch (err) {
        console.error("Erro ao buscar utilizadores:", err);
      } finally {
        setIsLoadingUsers(false);
        setUsersLoaded(true);
      }
    };

    fetchGlobalUsers();
  }, []);

  useEffect(() => {
    if (!eventId) {
      setError("Event ID não encontrado na rota.");
      setIsLoading(false);
      return;
    }

    if (!usersLoaded) return;

    const loadAllEventData = async () => {
      try {
        setIsLoading(true);
        setError("");

        const [eventResponse, participantsResponse, itemsResponse] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}`, { headers: authHeaders() }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/participants`, { headers: authHeaders() }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/items`, { headers: authHeaders() }).catch(() => null)
        ]);

        if (!eventResponse.ok) throw new Error("Erro ao carregar evento");
        if (!participantsResponse.ok) throw new Error("Erro ao carregar participantes");

        const event = await eventResponse.json();
        const participants = await participantsResponse.json();

        setEventData({
          id: event.id ?? event.Id,
          title: event.title ?? event.Title,
          description: event.description ?? event.Description,
          location: event.location ?? event.Location,
          startDate:
            event.startDate ??
            event.StartDate ??
            event.dateAndTime ??
            event.DateAndTime ??
            event.date ??
            event.Date ??
            event.dateTime ??
            event.DateTime ??
            event.eventDate ??
            event.EventDate,
          endDate: event.endDate ?? event.EndDate,
          capacity: event.capacity ?? event.Capacity,
          perPerson: event.perPerson ?? event.PerPerson,
          imageUrl: event.imageUrl ?? event.ImageUrl,
        });

        mapGuestsFromParticipants(Array.isArray(participants) ? participants : [], backendUsers);

        if (itemsResponse && itemsResponse.ok) {
          const itemsData = await itemsResponse.json();
          const rawItems = Array.isArray(itemsData) ? itemsData : itemsData.value ?? [];
          setItems(rawItems.map((item: any) => ({
            id: item.id ?? item.Id,
            name: item.name ?? item.Name,
            amount: item.amount ?? item.Amount,
            type: item.type ?? item.Type ?? "required",
            assignedGuestId: item.assignedGuestId ?? item.AssignedGuestId,
            status: item.status ?? item.Status ?? "pending"
          })));
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Erro ao carregar dados");
      } finally {
        setIsLoading(false);
      }
    };

    loadAllEventData();
  }, [eventId, backendUsers, usersLoaded]);

  const userOptions = useMemo(() => {
    const alreadyInvited = new Set([
      ...confirmedGuests.map((g) => g.userId),
      ...pendingGuests.map((g) => g.userId),
    ]);

    return backendUsers
      .filter((user) => {
        const emailValue = user.email ?? user.Email;
        const userId = String(
          user.id ?? user.Id ?? user.userId ?? user.UserId ?? ""
        );

        return emailValue && !alreadyInvited.has(userId);
      })
      .map((user) => {
        const email = (user.email ?? user.Email)!;
        const name = user.name ?? user.Name ?? user.userName ?? user.UserName;

        return {
          label: name ? `${name} (${email})` : String(email),
          value: String(email),
        };
      });
  }, [backendUsers, confirmedGuests, pendingGuests]);

  

  const guestOptions = useMemo(() => {
    const options = confirmedGuests.map((g) => ({
      label: g.name,
      value: g.id,
    }));
    return [{ label: "Assign", value: "" }, ...options];
  }, [confirmedGuests]);

  const imageSrc = useMemo(() => {
    if (!eventData?.imageUrl) return "/file.svg";
    const raw = eventData.imageUrl;
    if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
    return `http://localhost:5241${raw}`;
  }, [eventData?.imageUrl]);

  const handleUpdateRole = (guestId: string, newRole: "Manager" | "Guest") => {
    setConfirmedGuests((prev) =>
      prev.map((guest) => guest.id === guestId ? { ...guest, role: newRole } : guest)
    );
  };

  const handleRemoveGuest = async (guest: Guest) => {
    try {
      setError("");
      let response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/participants/${guest.id}`,
        { method: "DELETE", headers: authHeaders() }
      );

      if (!response.ok && response.status === 400) {
        response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/participants`,
          {
            method: "DELETE",
            headers: authHeaders(),
            body: JSON.stringify(guest.id),
          }
        );
      }

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.error ?? "Não foi possível remover o participante.");
      }

      setConfirmedGuests((prev) => prev.filter((g) => g.id !== guest.id));
      setPendingGuests((prev) => prev.filter((g) => g.id !== guest.id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao remover convidado");
    }
  };

  const handleInviteGuest = async () => {
    if (!selectedUser) return;
    try {
      setError("");
      setIsLoadingUsers(true);

      const userResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/User/email/${encodeURIComponent(selectedUser)}`,
        { headers: authHeaders() }
      );

      if (!userResponse.ok) throw new Error("We were unable to resolve the user ID via email.");

      const userData = await userResponse.json();
      const realGuid = userData.id ?? userData.Id ?? userData.userId ?? userData.UserId;

      if (!realGuid) throw new Error("The server did not return a valid ID for this email.");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/participants`,
        {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify([{ userId: realGuid, isManager: selectedRole === "Manager" }]),
        }
      );

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.error ?? "Failed to invite participant.");
      }

      const participantsResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/participants`,
        { headers: authHeaders() }
      );

      if (participantsResponse.ok) {
        const participants = await participantsResponse.json();
        mapGuestsFromParticipants(Array.isArray(participants) ? participants : [], backendUsers);
      }

      handleCloseModal();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error inviting user");
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedRole("Guest");
    setSelectedUser(""); 
  };

  const handleAddItem = async () => {
    if (!newItemName) return;
    try {
      setError("");
      setIsLoadingItems(true);

      const itemPayload = {
        name: newItemName,
        amount: newItemAmount ? parseInt(newItemAmount, 10) : 1, 
        description: "",
        assignedUserId: null,
        isOptional: newItemType === "optional"
      };

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/items`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify([itemPayload]),
      });

      if (!response.ok) throw new Error("Erro ao criar novo item.");

      const data = await response.json();
      const createdItemFromBackend = Array.isArray(data) ? data[0] : data;

      const createdItem: EventItem = {
        id: createdItemFromBackend?.id ?? createdItemFromBackend?.Id ?? Math.random().toString(36).substring(2, 9),
        name: createdItemFromBackend?.name ?? createdItemFromBackend?.Name ?? newItemName,
        amount: createdItemFromBackend?.amount ?? createdItemFromBackend?.Amount ?? newItemAmount,
        type: createdItemFromBackend?.type ?? createdItemFromBackend?.Type ?? newItemType,
        assignedGuestId: createdItemFromBackend?.assignedUserId ?? createdItemFromBackend?.AssignedUserId ?? undefined
      };

      setItems((prev) => [...prev, createdItem]);
      handleCloseItemModal();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao criar item");
    } finally {
      setIsLoadingItems(false);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      setError("");
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/items?itemIds=${itemId}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      setItems((prev) => prev.filter((item) => item.id !== itemId));
    } catch (err) {
      setError("Erro ao remover item do servidor.");
    }
  };

  const handleAssignItem = async (itemId: string, guestId: string) => {
    const currentItem = items.find((item) => item.id === itemId);
    if (!currentItem) return;

    setItems((prev) =>
      prev.map((item) => item.id === itemId ? { ...item, assignedGuestId: guestId || undefined } : item)
    );

    try {
      setError("");
     const updatePayload = {
        name: currentItem.name,
        amount: currentItem.amount ? parseInt(currentItem.amount.toString(), 10) : 1,
        description: "",
        isOptional: currentItem.type === "optional", 
        assignedUserId: guestId || null 
      };

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/items/${itemId}`, {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify(updatePayload),
      });

      if (!response.ok) throw new Error("Não foi possível salvar a atribuição do item na API.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao atribuir item");
      setItems((prev) =>
        prev.map((item) => item.id === itemId ? { ...item, assignedGuestId: currentItem.assignedGuestId } : item)
      );
    }
  };

  const handleCloseItemModal = () => {
    setIsItemModalOpen(false);
    setNewItemName("");
    setNewItemAmount("");
    setNewItemType("required");
  };

  const requiredItems = useMemo(() => items.filter((i) => i.type === "required"), [items]);
  const optionalItems = useMemo(() => items.filter((i) => i.type === "optional"), [items]);

  if (isLoading && !usersLoaded) {
    return (
      <div className="min-h-screen bg-white font-sans">
        <Navbar />
        <main className="p-8 text-center text-slate-500">Loading...</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-white font-sans text-slate-800 flex flex-col items-center">
      <Navbar />

      <div className="w-full max-w-5xl px-8 pt-6 flex justify-start">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-slate-600 font-medium transition hover:text-slate-800"
        >
          <span className="text-base">←</span>
          <span>Back</span>
        </button>
      </div>

      <main className="w-full max-w-5xl px-8 pb-24 text-center flex flex-col items-center">
        <h1 className="text-center text-4xl font-semibold">{eventData?.title}</h1>
        <div className="mx-auto mt-4 h-1 w-20 rounded-full bg-tertiary"></div>

        {error && (
          <div className="w-full max-w-3xl mt-6 whitespace-pre-line rounded-lg border border-red-200 bg-red-50 p-3 text-left font-mono text-sm text-red-500">
            {error}
          </div>
        )}

        <div className="mt-12 w-full max-w-3xl">
          <img src={imageSrc} alt={eventData?.title} className="w-full h-[380px] object-cover rounded-2xl" />
        </div>

        <div className="w-full max-w-3xl mt-12">
          <div className="flex w-full bg-offwhite rounded-md overflow-hidden p-1">
            {tabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 py-4 px-4 text-center text-sm font-bold uppercase tracking-wider transition-all duration-200 rounded-sm border-none outline-none cursor-pointer ${
                    isSelected ? "bg-primary text-white shadow-sm" : "text-secondary bg-transparent hover:bg-grey/20"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {activeTab === "information" && (
          <div className="w-full max-w-3xl mt-12 text-left space-y-8 font-sans">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 text-slate-800 font-semibold text-2xl tracking-wide">
                <Fileb />
                <h2>Description</h2>
              </div>
              <p className="text-slate-600 text-[17px] leading-relaxed pl-1 mb-8">
                {eventData?.description || "No description available for this event."}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12 pt-12">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-800 font-semibold text-2xl tracking-wide">
                  <img src="/location.svg" alt="Location" className="w-6 h-6" />
                  <h2>Location</h2>
                </div>
                <p className="text-slate-600 text-[17px] pl-1">{eventData?.location || "Not specified"}</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-800 font-semibold text-2xl tracking-wide">
                  <img src="/clock.svg" alt="Clock" className="w-6 h-6" />
                  <h2>Date and Time</h2>
                </div>
                <p className="text-slate-600 text-[17px] pl-1">
                  {formatEventDate(eventData?.startDate)}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-800 font-semibold text-2xl tracking-wide">
                  <Box />
                  <h2>Capacity</h2>
                </div>
                <p className="text-slate-600 text-[17px] pl-1">{eventData?.capacity || "Unlimited"}</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-800 font-semibold text-2xl tracking-wide">
                  <Money />
                  <h2>Per person</h2>
                </div>
                <p className="text-slate-600 text-[17px] pl-1">{eventData?.perPerson ? `${eventData.perPerson}€` : "Free"}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "participants" && (
          <div className="w-full max-w-3xl mt-10 space-y-10 text-left">
            <div>
              <div className="flex items-center gap-3 text-primary mb-4">
                <User className="w-8 h-8 text-primary" />
                <h2 className="text-xl font-bold tracking-wide">Confirmed Guests</h2>
              </div>

              <div className="">
                {confirmedGuests.length === 0 && (
                  <p className="py-4 text-sm text-slate-400">No confirmed guests yet.</p>
                )}
                {confirmedGuests.map((guest) => (
                  <div key={guest.id} style={{ borderBottom: "2px solid #CCCCCC" }} className="flex items-center justify-between py-3.5 px-1">
                    <div className="flex items-center gap-4">
                      <div className="w-7 h-7 flex items-center justify-center text-primary flex-shrink-0">
                        <People />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-medium text-[15px]">{guest.name}</span>
                        {guest.invitedAt && (
                          <span className="text-xs text-slate-400">
                            Invited on: {new Date(guest.invitedAt).toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'short' })}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-3 w-[140px]">
                        <Dropdown
                          options={roleOptions}
                          selectedValue={guest.role}
                          onChange={(val) => handleUpdateRole(guest.id, val as "Manager" | "Guest")}
                        />
                      </div>
                      <button type="button" onClick={() => handleRemoveGuest(guest)} className="p-1.5 text-gray-500 hover:text-red-500 transition-colors cursor-pointer">
                        <Trash className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-4 w-full px-1">
                <div className="flex items-center gap-3 text-primary">
                  <User className="w-8 h-8 text-primary" />
                  <h2 className="text-xl font-bold tracking-wide">Pending Guests</h2>
                </div>

                <div className="relative inline-block text-left">
                  {isModalOpen && (
                    <div className="absolute top-0 z-50 w-[680px] rounded-3xl border border-slate-200 bg-white p-8 text-left shadow-xl" style={{ right: "0px" }}>
                      <div className="flex items-start justify-between">
                        <div>
                          <h2 className="text-2xl font-semibold text-slate-800">Add Guest</h2>
                          <p className="mt-1 text-xs text-slate-400">Select the guests you wish to invite to this event.</p>
                        </div>
                        <button onClick={handleCloseModal} className="flex h-7 w-7 items-center justify-center rounded-full border-2 text-xl font-bold leading-none transition focus:outline-none hover:bg-blue-50" style={{ color: "#4D8EF7", borderColor: "#4D8EF7" }}>
                          +
                        </button>
                      </div>

                      <div className="mt-6 flex flex-row gap-4 w-full">
                        <div className="flex-[3] min-w-[0px]">
                          <Dropdown
                            placeholder="Select or type a guest..."
                            options={userOptions}
                            selectedValue={selectedUser}
                            onChange={(val) => setSelectedUser(val)}
                          />
                        </div>

                        <div className="flex-[1] min-w-[120px]">
                          <Dropdown
                            placeholder="Role"
                            options={roleOptions}
                            selectedValue={selectedRole}
                            onChange={(val) => setSelectedRole(val)}
                          />
                        </div>
                      </div>

                      <div className="mt-12 flex w-full items-center justify-end gap-4">
                        <Button type="button" variant={ButtonVariants.Secondary} className="h-[48px] min-w-[160px] rounded-xl text-[17px]" onClick={handleCloseModal}>Cancel</Button>
                        <Button type="button" variant={ButtonVariants.Primary} className="h-[48px] min-w-[160px] rounded-xl text-[17px] shadow-md" onClick={handleInviteGuest} disabled={!selectedUser || isLoadingUsers}>
                          {isLoadingUsers ? "Inviting..." : "Invite"}
                        </Button>
                      </div>
                    </div>
                  )}

                  <button type="button" onClick={() => setIsModalOpen((prev) => !prev)} className="px-5 py-2 text-primary border border-primary/50 hover:border-primary hover:bg-primary/5 font-semibold text-sm rounded-xl transition-all cursor-pointer">
                    Invite guests
                  </button>
                </div>
              </div>

              <div className="">
                {pendingGuests.length === 0 && <p className="py-4 text-sm text-slate-400">No pending guests.</p>}
                {pendingGuests.map((guest) => (
                  <div key={guest.id} style={{ borderBottom: "2px solid #CCCCCC" }} className="flex items-center justify-between py-3.5 px-1">
                    <div className="flex items-center gap-4">
                      <div className="w-7 h-7 flex items-center justify-center text-primary flex-shrink-0">
                        <People />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-medium text-[15px]">{guest.name}</span>
                        {guest.invitedAt && (
                          <span className="text-xs text-slate-400">
                            Invited on: {new Date(guest.invitedAt).toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'short' })}
                          </span>
                        )}
                      </div>
                    </div>
                    <button type="button" onClick={() => handleRemoveGuest(guest)} className="p-1.5 text-gray-500 hover:text-red-500 transition-colors cursor-pointer">
                      <Trash className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {activeTab === "items" && (
  <div className="w-full max-w-3xl mt-10 space-y-10 text-left relative">
    
    {isItemModalOpen && (
      <div className="absolute top-0 z-50 w-[540px] rounded-[32px] border border-slate-100 bg-white p-10 text-left shadow-2xl" style={{ right: "0px" }}>
        <div className="flex items-start justify-between mb-8">
          <div className="flex items-start gap-4">
            <button 
              onClick={() => setIsItemModalOpen(false)} 
              className="flex h-7 w-7 items-center justify-center rounded-full border-2 text-xl font-bold leading-none transition focus:outline-none hover:bg-blue-50" style={{ color: "#4D8EF7", borderColor: "#4D8EF7" }}>
              +
            </button>
            <div>
              <h3 className="text-2xl font-bold text-[#1E2E52]">Add a new Item</h3>
              <p className="text-sm text-slate-500 mt-0.5">Add an item for the event</p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex gap-10">
          <RadioButton
            label="Required item"
            checked={newItemType === "required"}
            onChange={() => setNewItemType("required")}
          />
          <RadioButton
            label="Optional item"
            checked={newItemType === "optional"}
            onChange={() => setNewItemType("optional")}
          />
        </div>

        <div className="mt-8 space-y-6">
          <div className="space-y-2">
            <label className="block text-lg font-semibold text-zinc-700">Item name</label>
            <Input 
              placeholder="Type here" 
              value={newItemName} 
              onChange={(e) => setNewItemName(e.target.value)} 
              className="w-full h-14 rounded-2xl border-zinc-300 text-base"
            />
          </div>
          
          <div className="space-y-2 w-[45%]">
  <label className="block text-lg font-semibold text-zinc-700">Amount</label>
  <Input 
    type="text"
    inputMode="numeric"
    pattern="[0-9]*"
    placeholder="Type here" 
    value={newItemAmount} 
    onChange={(e) => {
      const onlyNumbers = e.target.value.replace(/[^0-9]/g, "");
      setNewItemAmount(onlyNumbers);
    }} 
    className="w-full h-14 rounded-2xl border-zinc-300 text-base"
  />
</div>
        </div>

        <div className="mt-10 flex w-full items-center justify-end gap-4">
          <Button 
            type="button" 
            variant={ButtonVariants.Secondary} 
            className="h-[54px] min-w-[140px] rounded-2xl text-xl font-medium border-zinc-300 text-blue-500 hover:bg-slate-50" 
            onClick={handleCloseItemModal}
          >
            Cancel
          </Button>
          
          <Button 
            type="button" 
            variant={ButtonVariants.Primary} 
            className="h-[54px] min-w-[140px] rounded-2xl text-xl font-medium shadow-sm bg-[#4D8EF7] text-white" 
            onClick={handleAddItem} 
            disabled={!newItemName || isLoadingItems}
          >
            {isLoadingItems ? "Adding..." : "Create"}
          </Button>
        </div>
      </div>
    )}

    <div className="flex items-center justify-between mb-4 w-full px-1">
      <div className="flex items-center gap-3 text-primary">
      </div>
      <button 
        type="button" 
        onClick={() => setIsItemModalOpen((prev) => !prev)} 
        className="px-5 py-2 text-primary border border-primary/50 hover:border-primary hover:bg-primary/5 font-semibold text-sm rounded-xl transition-all cursor-pointer"
      >
        Add Item
      </button>
    </div>
    <div className="space-y-10">
  <div>
    <div className="flex items-center gap-3 mb-4 text-primary">
      <ListIcon className="w-8 h-8" />
      <h4 className="text-xl font-bold text-slate-700 tracking-wide">
        Required Items
      </h4>
    </div>

    <div>
      {requiredItems.length === 0 && (
        <p className="py-4 text-sm text-slate-400">No required items.</p>
      )}
      {requiredItems.map((item, index) => (
        <div 
          key={item.id} 
          style={{ borderBottom: "2px solid #CCCCCC" }} 
          className="flex items-center justify-between py-3.5 px-1"
        >
          <div className="flex items-center gap-4">
            <div className="w-7 h-7 flex items-center justify-center rounded-full border-2 border-blue-500 text-blue-500 font-semibold text-sm flex-shrink-0">
              {index + 1}
            </div>
            <div>
              <span className="font-medium text-[15px]">{item.name}</span>
              {item.amount && (
                <span className="text-sm text-slate-500 ml-2">({item.amount})</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 w-[180px]">
              <Dropdown 
                options={guestOptions} 
                selectedValue={item.assignedGuestId || ""} 
                onChange={(val) => handleAssignItem(item.id, val)} 
              />
            </div>
            <button 
              type="button" 
              onClick={() => handleRemoveItem(item.id)} 
              className="p-1.5 text-gray-500 hover:text-red-500 transition-colors cursor-pointer"
            >
              <Trash className="w-5 h-5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>

  <div>
    <div className="flex items-center gap-3 mb-4 text-primary">
      <ListIcon className="w-8 h-8" />
      <h4 className="text-xl font-bold text-slate-700 tracking-wide">
        Optional Items
      </h4>
    </div>

    <div>
      {optionalItems.length === 0 && (
        <p className="py-4 text-sm text-slate-400">No optional items.</p>
      )}
      {optionalItems.map((item, index) => (
        <div 
          key={item.id} 
          style={{ borderBottom: "2px solid #CCCCCC" }} 
          className="flex items-center justify-between py-3.5 px-1"
        >
          <div className="flex items-center gap-4">
            <div className="w-7 h-7 flex items-center justify-center rounded-full border-2 border-blue-500 text-blue-500 font-semibold text-sm flex-shrink-0">
              {index + 1}
            </div>
            <div>
              <span className="font-medium text-[15px]">{item.name}</span>
              {item.amount && (
                <span className="text-sm text-slate-500 ml-2">({item.amount})</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 w-[180px]">
              <Dropdown 
                options={guestOptions} 
                selectedValue={item.assignedGuestId || ""} 
                onChange={(val) => handleAssignItem(item.id, val)} 
              />
            </div>
            <button 
              type="button" 
              onClick={() => handleRemoveItem(item.id)} 
              className="p-1.5 text-gray-500 hover:text-red-500 transition-colors cursor-pointer"
            >
              <Trash className="w-5 h-5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
</div>

  </div>
)}
      </main>
    </div>
  );
}