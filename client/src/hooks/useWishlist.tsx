import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  getWishlistIdsApi,
  saveListingApi,
  unsaveListingApi,
} from '../services/wishlist.service';
import { useAuth } from './useAuth';

interface WishlistContextValue {
  savedIds: Set<number>;
  savedCount: number;
  isSaved: (listingId: number) => boolean;
  toggleSave: (listingId: number) => Promise<boolean>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());

  const refreshWishlist = useCallback(async () => {
    if (!user) {
      setSavedIds(new Set());
      return;
    }
    try {
      const result = await getWishlistIdsApi();
      setSavedIds(new Set(result.ids));
    } catch {
      // Keep current state on transient failure
    }
  }, [user]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const isSaved = useCallback(
    (listingId: number) => savedIds.has(listingId),
    [savedIds]
  );

  const toggleSave = useCallback(
    async (listingId: number): Promise<boolean> => {
      const currentlySaved = savedIds.has(listingId);
      if (currentlySaved) {
        await unsaveListingApi(listingId);
        setSavedIds((prev) => {
          const next = new Set(prev);
          next.delete(listingId);
          return next;
        });
        return false;
      } else {
        await saveListingApi(listingId);
        setSavedIds((prev) => {
          const next = new Set(prev);
          next.add(listingId);
          return next;
        });
        return true;
      }
    },
    [savedIds]
  );

  return (
    <WishlistContext.Provider
      value={{
        savedIds,
        savedCount: savedIds.size,
        isSaved,
        toggleSave,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used inside a WishlistProvider');
  }
  return context;
}
