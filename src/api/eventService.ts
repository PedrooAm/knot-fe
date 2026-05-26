import { apiClient } from "./apiClient";

type CreateEventPayload = {
  title: string;
  description: string;
  date: string;
  location: string;
  isPrivate?: boolean;
  canGuestsInvite?: boolean;
};

type CreatedEventResponse = {
  id: string;
  Id?: string;
  _id?: string;
};

export const createEvent = async (
  eventData: CreateEventPayload
): Promise<CreatedEventResponse> => {
  return apiClient("/Event", {
    method: "POST",
    body: JSON.stringify({
      title: eventData.title,
      description: eventData.description,
      startDate: eventData.date,
      endDate: new Date(
        new Date(eventData.date).getTime() + 60 * 60 * 1000
      ).toISOString(),
      location: eventData.location,
      capacity: 1,
      pricePerPerson: 0,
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
