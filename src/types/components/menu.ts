import { events as EventType } from "@type/event"; 
import { eventParticipant } from "@type/eventParticipant";

export type MenuProps = {
  events: EventType[];
  participants: eventParticipant[];
  currentUserId: string;
  onTabChange?: (tabId: string) => void;
};