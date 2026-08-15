"use client";

import { useRouter, usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { DashboardFilters } from "@/app/actions/dashboard";

const STATUS_OPTIONS = [
  { value: "", label: "Semua Status" },
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Lunas" },

];

interface FilterBarProps {
  currentFilters: DashboardFilters;
}

export default function FilterBar({ currentFilters }: FilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const [status, setStatus] = useState(currentFilters.status ?? "");
  const [dateFrom, setDateFrom] = useState(currentFilters.dateFrom ?? "");
  const [dateTo, setDateTo] = useState(currentFilters.dateTo ?? "");

  const isFiltered = !!(currentFilters.status || currentFilters.dateFrom || currentFilters.dateTo);

  function applyFilters() {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (dateFrom) params.set("from", dateFrom);
    if (dateTo) params.set("to", dateTo);
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  function resetFilters() {
    setStatus("");
    setDateFrom("");
    setDateTo("");
    startTransition(() => {
      router.push(pathname);
    });
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
      <div className="flex flex-wrap items-end gap-4">

        {/* Status filter */}
        <div className="flex flex-col gap-1.5 min-w-[180px]">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</label>
          <select
            value={status}
            onChange={e => setStatus(e.target.value)}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          >
            {STATUS_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {/* Date From */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Dari Tanggal</label>
          <input
            type="date"
            value={dateFrom}
            onChange={e => setDateFrom(e.target.value)}
            max={dateTo || undefined}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>

        {/* Date To */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Sampai Tanggal</label>
          <input
            type="date"
            value={dateTo}
            onChange={e => setDateTo(e.target.value)}
            min={dateFrom || undefined}
            className="px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 pb-0.5">
          <button
            onClick={applyFilters}
            disabled={isPending}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl transition-all disabled:opacity-60 shadow-md shadow-indigo-600/20"
          >
            {isPending ? (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
              </svg>
            )}
            Filter
          </button>

          {isFiltered && (
            <button
              onClick={resetFilters}
              disabled={isPending}
              className="flex items-center gap-2 px-4 py-2.5 text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 text-sm font-semibold rounded-xl transition-all"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Reset
            </button>
          )}
        </div>

        {/* Active filter badges */}
        {isFiltered && (
          <div className="flex flex-wrap gap-2 items-center ml-auto self-end pb-0.5">
            <span className="text-xs text-gray-500 font-medium">Filter aktif:</span>
            {currentFilters.status && (
              <span className="px-2.5 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-bold">
                {STATUS_OPTIONS.find(o => o.value === currentFilters.status)?.label}
              </span>
            )}
            {currentFilters.dateFrom && (
              <span className="px-2.5 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-bold">
                Dari: {currentFilters.dateFrom}
              </span>
            )}
            {currentFilters.dateTo && (
              <span className="px-2.5 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-bold">
                S/d: {currentFilters.dateTo}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
