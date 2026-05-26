"use client";

import { useState, useMemo } from 'react';
import { MenuProps } from '@type/components/menu';

const EventTabs = ({ events, currentUserId, onTabChange }: MenuProps) => {
  const [activeTab, setActiveTab] = useState('all');

  const counts = useMemo(() => {
    const now = new Date();

    const enrichedEvents = events.map((event) => {
      const item = event as Record<string, unknown>;
      const currentId = String(currentUserId || "").toLowerCase().trim();
      const creatorId = String(
        item.creatorId || item.CreatorId || item.creatorUserId || item.CreatorUserId || ""
      ).toLowerCase().trim();
      const isCreator = creatorId !== "" && creatorId === currentId;
      const manager = readBoolean(
        item.isEventOwner ?? item.isDonoDoEvento ?? item.isManager ?? item.IsManager
      ) === true || isCreator;
      const accepted = manager || readBoolean(item.hasAccepted ?? item.HasAccepted) === true;

      return {
        ...event,
        hasAccepted: accepted,
        isManager: manager,
      };
    });

    const upcomingCount = enrichedEvents.filter(e => {
      const eDate = resolveEventDate(e);
      return (e.hasAccepted || e.isManager) && eDate >= now;
    }).length;

    const pendingCount = enrichedEvents.filter(e => !e.hasAccepted && !e.isManager).length;
    const myEventsCount = enrichedEvents.filter(e => e.isManager).length;
    
    const pastCount = enrichedEvents.filter(e => {
      const eDate = resolveEventDate(e);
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

function readBoolean(value: unknown): boolean | undefined {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  if (typeof value === "string") {
    const normalized = value.toLowerCase().trim();
    if (normalized === "true") return true;
    if (normalized === "false") return false;
  }

  return undefined;
}

function resolveEventDate(event: unknown): Date {
  const item = event as Record<string, unknown>;
  const raw = item.EndDate ?? item.endDate ?? item.startDate ?? item.StartDate;
  return raw ? new Date(raw as string | number | Date) : new Date();
}

export default EventTabs;
