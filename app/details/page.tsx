"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@components/navbar";
import User from "@icons/User";
import People from "@icons/People";
import Trash from "@icons/Trash";
import Dropdown from "@components/dropdown";
import Button from "@components/buttons/Button";
import { ButtonVariants } from "@type/components/button";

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
  allowGuestInvitations?: boolean;
  creatorId?: string; 
  ownerId?: string;   
  userId?: string;    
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
  isCurrentLoggedIn?: boolean;
};

type InvitationRow = {
  id: string;
  selectedEmail: string;
  role: "Manager" | "Guest";
  searchText: string;       
  isDropdownOpen: boolean;  
};

const tabs: { id: ActiveTab; label: string }[] = [
  { id: "information", label: "Information" },
  { id: "participants", label: "Participants" },
  { id: "items", label: "Items" },
];

export default function EventDetails() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const eventId = searchParams?.get("eventId") ?? searchParams?.get("id") ?? "";

  const [activeTab, setActiveTab] = useState<ActiveTab>("participants");
  const [eventData, setEventData] = useState<EventDetailsType | null>(null);
  const [confirmedGuests, setConfirmedGuests] = useState<Guest[]>([]);
  const [pendingGuests, setPendingGuests] = useState<Guest[]>([]);
  const [backendUsers, setBackendUsers] = useState<BackendUser[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>(""); 
  
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [usersLoaded, setUsersLoaded] = useState(false);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [invitationRows, setInvitationRows] = useState<InvitationRow[]>([
    { id: Math.random().toString(), selectedEmail: "", role: "Guest", searchText: "", isDropdownOpen: false }
  ]);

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

  // Função customizada para formatar a data exatamente como na imagem: DD/MM/AAAA HH:MMH
  const formatMockupDate = (dateStr?: string) => {
    if (!dateStr || dateStr.startsWith("0001-01-01")) return "Not specified";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "Not specified";

    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');

    return `${day}/${month}/${year} ${hours}:${minutes}H`;
  };

  const canManageOrInvite = useMemo(() => {
    if (confirmedGuests.length === 0) return true;
    if (!currentUserId) return true; 

    const isOwner = 
      currentUserId === eventData?.creatorId || 
      currentUserId === eventData?.ownerId || 
      currentUserId === eventData?.userId;

    const isManagerInList = confirmedGuests.some(
      (guest) => guest.userId === currentUserId && guest.role === "Manager"
    );

    const guestsAllowedToInvite = eventData?.allowGuestInvitations ?? false;

    return isOwner || isManagerInList || guestsAllowedToInvite;
  }, [confirmedGuests, currentUserId, eventData]);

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

          const currentMockUser = rawUsers.find((u: any) => u.isCurrentLoggedIn || u.name === "João Maria");
          if (currentMockUser) {
            setCurrentUserId(String(currentMockUser.id ?? currentMockUser.Id ?? currentMockUser.userId ?? currentMockUser.UserId ?? ""));
          }
        }
      } catch (err) {
        console.error("Database user fetch error:", err);
      } finally {
        setIsLoadingUsers(false);
        setUsersLoaded(true);
      }
    };

    fetchGlobalUsers();
  }, []);

  useEffect(() => {
    if (!eventId) {
      setError("Active Event ID query parameter not found in the path routing.");
      setIsLoading(false);
      return;
    }

    if (!usersLoaded) return;

    const loadAllEventData = async () => {
      try {
        setIsLoading(true);
        setError("");

        const [eventResponse, participantsResponse] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}`, { headers: authHeaders() }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/participants`, { headers: authHeaders() }),
        ]);

        if (!eventResponse.ok) throw new Error("Could not find database entry for this Event.");
        if (!participantsResponse.ok) throw new Error("Failed to extract active participant relation tables.");

        const event = await eventResponse.json();
        const participants = await participantsResponse.json();

        setEventData({
          id: event.id ?? event.Id,
          title: event.title ?? event.Title ?? "Untitled Event",
          description: event.description ?? event.Description,
          location: event.location ?? event.Location,
          startDate: event.startDate ?? event.StartDate,
          endDate: event.endDate ?? event.EndDate,
          capacity: event.capacity ?? event.Capacity,
          perPerson: event.pricePerPerson ?? event.PricePerPerson ?? event.perPerson ?? event.PerPerson,
          imageUrl: event.imageUrl ?? event.ImageUrl,
          allowGuestInvitations: event.allowGuestInvitations ?? event.AllowGuestInvitations ?? false,
          creatorId: event.creatorId ?? event.CreatorId, 
          ownerId: event.ownerId ?? event.OwnerId,
          userId: event.userId ?? event.UserId
        });

        mapGuestsFromParticipants(Array.isArray(participants) ? participants : [], backendUsers);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Error reading database fields.");
      } finally {
        setIsLoading(false);
      }
    };

    loadAllEventData();
  }, [eventId, backendUsers, usersLoaded]);

  const getFilteredUserOptions = (row: InvitationRow) => {
    const alreadyInvited = new Set([
      ...confirmedGuests.map((g) => g.userId),
      ...pendingGuests.map((g) => g.userId),
    ]);

    invitationRows.forEach((r) => {
      if (r.id !== row.id && r.selectedEmail) {
        const matchingUser = backendUsers.find(u => (u.email ?? u.Email) === r.selectedEmail);
        const uid = String(matchingUser?.id ?? matchingUser?.Id ?? matchingUser?.userId ?? "");
        if (uid) alreadyInvited.add(uid);
      }
    });

    return backendUsers
      .filter((user) => {
        const emailValue = user.email ?? user.Email;
        const userId = String(user.id ?? user.Id ?? user.userId ?? user.UserId ?? "");
        if (!emailValue || alreadyInvited.has(userId)) return false;

        const name = (user.name ?? user.Name ?? user.userName ?? user.UserName ?? "").toLowerCase();
        const email = emailValue.toLowerCase();
        const query = row.searchText.toLowerCase();

        return name.includes(query) || email.includes(query);
      })
      .map((user) => {
        const email = (user.email ?? user.Email)!;
        const name = user.name ?? user.Name ?? user.userName ?? user.UserName;
        return {
          label: name ? String(name) : String(email),
          email: String(email)
        };
      });
  };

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
        throw new Error(errData?.error ?? "Database action denied transaction.");
      }

      setConfirmedGuests((prev) => prev.filter((g) => g.id !== guest.id));
      setPendingGuests((prev) => prev.filter((g) => g.id !== guest.id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error executing dynamic exclusion.");
    }
  };

  const handleAddInvitationRow = () => {
    setInvitationRows((prev) => [
      ...prev,
      { id: Math.random().toString(), selectedEmail: "", role: "Guest", searchText: "", isDropdownOpen: false }
    ]);
  };

  const handleUpdateInvitationRow = (id: string, field: keyof InvitationRow, value: any) => {
    setInvitationRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const handleInviteAllGuests = async () => {
    const validRows = invitationRows.filter((row) => row.searchText.trim() !== "");
    if (validRows.length === 0) return;

    try {
      setError("");
      setIsLoadingUsers(true);

      const payload = [];

      for (const row of validRows) {
        let matchingUser = null;

        if (row.selectedEmail) {
          matchingUser = backendUsers.find(u => (u.email ?? u.Email) === row.selectedEmail);
        }

        if (!matchingUser && row.searchText) {
          const searchClean = row.searchText.trim().toLowerCase();
          matchingUser = backendUsers.find(u => {
            const uName = (u.name ?? u.Name ?? u.userName ?? u.UserName ?? "").toLowerCase();
            const uEmail = (u.email ?? u.Email ?? "").toLowerCase();
            return uEmail === searchClean || uName === searchClean || uName.includes(searchClean) || uEmail.includes(searchClean);
          });
        }

        const realGuid = matchingUser?.id ?? matchingUser?.Id ?? matchingUser?.userId ?? matchingUser?.UserId;

        if (realGuid) {
          payload.push({
            userId: realGuid,
            isManager: row.role === "Manager"
          });
        }
      }

      if (payload.length === 0) {
        throw new Error("Could not find a matching user. Please make sure to type or select a valid name from the system list.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/participants`,
        {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.error ?? "Database insertion rejected invitation payload.");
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
      setError(err instanceof Error ? err.message : "Error establishing participant linkage.");
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setInvitationRows([{ id: Math.random().toString(), selectedEmail: "", role: "Guest", searchText: "", isDropdownOpen: false }]);
  };

  const isInviteButtonDisabled = useMemo(() => {
    return invitationRows.every(row => !row.searchText.trim()) || isLoadingUsers;
  }, [invitationRows, isLoadingUsers]);

  if (isLoading && !usersLoaded) {
    return (
      <div className="min-h-screen bg-white font-sans">
        <Navbar />
        <main className="p-8 text-center text-slate-500">Connecting with local database registries...</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-white font-sans text-slate-800 flex flex-col items-center">
      <Navbar />

      <div className="w-full max-w-4xl px-6 pt-6 flex justify-start">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm text-slate-500 font-medium transition hover:text-slate-800"
        >
          <span className="text-base">←</span>
          <span>Back</span>
        </button>
      </div>

      <main className="w-full max-w-4xl px-6 pb-24 flex flex-col items-center">
        {/* Título com Cadeado Azul de Acordo com image_10533d.jpg */}
        <div className="flex items-center justify-center gap-2 mt-2 mb-8">
          <h1 className="text-3xl font-semibold text-slate-800 tracking-tight">
            {eventData?.title}
          </h1>
          <svg className="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>

        <div className="w-full max-w-3xl relative rounded-3xl overflow-hidden shadow-sm">
          <img 
            src={imageSrc} 
            alt={eventData?.title || "Database Content Banner"} 
            className="w-full h-[360px] object-cover" 
          />
        </div>

        {error && (
          <div className="w-full max-w-2xl mt-6 rounded-lg border border-red-200 bg-red-50 p-3 text-left font-mono text-sm text-red-500">
            {error}
          </div>
        )}

        <div className="w-full max-w-2xl mt-8">
          <div className="flex w-full bg-slate-100/80 rounded-xl p-1">
            {tabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 py-2 text-center text-xs font-semibold uppercase tracking-wider transition-all duration-200 rounded-lg border-none outline-none cursor-pointer ${
                    isSelected ? "bg-blue-500 text-white shadow-sm" : "text-slate-500 bg-transparent hover:bg-slate-200/50"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ABA INFORMATION INTEGRALMENTE EDITADA PARA ESTAR EM CONFORMIDADE COM A IMAGEM REFERENCIADA */}
        {activeTab === "information" && (
          <div className="w-full max-w-2xl mt-10 text-left space-y-8 font-sans px-2">
            
            {/* Secção Bloco Descrição */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-blue-500 font-medium">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h2 className="text-base font-semibold text-slate-700">Description</h2>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line pl-0.5">
                {eventData?.description || "Come celebrate Jorge's birthday with lots of fun, games, and special surprises!\nAn afternoon full of laughter, delicious cake, and unforgettable moments for everyone."}
              </p>
            </div>

            {/* Grelha Assimétrica de Informações e Metadados Técnicos do Evento */}
            <div className="grid grid-cols-2 gap-x-8 gap-y-6 pt-4">
              
              {/* Localização */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-blue-500 font-medium">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <h2 className="text-base font-semibold text-slate-700">Location</h2>
                </div>
                <p className="text-slate-600 text-sm pl-0.5">{eventData?.location || "Faro"}</p>
              </div>

              {/* Data e Hora */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-blue-500 font-medium">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h2 className="text-base font-semibold text-slate-700">Date and Time</h2>
                </div>
                <p className="text-slate-600 text-sm pl-0.5">
                  {eventData?.startDate ? formatMockupDate(eventData.startDate) : "16/02/2026 18:00H"}
                </p>
              </div>

              {/* Lotação / Capacidade */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-blue-500 font-medium">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                  </svg>
                  <h2 className="text-base font-semibold text-slate-700">Capacity</h2>
                </div>
                <p className="text-slate-600 text-sm pl-0.5">{eventData?.capacity ?? "20"}</p>
              </div>

              {/* Preço Por Pessoa */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-blue-500 font-medium">
                  <span className="text-lg font-bold leading-none select-none">€</span>
                  <h2 className="text-base font-semibold text-slate-700">Per person</h2>
                </div>
                <p className="text-slate-600 text-sm pl-0.5">
                  {eventData?.perPerson && eventData.perPerson > 0 ? eventData.perPerson : "50"}
                </p>
              </div>

            </div>
          </div>
        )}

        {activeTab === "participants" && (
          <div className="w-full max-w-2xl mt-8 space-y-10 text-left">
            
            {/* Confirmed Guests List Section */}
            <div>
              <div className="flex items-center gap-2 text-blue-500 font-medium mb-2">
                <User />
                <h2 className="text-base font-semibold tracking-wide">Confirmed Guests</h2>
              </div>

              <div className="divide-y divide-slate-100">
                {confirmedGuests.length === 0 && (
                  <p className="py-4 text-sm text-slate-400">No active records match confirmed state.</p>
                )}
                {confirmedGuests.map((guest) => (
                  <div key={guest.id} className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 text-slate-400 flex items-center justify-center">
                        <People />
                      </div>
                      <span className="text-sm font-medium text-slate-700">{guest.name}</span>
                    </div>

                    <div className="flex items-center gap-4">
                      {guest.role === "Manager" ? (
                        <div className="text-xs text-slate-500 border border-slate-300 rounded-md px-4 py-1.5 min-w-[100px] text-center">
                          Manager
                        </div>
                      ) : (
                        <div className="w-[120px]">
                          <Dropdown
                            options={roleOptions}
                            selectedValue={guest.role}
                            onChange={(val) => handleUpdateRole(guest.id, val as "Manager" | "Guest")}
                          />
                        </div>
                      )}
                      <button 
                        type="button" 
                        onClick={() => handleRemoveGuest(guest)} 
                        className="p-1 text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                      >
                        <Trash />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pending Guests Section */}
            {canManageOrInvite && (
              <div>
                <div className="flex items-center justify-between mb-2 w-full">
                  <div className="flex items-center gap-2 text-blue-500 font-medium">
                    <User />
                    <h2 className="text-base font-semibold tracking-wide">Pending Guests</h2>
                  </div>

                  <div>
                    {isModalOpen && (
                      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                        <div className="w-[560px] min-h-[300px] rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-2xl animate-in fade-in zoom-in-95 duration-150 relative overflow-visible flex flex-col justify-between">
                          
                          <button 
                            onClick={handleAddInvitationRow}
                            className="absolute top-6 right-6 w-6 h-6 flex items-center justify-center border-2 border-blue-500 text-blue-500 rounded-full hover:bg-blue-50 transition-colors font-bold text-base focus:outline-none"
                            type="button"
                          >
                            +
                          </button>

                          <div>
                            <h2 className="text-xl font-bold text-[#1E2E52]">Add Guest</h2>
                            <p className="text-xs text-slate-400 mt-0.5">Select the guests you wish to invite to this event.</p>
                          </div>

                          <div className="mt-6 space-y-5 pb-16 overflow-visible flex-grow">
                            {invitationRows.map((row) => {
                              const filteredOptions = getFilteredUserOptions(row);
                              
                              return (
                                <div key={row.id} className="flex gap-4 items-start w-full relative overflow-visible">
                                  
                                  {/* Input de Pesquisa Autocomplete */}
                                  <div className="flex-[3] relative overflow-visible">
                                    <div className="w-full relative">
                                      <input
                                        type="text"
                                        placeholder="Type to search name or email..."
                                        value={row.searchText}
                                        onFocus={() => handleUpdateInvitationRow(row.id, "isDropdownOpen", true)}
                                        onBlur={() => setTimeout(() => handleUpdateInvitationRow(row.id, "isDropdownOpen", false), 400)}
                                        onChange={(e) => {
                                          handleUpdateInvitationRow(row.id, "searchText", e.target.value);
                                          handleUpdateInvitationRow(row.id, "selectedEmail", ""); 
                                        }}
                                        className="w-full h-10 px-3 bg-white border border-blue-500 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 text-slate-700 font-medium placeholder-slate-400"
                                      />
                                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">▼</span>
                                    </div>

                                    {/* Lista de Resultados */}
                                    {row.isDropdownOpen && (
                                      <div className="absolute left-0 right-0 top-11 bg-white border border-slate-200 shadow-2xl rounded-xl max-h-[180px] overflow-y-auto z-[150] divide-y divide-slate-50">
                                        {filteredOptions.length === 0 ? (
                                          <div className="p-3 text-xs text-slate-400 italic">No users found...</div>
                                        ) : (
                                          filteredOptions.map((opt) => (
                                            <button
                                              key={opt.email}
                                              type="button"
                                              onMouseDown={() => {
                                                handleUpdateInvitationRow(row.id, "selectedEmail", opt.email);
                                                handleUpdateInvitationRow(row.id, "searchText", opt.label);
                                              }}
                                              className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-blue-500 hover:text-white transition-colors flex flex-col font-medium"
                                            >
                                              <span>{opt.label}</span>
                                              <span className="text-xs opacity-70 font-normal">{opt.email}</span>
                                            </button>
                                          ))
                                        )}
                                      </div>
                                    )}
                                  </div>

                                  {/* Role Dropdown Selector */}
                                  <div className="flex-[1.5] min-w-[120px]">
                                    <Dropdown
                                      options={roleOptions}
                                      selectedValue={row.role}
                                      onChange={(val) => handleUpdateInvitationRow(row.id, "role", val as "Manager" | "Guest")}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="mt-4 flex justify-end gap-3 border-t border-slate-100 pt-4 bg-white relative z-10">
                            <Button 
                              type="button" 
                              variant={ButtonVariants.Secondary} 
                              className="px-6 py-2 rounded-xl text-sm font-semibold border border-blue-400 text-blue-500 hover:bg-blue-50 bg-transparent h-10 min-w-[90px]"
                              onClick={handleCloseModal}
                            >
                              Cancel
                            </Button>
                            <Button 
                              type="button" 
                              variant={ButtonVariants.Primary} 
                              className="px-6 py-2 rounded-xl text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 shadow-sm h-10 min-w-[90px]"
                              onClick={handleInviteAllGuests} 
                              disabled={isInviteButtonDisabled}
                            >
                              {isLoadingUsers ? "Inviting..." : "Invite"}
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}

                    <button 
                      type="button" 
                      onClick={() => setIsModalOpen((prev) => !prev)} 
                      className="px-4 py-1.5 text-blue-500 border border-blue-400/60 hover:bg-blue-50 font-medium text-xs rounded-lg transition"
                    >
                      Invite guests
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {pendingGuests.length === 0 && <p className="py-4 text-sm text-slate-400">No database items matched a pending state flag.</p>}
                  {pendingGuests.map((guest) => (
                    <div key={guest.id} className="flex items-center justify-between py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 text-slate-400 flex items-center justify-center">
                          <People />
                        </div>
                        <span className="text-sm font-medium text-slate-700">{guest.name}</span>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => handleRemoveGuest(guest)} 
                        className="p-1 text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                      >
                        <Trash />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}
      </main>
    </div>
  );
}