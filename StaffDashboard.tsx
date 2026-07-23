/**
 * CalendarView - Interactive Calendar & Movement Plan Viewer
 */

import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Bus,
  CheckCircle2,
  AlertCircle,
  Bell,
  ChevronLeft,
  ChevronRight,
  Filter,
  ShieldAlert
} from 'lucide-react';
import { store } from '../../services/store';
import { CalendarEvent } from '../../types';

export const CalendarView: React.FC = () => {
  const state = store.getState();
  const participant = state.currentUser;
  const events = state.calendarEvents;

  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(events[0] || null);
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const filteredEvents = events.filter((e) => {
    if (filterCategory === 'all') return true;
    return e.category === filterCategory;
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Header */}
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-emerald-600" />
            <h2 className="font-extrabold text-xl text-slate-900">Calendar & Approved Movement Plans</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Displaying approved passes, employment rosters, medical appointments, and curfew confinement windows.
          </p>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
          <Filter className="w-4 h-4 text-slate-500 ml-2" />
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="bg-transparent text-xs font-bold text-slate-700 outline-none cursor-pointer pr-2"
          >
            <option value="all">All Event Categories</option>
            <option value="employment">Employment & Roster</option>
            <option value="rehabilitation">Rehabilitation & Health</option>
            <option value="curfew">Curfew Confinement</option>
            <option value="reporting">Corrections Reporting</option>
          </select>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Events List View */}
        <div className="md:col-span-2 space-y-3">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <span>Scheduled Events & Movement Windows</span>
            <span className="text-xs bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
              {filteredEvents.length} events
            </span>
          </h3>

          <div className="space-y-3">
            {filteredEvents.map((event) => {
              const isSelected = selectedEvent?.id === event.id;
              return (
                <div
                  key={event.id}
                  onClick={() => setSelectedEvent(event)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-emerald-950 text-white border-emerald-500 shadow-lg'
                      : 'bg-white hover:bg-slate-50 text-slate-900 border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          isSelected
                            ? 'bg-emerald-500 text-slate-950 font-black'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {event.category.replace('_', ' ')}
                      </span>
                      <h4 className="font-bold text-base mt-1.5">{event.title}</h4>
                      <div className={`text-xs mt-1 flex items-center gap-1.5 ${isSelected ? 'text-slate-300' : 'text-slate-600'}`}>
                        <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>{event.locationName} ({event.locationAddress})</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className={`text-xs font-bold ${isSelected ? 'text-emerald-300' : 'text-slate-900'}`}>
                        {new Date(event.startTime).toLocaleDateString('en-AU', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </div>
                      <div className={`text-xs ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                        {new Date(event.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Event Movement Plan Detail */}
        <div>
          {selectedEvent ? (
            <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 space-y-4 sticky top-20 shadow-xl">
              <div className="border-b border-slate-800 pb-3">
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold uppercase px-2.5 py-1 rounded-full border border-emerald-500/30">
                  Approved Movement Plan Detail
                </span>
                <h3 className="font-extrabold text-lg text-white mt-2">{selectedEvent.title}</h3>
                <p className="text-xs text-slate-400 mt-1">{selectedEvent.locationAddress}</p>
              </div>

              <div className="space-y-3 text-xs">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Earliest Approved Departure:</span>
                    <strong className="text-emerald-400 text-sm">
                      {selectedEvent.earliestDepartureTime !== 'N/A'
                        ? new Date(selectedEvent.earliestDepartureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : 'N/A'}
                    </strong>
                  </div>

                  <div className="flex items-center justify-between text-slate-300">
                    <span>Required Arrival Window:</span>
                    <strong className="text-white">{selectedEvent.requiredArrivalWindow}</strong>
                  </div>

                  <div className="flex items-center justify-between text-slate-300">
                    <span>Approved Appointment Period:</span>
                    <strong className="text-white">
                      {new Date(selectedEvent.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(selectedEvent.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </strong>
                  </div>

                  <div className="flex items-center justify-between text-slate-300 pt-1 border-t border-slate-800">
                    <span>Required Return to Residence:</span>
                    <strong className="text-amber-400 text-sm">
                      {selectedEvent.requiredReturnTime !== 'N/A' && selectedEvent.requiredReturnTime.includes('T')
                        ? new Date(selectedEvent.requiredReturnTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        : selectedEvent.requiredReturnTime}
                    </strong>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="font-bold text-slate-300">Approved Transport Method:</span>
                  <div className="bg-slate-800 p-2 rounded-lg text-slate-200 flex items-center gap-2">
                    <Bus className="w-4 h-4 text-emerald-400" />
                    <span>{selectedEvent.transportMethod}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="font-bold text-slate-300">Conditions of Approval:</span>
                  <ul className="list-disc list-inside space-y-1 text-slate-400 text-[11px]">
                    {selectedEvent.conditions.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-slate-200 text-[11px]">
                    <Bell className="w-3.5 h-3.5 text-sky-400" />
                    <span>Automated Reminders</span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Notifications scheduled for 24h before, 2h before, departure time, and required return.
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
              Select an event to view its detailed movement plan.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
