"use client";

import React from "react";
import Location from "@icons/Location";
import Money from "@icons/Money";
import { CardProps } from "@type/components/card";
import Calendar from "@icons/Calendar";
import Person from "@icons/Person";
import Button from "@components/buttons/Button";
import { ButtonVariants } from "@type/components/button";

const Card: React.FC<CardProps> = ({ title, image, location, price, date, confirmedCount }) => {
  return (
    <div className="w-[319px] h-[354.12px] bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
      
      <div className="h-40 w-full overflow-hidden">
        <img 
          src={image} 
          alt={title} 
          className="w-full h-full object-cover"
          onError={(e) => { (e.target as HTMLImageElement).src = ''; }}
        />
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-secondary font-bold text-lg mb-3">{title}</h3>
        
        <div className="flex flex-col gap-y-2 text-slate-500 text-sm mb-4">
    
          <div className="flex items-center gap-2 text-slate-600">
            <Calendar />
            <span className="whitespace-nowrap">{date}</span>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Location />
              <span className="truncate">{location}</span>
            </div>
            <div className="flex items-center gap-2">
              <Person />
              <span className="whitespace-nowrap">{confirmedCount} confirmed</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Money />
            <span>{price}€ per person</span>
          </div>
        </div>

        <div className="mt-auto pt-2 border-t border-slate-50 text-center">
      
          <Button 
            variant={ButtonVariants.Tertiary} 
            className="!text-primary !hover:primary text-sm font-bold underline decoration-2 underline-offset-4 border-none bg-transparent"
          >
            See details
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Card;