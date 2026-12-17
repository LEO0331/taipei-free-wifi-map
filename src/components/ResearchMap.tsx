import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { GeoJsonObject } from 'geojson';
import type { Facility } from '../types/wifiGeographicPolicy';
import type { Language } from '../types';
export function ResearchMap({
  facilities,
  geometry,
  radius,
  circles,
  language,
  onSelect,
}: {
  facilities: Facility[];
  geometry?: GeoJsonObject;
  radius: number;
  circles: boolean;
  language: Language;
  onSelect: (id: string) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const view = useRef<{ center: L.LatLng; zoom: number }>(null);
  useEffect(() => {
    if (!container.current) return;
    const map = L.map(container.current).setView(
      view.current?.center ?? [25.065, 121.54],
      view.current?.zoom ?? 11,
    );
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);
    if (geometry)
      L.geoJSON(geometry, { style: { color: '#617866', weight: 1, fillOpacity: 0.025 } }).addTo(
        map,
      );
    for (const f of facilities.slice(0, 91))
      if (f.latitude !== null && f.longitude !== null) {
        const label = document.createElement('span');
        label.textContent =
          f.name +
          (circles
            ? ' · ' +
              (language === 'zh' ? '假設性幾何研究半徑' : 'Hypothetical geometric research radius')
            : '');
        L.circleMarker([f.latitude, f.longitude], {
          radius: 7,
          color: '#9b4b24',
          fillColor: '#d68a4b',
          fillOpacity: 0.9,
        })
          .bindTooltip(label)
          .on('click', () => onSelect(f.id))
          .addTo(map);
        if (circles)
          L.circle([f.latitude, f.longitude], {
            radius,
            color: '#9b4b24',
            weight: 1,
            fillOpacity: 0.07,
            interactive: false,
          }).addTo(map);
      }
    return () => {
      view.current = { center: map.getCenter(), zoom: map.getZoom() };
      map.remove();
    };
  }, [facilities, geometry, radius, circles, language, onSelect]);
  return (
    <div
      ref={container}
      className="geographic-map"
      aria-label={language === 'zh' ? '調查候選地圖' : 'Investigation candidate map'}
    />
  );
}
