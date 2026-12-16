import {
  Wifi,
  Fan,
  Bath,
  BedDouble,
  DoorClosed,
  Laptop,
  Zap,
  Check,
} from 'lucide-react';

export function FacilityIcon({ facility, className = 'w-3.5 h-3.5 text-slate-400' }) {
  const lower = (facility || '').toLowerCase();
  if (lower.includes('wifi')) return <Wifi className={className} />;
  if (lower.includes('kipas')) return <Fan className={className} />;
  if (lower.includes('mandi')) return <Bath className={className} />;
  if (lower.includes('kasur')) return <BedDouble className={className} />;
  if (lower.includes('lemari')) return <DoorClosed className={className} />;
  if (lower.includes('meja')) return <Laptop className={className} />;
  if (lower.includes('listrik')) return <Zap className={className} />;
  return <Check className={className} />;
}