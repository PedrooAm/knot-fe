"use client";

import React, { useState, useMemo } from 'react';
import type { events as EventType } from "@type/event";
import type { eventParticipant } from '@type/eventParticipant';
import { MenuProps } from '@type/components/menu';

const EventTabs = ({ events, participants, currentUserId, onTabChange }: MenuProps) => {
  const [activeTab, setActiveTab] = useState('all');

  const counts = useMemo(() => {
    const now = new Date();

    const enrichedEvents = events.map((event: EventType) => {
      const participantEntry = participants.find(
        (p: eventParticipant) => p.EventId === event.id && p.UserId === currentUserId
      );
      return {
        ...event,
        hasAccepted: !!participantEntry?.HasAccepted,
        isManager: !!participantEntry?.IsManager,
      };
    });

    return {
      all: enrichedEvents.length,
      upcoming: enrichedEvents.filter(e => e.hasAccepted && new Date(e.EndDate) >= now).length,
      pending: enrichedEvents.filter(e => !e.hasAccepted && !e.isManager).length,
      myEvents: enrichedEvents.filter(e => e.isManager).length,
      past: enrichedEvents.filter(e => new Date(e.EndDate) < now).length,
    };
  }, [events, participants, currentUserId]);

  const tabs = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'upcoming', label: 'Upcoming', count: counts.upcoming },
    { id: 'pending', label: 'Pending', count: counts.pending },
    { id: 'my-events', label: 'My Events', count: counts.myEvents },
    { id: 'past', label: 'Past', count: counts.past },
  ];

  const handleTabClick = (id: string) => {
    setActiveTab(id);
    if (onTabChange) onTabChange(id);
  };

  return (
    <nav className="flex items-center bg-[#F1F3F9] p-1 rounded-lg w-fit border border-gray-200">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => handleTabClick(tab.id)}
          className={`px-4 py-2 text-sm font-bold transition-all rounded-md whitespace-nowrap ${
            activeTab === tab.id
              ? 'bg-primary text-white shadow-md'
              : 'text-slate-600 hover:bg-gray-200'
          }`}
        >
          {tab.label} ({tab.count})
        </button>
      ))}
    </nav>
  );
};

export default EventTabs;