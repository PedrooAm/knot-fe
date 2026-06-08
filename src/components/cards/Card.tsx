"use client";

import React, { useEffect, useState } from "react";
import Location from "@icons/Location";
import Money from "@icons/Money";
import { CardProps } from "@type/components/card";
import Calendar from "@icons/Calendar";
import Person from "@icons/Person";
import Button from "@components/buttons/Button";
import { ButtonVariants } from "@type/components/button";
import { getParticipantsForEvent } from "@api/userService";
import Check from "@icons/Check";
import Close from "@icons/Close";

const Card: React.FC<CardProps> = ({ 
  id, 
<<<<<<< HEAD
=======
  participantEventId,
>>>>>>> 89ce43ed25b9775dda7f8a2278d5ea63ece5c65d
  title, 
  image, 
  location, 
  price, 
  date, 
  confirmedCount,
  isPending,
  onAccept,
  onDecline
}) => {
  const [liveHeadcount, setLiveHeadcount] = useState<number>(confirmedCount || 0);
  
  const [localIsPending, setLocalIsPending] = useState<boolean>(!!isPending);
  const [isHidden, setIsHidden] = useState<boolean>(false);
<<<<<<< HEAD
=======
  const [isUpdatingInvitation, setIsUpdatingInvitation] = useState<boolean>(false);
>>>>>>> 89ce43ed25b9775dda7f8a2278d5ea63ece5c65d

  useEffect(() => {
    setLocalIsPending(!!isPending);
  }, [isPending]);

  useEffect(() => {
    setLiveHeadcount(confirmedCount || 0);
  }, [confirmedCount]);

  useEffect(() => {
<<<<<<< HEAD
    if (!id || id === "undefined" || id === "") return;

    const fetchConfirmedCount = async () => {
      try {
        const participants = await getParticipantsForEvent(id);
=======
    const eventIdForParticipants = String(participantEventId || "").trim();
    if (!eventIdForParticipants || eventIdForParticipants === "undefined") return;

    const fetchConfirmedCount = async () => {
      try {
        const participants = await getParticipantsForEvent(eventIdForParticipants);
>>>>>>> 89ce43ed25b9775dda7f8a2278d5ea63ece5c65d
        
        if (participants && Array.isArray(participants)) {
          const totalConfirmed = participants.filter((p: any) => {
            return (
              p.hasAccepted === true || 
              p.HasAccepted === true || 
              p.hasAccepted === 1 || 
              p.HasAccepted === 1 ||
              String(p.hasAccepted).toLowerCase() === "true" ||
              String(p.HasAccepted).toLowerCase() === "true"
            );
          }).length;
          
<<<<<<< HEAD
          setLiveHeadcount(totalConfirmed);
        }
      } catch (err) {
        console.error(`[Card Error] Failed loading participants for event ${id}:`, err);
=======
          setLiveHeadcount(Math.max(totalConfirmed, confirmedCount || 0));
        }
      } catch (err) {
        console.error(`[Card Error] Failed loading participants for event ${eventIdForParticipants}:`, err);
>>>>>>> 89ce43ed25b9775dda7f8a2278d5ea63ece5c65d
      }
    };

    fetchConfirmedCount();
<<<<<<< HEAD
  }, [id]);

  const handleAcceptClick = async (e: React.MouseEvent) => {
    e.stopPropagation(); 
    if (id && onAccept) {
      setLocalIsPending(false);
      setLiveHeadcount((prev) => prev + 1);
      await onAccept(id);
=======
  }, [participantEventId, confirmedCount]);

  const handleAcceptClick = async (e: React.MouseEvent) => {
    e.stopPropagation(); 
    if (onAccept && !isUpdatingInvitation) {
      const previousHeadcount = liveHeadcount;
      setIsUpdatingInvitation(true);
      setLocalIsPending(false);
      setLiveHeadcount(previousHeadcount + 1);
      try {
        await onAccept(id || "");
      } catch (error) {
        console.error(`[Card Error] Failed accepting invitation for event ${id}:`, error);
      } finally {
        setIsUpdatingInvitation(false);
      }
>>>>>>> 89ce43ed25b9775dda7f8a2278d5ea63ece5c65d
    }
  };

  const handleDeclineClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
<<<<<<< HEAD
    if (id && onDecline) {
      setIsHidden(true);
      await onDecline(id);
=======
    if (onDecline && !isUpdatingInvitation) {
      setIsUpdatingInvitation(true);
      setIsHidden(true);
      try {
        await onDecline(id || "");
      } catch (error) {
        console.error(`[Card Error] Failed declining invitation for event ${id}:`, error);
      } finally {
        setIsUpdatingInvitation(false);
      }
>>>>>>> 89ce43ed25b9775dda7f8a2278d5ea63ece5c65d
    }
  };

  if (isHidden) return null;

  return (
    <div className="w-[319px] bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col hover:shadow-md transition-shadow relative">
      
      <div className="h-[210px] w-full overflow-hidden bg-slate-100 relative shrink-0 rounded-t-2xl">
        <img 
          src={image || "file.svg"} 
          alt={title} 
          className="w-full h-full object-cover rounded-t-2xl select-none"
          onError={(e) => { 
            const target = e.target as HTMLImageElement;
            if (target.src !== "file.svg") {
              target.src = "file.svg"; 
            }
          }}
        />
      </div>
      <div className="p-5 flex flex-col flex-grow justify-between gap-y-4">
        <div>
          <div className="flex justify-between items-center gap-x-2 mb-2">
            <h3 className="text-secondary font-bold text-xl leading-tight line-clamp-1 flex-1 min-w-0 pr-1">
              {title}
            </h3>
            
            {localIsPending && (
              <div className="flex gap-x-2 shrink-0">
                <Button 
                  variant={ButtonVariants.Accept}
                  onClick={handleAcceptClick}
<<<<<<< HEAD
=======
                  disabled={isUpdatingInvitation}
>>>>>>> 89ce43ed25b9775dda7f8a2278d5ea63ece5c65d
                  className="w-10 h-[26px] text-white flex items-center justify-center font-bold shadow-sm transition-colors border-none"
                  title="Accept invitation"
                >
                  <Check />
                </Button>
                <Button 
                  variant={ButtonVariants.Reject}
                  onClick={handleDeclineClick}
<<<<<<< HEAD
=======
                  disabled={isUpdatingInvitation}
>>>>>>> 89ce43ed25b9775dda7f8a2278d5ea63ece5c65d
                  className="w-10 h-[26px] text-white flex items-center justify-center font-bold shadow-md transition-colors border-none"
                  title="Decline invitation"
                >
                  <Close />
                </Button>
              </div>
            )}
          </div>
        
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-dark-blue text-sm my-1">
            <div className="flex items-center gap-x-2 min-w-0">
              <div className="w-4 h-4 flex items-center justify-center shrink-0 text-secondary"><Calendar /></div>
              <span className="truncate leading-none pt-[2px]">{date}</span>
            </div>
            
            <div className="flex items-center gap-x-2 min-w-0">
              <div className="w-4 h-4 flex items-center justify-center shrink-0 text-secondary"><Location /></div>
              <span className="truncate leading-none pt-[2px]">{location}</span>
            </div>

            <div className="flex items-center gap-x-2 min-w-0">
              <div className="w-4 h-4 flex items-center justify-center shrink-0 text-secondary"><Person /></div>
              <span className="truncate leading-none pt-[2px]">{liveHeadcount} confirmed</span>
            </div>

            <div className="flex items-center gap-x-2 min-w-0">
              <div className="w-4 h-4 flex items-center justify-center shrink-0 text-secondary"><Money /></div>
              <span className="truncate leading-none pt-[2px]">{price}€ per person</span>
            </div>
          </div>
        </div>
        <div className="pt-2 text-center shrink-0">
          <Button 
            variant={ButtonVariants.Tertiary} 
            className="!text-primary !hover:text-blue-700 text-sm font-semibold underline decoration-1 underline-offset-4 border-none bg-transparent p-0"
          >
            See details
          </Button>
        </div>
      </div>
    </div>
  );
};

<<<<<<< HEAD
export default Card;
=======
export default Card;
>>>>>>> 89ce43ed25b9775dda7f8a2278d5ea63ece5c65d
