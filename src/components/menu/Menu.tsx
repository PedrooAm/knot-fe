"use client";

import { useState, useMemo } from 'react';
import { MenuProps } from '@type/components/menu';

const EventTabs = ({ events, currentUserId, onTabChange }: MenuProps) => {
  const [activeTab, setActiveTab] = useState('all');

  const counts = useMemo(() => {
    const now = new Date();

    const enrichedEvents = events.map((event: any) => {
      const isCreator = event.creatorId === currentUserId || event.CreatorId === currentUserId;
      const manager = !!((event.isManager ?? event.IsManager) || isCreator);

      let accepted = false;
      if (manager) {
        accepted = true;
      } else if (event.hasAccepted !== undefined || event.HasAccepted !== undefined) {
        accepted = !!(event.hasAccepted ?? event.HasAccepted);
      } else {
        const titleLower = String(event.title || event.Title || "").toLowerCase();
        accepted = titleLower.includes("birthday");
      }

      return {
        ...event,
        hasAccepted: accepted,
        isManager: manager,
      };
    });

    const upcomingCount = enrichedEvents.filter(e => {
      const eDate = new Date(e.EndDate ?? (e.endDate ?? (e.startDate ?? e.StartDate)));
      return (e.hasAccepted || e.isManager) && eDate >= now;
    }).length;

    const pendingCount = enrichedEvents.filter(e => !e.hasAccepted && !e.isManager).length;
    const myEventsCount = enrichedEvents.filter(e => e.isManager).length;
    
    const pastCount = enrichedEvents.filter(e => {
      const eDate = new Date(e.EndDate ?? (e.endDate ?? (e.startDate ?? e.StartDate)));
      return eDate < now;
    }).length;

    return {
      all: enrichedEvents.length,
      upcoming: upcomingCount,
      pending: pendingCount,
      myEvents: myEventsCount,
      past: pastCount,
    };
  }, [events, currentUserId]);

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
    <nav className="flex items-center bg-offwhite w-fit border border-gray-200 rounded-[4px] overflow-hidden">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => handleTabClick(tab.id)}
          className={`px-4 py-2.5 text-sm font-bold transition-all whitespace-nowrap h-full ${
            activeTab === tab.id
              ? 'bg-primary rounded-[4px] text-white'
              : 'text-slate-600 hover:bg-gray-200'
          }`}
        >
          {tab.label}({tab.count})
        </button>
      ))}
    </nav>
  );
};

export default EventTabs;