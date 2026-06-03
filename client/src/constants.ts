import { Briefcase, Armchair, Sofa } from 'lucide-react';

export const ADDITIONAL_SERVICES = [
  { id: 'baggage', iconName: 'Briefcase', label: 'Mua thêm hành lý ký gửi', price: 350000 },
  { id: 'seat', iconName: 'Armchair', label: 'Chọn trước chỗ ngồi', price: 50000 },
  { id: 'skysofa', iconName: 'Sofa', label: 'Sky Sofa', price: 500000 }
];

export const SERVICE_ICONS: Record<string, any> = {
  Briefcase,
  Armchair,
  Sofa
};
