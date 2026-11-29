import React, { useState } from 'react';
import { LocateFixed, MapPin, Search, X, Loader2, AlertCircle } from 'lucide-react';
import type { CityLocation } from '../types/breathewise';
import { PRESET_CITIES } from '../utils/aqi';
import { reverseGeocode, searchCities } from '../services/api';
import { useEscapeKey, useFocusTrap } from '../utils/a11y';

interface LocationModalProps {
  isOpen: boolean;
  currentLocation: CityLocation | null;
  onSelectLocation: (loc: CityLocation) => void;
  onClose: () => void;
  allowClose?: boolean;
}

export function LocationModal({
  isOpen,
  currentLocation,
  onSelectLocation,
  onClose,
  allowClose = true,
}: LocationModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityLocation[]>([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEscapeKey(onClose, isOpen && allowClose);
  const modalRef = useFocusTrap<HTMLDivElement>(isOpen);

  if (!isOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setError('Enter at least 2 characters to search for a city.');
      return;
    }
    setSearching(true);
    setError(null);
    setHasSearched(true);
    try {
      const found = await searchCities(trimmed);
      setResults(found);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to search cities.');
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleUseBrowserLocation = () => {
    if (!('geolocation' in navigator)) {
      setError('Location services are not supported in this browser. Please search or pick a city below.');
      return;
    }
    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const loc = await reverseGeocode(position.coords.latitude, position.coords.longitude);
          onSelectLocation(loc);
          onClose();
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Could not resolve your coordinates.');
        } finally {
          setLocating(false);
        }
      },
      (geoErr) => {
        setLocating(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setError('Location permission was declined. You can search for any city manually below.');
        } else {
          setError('Could not determine your GPS position. Please select a city manually.');
        }
      },
      { timeout: 10000, maximumAge: 300000 }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-modal-title"
    >
      <div
        ref={modalRef}
        className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden focus:outline-none"
        tabIndex={-1}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 id="location-modal-title" className="text-lg font-semibold text-slate-900">
              Select Your City
            </h2>
            <p className="text-sm text-slate-500">
              Live air quality and weather are fetched from Open-Meteo for your chosen coordinates.
            </p>
          </div>
          {allowClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              aria-label="Close location dialog"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleUseBrowserLocation}
              disabled={locating}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-2.5 text-sm font-medium text-teal-800 hover:bg-teal-100/80 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              {locating ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LocateFixed className="h-4 w-4" aria-hidden="true" />
              )}
              {locating ? 'Detecting Location...' : 'Use Current Location'}
            </button>

            <form onSubmit={handleSearch} className="flex flex-1 gap-2" role="search" aria-label="City search form">
              <div className="relative flex-1">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                />
                <label htmlFor="city-search" className="sr-only">
                  Search city name
                </label>
                <input
                  id="city-search"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search city (e.g. Delhi, London, Seoul)"
                  aria-label="Search city name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-9 pr-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                />
              </div>
              <button
                type="submit"
                disabled={searching}
                className="rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
              >
                {searching ? 'Searching...' : 'Search'}
              </button>
            </form>
          </div>

          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            >
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {hasSearched && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-500">Search Results</h3>
              {results.length === 0 && !searching ? (
                <p className="text-sm text-slate-500 py-2">
                  No matching cities found. Try another spelling or choose a city below.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {results.map((city) => (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => {
                        onSelectLocation(city);
                        onClose();
                      }}
                      className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-teal-50/50 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <MapPin className="h-4 w-4 text-teal-700 shrink-0" />
                        <div className="truncate">
                          <span className="font-medium text-slate-900">{city.name}</span>
                          <span className="text-sm text-slate-500">
                            {city.admin1 ? ` · ${city.admin1}` : ''} · {city.country}
                          </span>
                        </div>
                      </div>
                      <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0 ml-3">
                        {city.latitude.toFixed(2)}, {city.longitude.toFixed(2)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-500">Quick City Selection</h3>
              {currentLocation && (
                <span className="text-xs text-slate-500">
                  Active: <strong className="text-slate-700">{currentLocation.name}</strong>
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PRESET_CITIES.map((city) => {
                const isSelected = currentLocation?.name === city.name && currentLocation?.country === city.country;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => {
                      onSelectLocation(city);
                      onClose();
                    }}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                      isSelected
                        ? 'border-teal-600 bg-teal-50/70 text-teal-950'
                        : 'border-slate-200 bg-white hover:border-teal-300 hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{city.name}</div>
                      <div className="text-xs text-slate-500 truncate">{city.country}</div>
                    </div>
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums ml-2 shrink-0">
                      {city.latitude.toFixed(1)}°, {city.longitude.toFixed(1)}°
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
