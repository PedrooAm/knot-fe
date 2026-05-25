export type CardProps = {
    title: string;
    image: string;
    location: string;
    price: number;
    date: string;
    confirmedCount: number;
      id?: string;
      isPending?: boolean;
      onAccept?: (id: string) => void;
      onDecline?: (id: string) => void;
    
}
