'use client';

import React, { useEffect, useRef } from 'react';
import type { CivicReport } from '@/types/civic';
import { DUBAI_CENTER } from '@/lib/constants';

interface DubaiMapProps {
  mode: 'picker' | 'analytics';
  latitude?: number;
  longitude?: number;
  onSelectLocation?: (lat: number, lng: number) => void;
  reports?: CivicReport[];
  showHeatmap?: boolean;
  heightClass?: string;
}

export function DubaiMap({
  mode,
  latitude = DUBAI_CENTER.lat,
  longitude = DUBAI_CENTER.lng,
  onSelectLocation,
  reports = [],
  showHeatmap = false,
  heightClass = 'h-72',
}: DubaiMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import('leaflet').Map | null>(null);
  const layerGroupRef = useRef<import('leaflet').LayerGroup | null>(null);

  useEffect(() => {
    let active = true;

    async function initMap() {
      if (!containerRef.current || mapRef.current) return;
      const L = await import('leaflet');

      if (!active || !containerRef.current) return;

      const tileUrl =
        process.env.NEXT_PUBLIC_MAP_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

      const map = L.map(containerRef.current, {
        center: [latitude, longitude],
        zoom: mode === 'picker' ? 12 : 11,
      });

      L.tileLayer(tileUrl, {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      const group = L.layerGroup().addTo(map);
      mapRef.current = map;
      layerGroupRef.current = group;

      if (mode === 'picker' && onSelectLocation) {
        map.on('click', (e) => {
          onSelectLocation(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
        });
      }
    }

    initMap();

    return () => {
      active = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerGroupRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    async function syncLayers() {
      if (!mapRef.current || !layerGroupRef.current) return;
      const L = await import('leaflet');
      const group = layerGroupRef.current;
      group.clearLayers();

      if (mode === 'picker') {
        L.circleMarker([latitude, longitude], {
          radius: 10,
          color: '#0B1F3A',
          fillColor: '#0D9488',
          fillOpacity: 0.85,
          weight: 2,
        })
          .bindPopup(`Selected Location: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`)
          .addTo(group);
        mapRef.current.setView([latitude, longitude], mapRef.current.getZoom());
      } else {
        const colorForPriority = (level: string) => {
          if (level === 'Critical') return '#DC2626';
          if (level === 'High') return '#EA580C';
          if (level === 'Medium') return '#0D9488';
          return '#10B981';
        };

        for (const r of reports) {
          const color = colorForPriority(r.priorityLevel);
          if (showHeatmap) {
            L.circle([r.latitude, r.longitude], {
              radius: 450 + r.corroborationCount * 150,
              color: 'transparent',
              fillColor: color,
              fillOpacity: 0.25,
            }).addTo(group);
          }

          L.circleMarker([r.latitude, r.longitude], {
            radius: 7,
            color: '#0B1F3A',
            fillColor: color,
            fillOpacity: 0.9,
            weight: 1.5,
          })
            .bindPopup(
              `<div style="font-size:12px;line-height:1.4">
                <strong>${r.reportNumber}</strong> ${r.isDemo ? '(DEMO)' : ''}<br/>
                <span>${r.category}</span><br/>
                <span>Area: ${r.area} · Priority: ${r.priorityLevel} (${r.priorityScore})</span><br/>
                <span>Status: ${r.status}</span>
              </div>`
            )
            .addTo(group);
        }
      }
    }

    syncLayers();
  }, [mode, latitude, longitude, reports, showHeatmap]);

  return (
    <div
      ref={containerRef}
      className={`w-full overflow-hidden rounded-xl border border-slate-200 ${heightClass}`}
      aria-label={mode === 'picker' ? 'Interactive Dubai location picker map' : 'Dubai civic reports map'}
    />
  );
}
