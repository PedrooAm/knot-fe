import { apiClient } from "./apiClient";

export type EventPayload = {
  title: string;
  description: string;
  location: string;
  startDate: string;
  endDate: string;
  capacity?: number | null;
  pricePerPerson?: number;
  isPrivate?: boolean;
  canGuestsInvite?: boolean;
  CreatorUserId?: string;
};

type CreatedEventResponse = {
  id: string;
  Id?: string;
  _id?: string;
};

export type EventDetailsResponse = {
  id: string;
  title: string;
  description: string;
  location: string;
  startDate: string;
  endDate: string;
  imageUrl?: string;
  capacity?: number | null;
  pricePerPerson?: number | null;
  isPrivate: boolean;
  canGuestsInvite: boolean;
};

export const createEvent = async (
  eventData: EventPayload
): Promise<CreatedEventResponse> => {
  return apiClient("/Event", {
    method: "POST",
    body: JSON.stringify({
      CreatorUserId: eventData.CreatorUserId ?? null, 
      imageUrl: null,
      title: eventData.title,
      description: eventData.description,
      location: eventData.location,
      startDate: eventData.startDate,
      endDate: eventData.endDate,
      capacity: eventData.capacity ?? null,
      pricePerPerson: eventData.pricePerPerson ?? 0,
      isPrivate: eventData.isPrivate ?? false,
      canGuestsInvite: eventData.canGuestsInvite ?? false,
    }),
  });
};

export const getEventById = async (
  id: string
): Promise<EventDetailsResponse> => {
  return apiClient(`/Event/${id}`, {
    method: "GET",
  });
};

export const updateEvent = async (
  id: string,
  eventData: EventPayload
): Promise<void> => {
  return apiClient(`/Event/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      title: eventData.title,
      description: eventData.description,
      location: eventData.location,
      startDate: eventData.startDate,
      endDate: eventData.endDate,
      capacity: eventData.capacity ?? null,
      pricePerPerson: eventData.pricePerPerson ?? 0,
      isPrivate: eventData.isPrivate ?? false,
      canGuestsInvite: eventData.canGuestsInvite ?? false,
    }),
  });
};

export const uploadEventImage = async (eventId: string, imageFile: File) => {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const formData = new FormData();
  formData.append("image", imageFile);

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/Event/${eventId}/image`,
    {
      method: "POST",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: formData,
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const errorMessage =
      errorData.error ||
      errorData.errors ||
      errorData.title ||
      `Error: ${response.status}`;

    throw new Error(errorMessage);
  }

  return response.json();
};