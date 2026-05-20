export type  events = {
    id: string;
    title: string;
    description: string;
    location: string;
    StartDate: Date;
    EndDate: Date;
    Capacity: number;
    PricePerPerson: number;
    IsPrivate: boolean;
    CanGuestsInvite: boolean;

}
export default events;