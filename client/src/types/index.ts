export type Role = 'STUDENT' | 'ADMIN';

export type ListingStatus = 'AVAILABLE' | 'SOLD';

export type Condition = 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR';

export type Category =
  | 'BOOKS'
  | 'CALCULATORS'
  | 'LAB_EQUIPMENT'
  | 'ELECTRONICS'
  | 'STATIONERY'
  | 'FURNITURE'
  | 'OTHER';

export type ReportReason =
  | 'SPAM'
  | 'WRONG_INFO'
  | 'INAPPROPRIATE'
  | 'SCAM'
  | 'OTHER';

export type ReportStatus = 'PENDING' | 'DISMISSED' | 'RESOLVED';

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: Role;
  createdAt: string;
  updatedAt?: string;
  _count?: {
    listings: number;
  };
}

export interface SellerInfo {
  id: number;
  name: string;
  email: string;
  phone: string;
  createdAt?: string;
}

export interface SellerSummary {
  id: number;
  name: string;
  memberSince: string;
  activeListingsCount: number;
  soldListingsCount: number;
}

export interface Listing {
  id: number;
  title: string;
  description: string;
  price: number;
  category: Category;
  condition: Condition;
  imageUrl: string | null;
  status: ListingStatus;
  isUrgent: boolean;
  views: number;
  sellerId: number;
  seller: SellerInfo;
  createdAt: string;
  updatedAt: string;
  wishlistCount?: number;
  isGoodDeal?: boolean;
  isPopular?: boolean;
  isNew?: boolean;
}

export interface ListingDetails extends Listing {
  sellerSummary: SellerSummary;
}

export interface WishlistItem {
  savedId: number;
  savedAt: string;
  listing: Listing;
}

export interface MarketplaceHighlights {
  trending: Listing[];
  recent: Listing[];
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface CategoryStat {
  category: Category;
  count: number;
}

export interface AdminStats {
  totalUsers: number;
  totalListings: number;
  availableListings: number;
  soldListings: number;
  totalSavedListings: number;
  pendingReportsCount: number;
  totalReportsCount: number;
  categoryBreakdown: CategoryStat[];
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: Role;
  createdAt: string;
  _count: {
    listings: number;
  };
}

export interface AdminReport {
  id: number;
  listingId: number;
  reporterId: number;
  reason: ReportReason;
  details: string | null;
  status: ReportStatus;
  createdAt: string;
  listing: {
    id: number;
    title: string;
    price: number;
    status: ListingStatus;
    category: Category;
    seller: {
      id: number;
      name: string;
      email: string;
    };
  };
  reporter: {
    id: number;
    name: string;
    email: string;
  };
}

export interface ListingFilters {
  search?: string;
  category?: string;
  condition?: string;
  minPrice?: string;
  maxPrice?: string;
  status?: string;
  sort?: string;
}
