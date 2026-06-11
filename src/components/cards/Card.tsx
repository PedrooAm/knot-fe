"use client";

import React, { useEffect, useState, useMemo } from "react";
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
  participantEventId,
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
  const [isUpdatingInvitation, setIsUpdatingInvitation] = useState<boolean>(false);

  const resolvedImageSrc = useMemo(() => {
    const fallbackImage = "/file.svg"; 
    if (!image) return fallbackImage;
    
    const cleanImageStr = String(image).trim();
    
    if (cleanImageStr === "string" || cleanImageStr.endsWith("/string") || cleanImageStr === "") {
      return fallbackImage;
    }
    
    return cleanImageStr;
  }, [image]);

  useEffect(() => {
    setLocalIsPending(!!isPending);
  }, [isPending]);

  useEffect(() => {
    setLiveHeadcount(confirmedCount || 0);
  }, [confirmedCount]);

  useEffect(() => {
    const eventIdForParticipants = String(participantEventId || "").trim();
    
    if (
      !eventIdForParticipants || 
      eventIdForParticipants === "undefined" || 
      eventIdForParticipants === "string" || 
      eventIdForParticipants.startsWith("local-")
    ) {
      return;
    }

    const fetchConfirmedCount = async () => {
      try {
        const participants = await getParticipantsForEvent(eventIdForParticipants);
        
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
          
          setLiveHeadcount(Math.max(totalConfirmed, confirmedCount || 0));
        }
      } catch (err) {
        console.error(`[Card Error] Failed loading participants for event ${eventIdForParticipants}:`, err);
      }
    };

    fetchConfirmedCount();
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
    }
  };

  const handleDeclineClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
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
    }
  };

  if (isHidden) return null;

  return (
    <div className="w-[319px] bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col hover:shadow-md transition-shadow relative">
      
      <div className="h-[210px] w-full overflow-hidden bg-slate-100 relative shrink-0 rounded-t-2xl">
        <img 
          src={resolvedImageSrc} 
          alt={title} 
          className="w-full h-full object-cover rounded-t-2xl select-none"
          onError={(e) => { 
            const target = e.target as HTMLImageElement;
            if (target.src !== "/file.svg") {
              target.src = "/file.svg"; 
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
                  disabled={isUpdatingInvitation}
                  className="w-10 h-[26px] text-white flex items-center justify-center font-bold shadow-sm transition-colors border-none"
                  title="Accept invitation"
                >
                  <Check />
                </Button>
                <Button 
                  variant={ButtonVariants.Reject}
                  onClick={handleDeclineClick}
                  disabled={isUpdatingInvitation}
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
            onClick={() => window.location.href = participantEventId ? `/details?eventId=${encodeURIComponent(participantEventId)}` : "/details"}
          >
            See details
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Card;