
export type ViewState = 'home' | 'report-lost' | 'report-found' | 'history' | 'login' | 'manual' | 'settings' | 'my-reports';

export type ItemType = 'lost' | 'found';

export type ItemStatus = 'active' | 'recovered' | 'pending';

export type AppTheme = 'indigo' | 'emerald' | 'rose' | 'amber' | 'violet';

export type Language = 'th' | 'en';

export interface AdminConfig {
  scriptUrl: string;
  tabName: string;
  autoSync: boolean;
  lastSync?: number;
}

export interface ItemReport {
  id: string;
  type: ItemType;
  status: ItemStatus;
  title: string;
  category: string;
  location: string;
  lat?: number;
  lng?: number;
  date: string;
  description: string;
  contactName: string;
  contactInfo: string;
  imageUrl?: string;
  timestamp: number;
  reportedBy?: string;
}

export enum ItemCategory {
  ELECTRONICS = 'อิเล็กทรอนิกส์',
  WALLET_BAG = 'กระเป๋า/สตางค์',
  DOCUMENTS = 'เอกสาร/บัตร',
  KEYS = 'กุญแจ',
  CLOTHING = 'เสื้อผ้า/เครื่องประดับ',
  PETS = 'สัตว์เลี้ยง',
  OTHERS = 'อื่นๆ'
}

export const ItemCategoryEn: Record<string, string> = {
  'อิเล็กทรอนิกส์': 'Electronics',
  'กระเป๋า/สตางค์': 'Wallet/Bag',
  'เอกสาร/บัตร': 'Documents/Cards',
  'กุญแจ': 'Keys',
  'เสื้อผ้า/เครื่องประดับ': 'Clothing/Accessories',
  'สัตว์เลี้ยง': 'Pets',
  'อื่นๆ': 'Others'
};
