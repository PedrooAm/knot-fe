"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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
};

type ActiveTab = "information" | "participants" | "items";

type EventDetailsType = {
  id: string;
  title: string;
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
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [usersLoaded, setUsersLoaded] = useState(false);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState("");
  const [selectedRole, setSelectedRole] = useState("Guest");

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

  const mapGuestsFromParticipants = (
    participants: any[],
    globalUsers: BackendUser[]
  ) => {
    const seenUserIds = new Set<string>();
    const mappedGuests: Guest[] = [];

    participants.forEach((p: any) => {
      const userId = String(
        p.userId ?? p.UserId ?? p.user?.id ?? p.User?.Id ?? ""
      );
      const participantId = String(
        p.id ?? p.Id ?? p.participantId ?? p.ParticipantId ?? userId
      );

      if (userId && seenUserIds.has(userId)) return;
      if (userId) seenUserIds.add(userId);

      let resolvedName =
        p.name ??
        p.Name ??
        p.userName ??
        p.UserName ??
        p.user?.name ??
        p.User?.Name;

      if (!resolvedName || resolvedName === "Unknown") {
        const foundGlobalUser = globalUsers.find(
          (u) => String(u.id ?? u.Id ?? u.userId ?? u.UserId) === userId
        );
        if (foundGlobalUser) {
          resolvedName =
            foundGlobalUser.name ??
            foundGlobalUser.Name ??
            foundGlobalUser.userName ??
            foundGlobalUser.UserName;
        }
      }

      mappedGuests.push({
        id: participantId,
        userId,
        name: resolvedName ?? p.email ?? p.Email ?? "Unknown",
        role: p.isManager ?? p.IsManager ? "Manager" : "Guest",
        status:
          (p.hasAccepted ?? p.HasAccepted) === true ? "confirmed" : "pending",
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
          const rawUsers = Array.isArray(data)
            ? data
            : data.value ?? data.items ?? data.data ?? [];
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

    const loadEventData = async () => {
      try {
        setIsLoading(true);
        setError("");

        const [eventResponse, participantsResponse] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}`, {
            headers: authHeaders(),
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/participants`, {
            headers: authHeaders(),
          }),
        ]);

        if (!eventResponse.ok) throw new Error("Erro ao carregar evento");
        if (!participantsResponse.ok) {
          throw new Error("Erro ao carregar participantes");
        }

        const event = await eventResponse.json();
        const participants = await participantsResponse.json();

        setEventData({
          id: event.id ?? event.Id,
          title: event.title ?? event.Title,
          imageUrl: event.imageUrl ?? event.ImageUrl,
        });

        mapGuestsFromParticipants(
          Array.isArray(participants) ? participants : [],
          backendUsers
        );
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Erro ao carregar dados");
      } finally {
        setIsLoading(false);
      }
    };

    loadEventData();
  }, [eventId, backendUsers, usersLoaded]);

  useEffect(() => {
    if (backendUsers.length > 0 && !selectedUser) {
      const firstUser = backendUsers[0];
      const defaultEmail = firstUser.email ?? firstUser.Email;
      if (defaultEmail) setSelectedUser(String(defaultEmail));
    }
  }, [backendUsers, selectedUser]);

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

  const imageSrc = useMemo(() => {
    if (!eventData?.imageUrl) return "/file.svg";
    const raw = eventData.imageUrl;
    if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
    return `http://localhost:5241${raw}`;
  }, [eventData?.imageUrl]);

  const handleUpdateRole = (guestId: string, newRole: "Manager" | "Guest") => {
    setConfirmedGuests((prev) =>
      prev.map((guest) =>
        guest.id === guestId ? { ...guest, role: newRole } : guest
      )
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
        throw new Error(
          errData?.error ??
            `Erro ${response.status}: Não foi possível remover o participante.`
        );
      }

      setConfirmedGuests((prev) => prev.filter((g) => g.id !== guest.id));
      setPendingGuests((prev) => prev.filter((g) => g.id !== guest.id));
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Erro ao remover convidado"
      );
    }
  };

  const handleInviteGuest = async () => {
    if (!selectedUser) return;

    try {
      setError("");
      setIsLoadingUsers(true);

      const userResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/User/email/${encodeURIComponent(
          selectedUser
        )}`,
        { headers: authHeaders() }
      );

      if (!userResponse.ok) {
        throw new Error("We were unable to resolve the user ID via email.");
      }

      const userData = await userResponse.json();
      const realGuid =
        userData.id ?? userData.Id ?? userData.userId ?? userData.UserId;

      if (!realGuid) {
        throw new Error("The server did not return a valid ID for this email.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/participants`,
        {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify([
            { userId: realGuid, isManager: selectedRole === "Manager" },
          ]),
        }
      );

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(
          errData?.error ??
            `Erro ${response.status}: Failed to invite participant.`
        );
      }

      const participantsResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/participants`,
        { headers: authHeaders() }
      );

      if (participantsResponse.ok) {
        const participants = await participantsResponse.json();
        mapGuestsFromParticipants(
          Array.isArray(participants) ? participants : [],
          backendUsers
        );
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

    if (backendUsers.length > 0) {
      const first = backendUsers[0];
      setSelectedUser(String(first.email ?? first.Email ?? ""));
    } else {
      setSelectedUser("");
    }
  };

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
        <h1 className="text-center text-4xl font-semibold">
          {eventData?.title}
        </h1>

        <div className="mx-auto mt-4 h-1 w-20 rounded-full bg-tertiary"></div>

        {error && (
          <div className="w-full max-w-3xl mt-6 whitespace-pre-line rounded-lg border border-red-200 bg-red-50 p-3 text-left font-mono text-sm text-red-500">
            {error}
          </div>
        )}

        <div className="mt-16 w-full max-w-3xl">
          <img
            src={imageSrc}
            alt={eventData?.title}
            className="w-full h-[380px] object-cover rounded-2xl"
          />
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
                    isSelected
                      ? "bg-primary text-white shadow-sm"
                      : "text-secondary bg-transparent hover:bg-grey/20"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {activeTab === "participants" && (
          <div className="w-full max-w-3xl mt-10 space-y-10 text-left">
            <div>
              <div className="flex items-center gap-3 text-primary mb-4">
                <User className="w-8 h-8 text-primary" />
                <h2 className="text-xl font-bold tracking-wide">
                  Confirmed Guests
                </h2>
              </div>

              <div className="border-t border-b border-slate-300 divide-y divide-slate-300">
                {confirmedGuests.length === 0 && (
                  <p className="py-4 text-sm text-slate-400">
                    No confirmed guests yet.
                  </p>
                )}

                {confirmedGuests.map((guest) => (
                  <div
                    key={guest.id}
                    style={{ borderBottom: "2px solid #CCCCCC" }}
                    className="flex items-center justify-between py-3.5 px-1"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-7 h-7 flex items-center justify-center text-primary flex-shrink-0">
                        <People />
                      </div>
                      <span className="font-medium text-[15px]">
                        {guest.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-4">
                      {guest.role === "Manager" ? (
                        <div className="w-[140px] h-10 flex items-center px-[11px] text-sm text-secondary border-2 border-secondary rounded-[7px] bg-white font-medium">
                          Manager
                        </div>
                      ) : (
                        <div className="flex items-center gap-3 w-[140px]">
                          <Dropdown
                            options={roleOptions}
                            selectedValue={guest.role}
                            onChange={(val) =>
                              handleUpdateRole(
                                guest.id,
                                val as "Manager" | "Guest"
                              )
                            }
                          />
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemoveGuest(guest)}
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
              <div className="flex items-center justify-between mb-4 w-full px-1">
                <div className="flex items-center gap-3 text-primary">
                  <User className="w-8 h-8 text-primary" />
                  <h2 className="text-xl font-bold tracking-wide">
                    Pending Guests
                  </h2>
                </div>

                <div className="relative inline-block text-left">
                  {isModalOpen && (
                    <div
                      className="absolute top-0 z-50 w-[680px] rounded-3xl border border-slate-200 bg-white p-8 text-left shadow-xl"
                      style={{ right: "0px" }}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h2 className="text-2xl font-semibold text-slate-800">
                            Add Guest
                          </h2>
                          <p className="mt-1 text-xs text-slate-400">
                            Select the guests you wish to invite to this event.
                          </p>
                        </div>

                        <button
                       onClick={handleCloseModal}
  className="flex h-7 w-7 items-center justify-center rounded-full border-2 text-xl font-bold leading-none transition focus:outline-none hover:bg-blue-50"
  style={{ color: "#4D8EF7", borderColor: "#4D8EF7" }}
>
                          +
                        </button>
                      </div>

                      <div className="mt-6 flex gap-4">
                        <div className="flex-1">
                          {userOptions.length === 0 ? (
                            <p className="p-3 text-xs text-slate-400">
                              No users available.
                            </p>
                          ) : (
                            <Dropdown
                              placeholder="Select a guest"
                              options={userOptions}
                              selectedValue={selectedUser}
                              onChange={(val) => setSelectedUser(val)}
                            />
                          )}
                        </div>

                        <div className="w-36">
                          <Dropdown
                            placeholder="Role"
                            options={roleOptions}
                            selectedValue={selectedRole}
                            onChange={(val) => setSelectedRole(val)}
                          />
                        </div>
                      </div>

                      <div className="mt-12 flex w-full items-center justify-end gap-4">
                        <Button
                          type="button"
                          variant={ButtonVariants.Secondary}
                          className="h-[48px] min-w-[160px] rounded-xl text-[17px]"
                          onClick={handleCloseModal}
                        >
                          Cancel
                        </Button>

                        <Button
                          type="button"
                          variant={ButtonVariants.Primary}
                          className="h-[48px] min-w-[160px] rounded-xl text-[17px] shadow-md"
                          onClick={handleInviteGuest}
                          disabled={!selectedUser || isLoadingUsers}
                        >
                          {isLoadingUsers ? "Inviting..." : "Invite"}
                        </Button>
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsModalOpen((prev) => !prev)}
                    className="px-5 py-2 text-primary border border-primary/50 hover:border-primary hover:bg-primary/5 font-semibold text-sm rounded-xl transition-all cursor-pointer"
                  >
                    Invite guests
                  </button>
                </div>
              </div>

              <div className="border-t border-b border-slate-300 divide-y divide-slate-300">
                {pendingGuests.length === 0 && (
                  <p className="py-4 text-sm text-slate-400">
                    No pending guests.
                  </p>
                )}

                {pendingGuests.map((guest) => (
                  <div
                    key={guest.id}
                    style={{ borderBottom: "2px solid #CCCCCC" }}
                    className="flex items-center justify-between py-3.5 px-1"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-7 h-7 flex items-center justify-center text-primary flex-shrink-0">
                        <People />
                      </div>
                      <span className="font-medium text-[15px]">
                        {guest.name}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveGuest(guest)}
                      className="p-1.5 text-gray-500 hover:text-red-500 transition-colors cursor-pointer"
                    >
                      <Trash className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "information" && (
          <div className="w-full max-w-3xl mt-12 text-left text-slate-500 font-mono text-sm">
            No information available.
          </div>
        )}

        {activeTab === "items" && (
          <div className="w-full max-w-3xl mt-12 text-left text-slate-500 font-mono text-sm">
            No items added yet.
          </div>
        )}
      </main>
    </div>
  );
}