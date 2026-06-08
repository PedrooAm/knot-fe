export type CardProps = {
    title: string;
    image: string;
    location: string;
    price: number;
    date: string;
    confirmedCount: number;
      id?: string;
      participantEventId?: string;
      isPending?: boolean;
      onAccept?: (id: string) => void | Promise<void>;
      onDecline?: (id: string) => void | Promise<void>;
    
}
