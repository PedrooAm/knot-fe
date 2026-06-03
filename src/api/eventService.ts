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
};

// Adicionado: Tipo para a resposta do evento vindo do servidor
export type EventDetailsResponse = {
  id: string;
  title: string;
  description: string;
  startDate: string; // O teu backend usa startDate em vez de date
  location: string;
  isPrivate: boolean;
  canGuestsInvite: boolean;
  capacity?: number;
  pricePerPerson?: number;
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

// Adicionado: Função para ir buscar um evento pelo ID
export const getEventById = async (id: string): Promise<EventDetailsResponse> => {
  return apiClient(`/Event/${id}`, {
    method: "GET",
  });
};

// Adicionado: Função para atualizar o evento (seguindo a mesma lógica do POST)
export const updateEvent = async (
  id: string,
  eventData: CreateEventPayload
): Promise<void> => {
  return apiClient(`/Event/${id}`, {
    method: "PUT", // Se o teu backend usar PATCH, altera aqui para "PATCH"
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