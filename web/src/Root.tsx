import { useState, useEffect } from "react";
import { Outlet, useOutletContext, Navigate } from "react-router";
import { Sidebar } from "./shared/components/Sidebar";
import { MobileBottomNav } from "./shared/components/MobileBottomNav";
import { MobileHeader } from "./shared/components/MobileHeader";
import { WelcomeDialog } from "./features/restaurant/WelcomeDialog";
import { ViewModeIndicator } from "./features/restaurant/ViewModeIndicator";
import { Toaster } from "./shared/components/ui/sonner";
import { useAuth } from "./features/auth/AuthContext";

// ADDED: Import the favorite service
import { favoriteService } from "./shared/services/services";

interface RootContextType {
  favorites: string[];
  onToggleFavorite: (id: string) => void;
}

export function Root() {
  const { isAuthenticated } = useAuth();
  
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem("favorites");
    // Removed the hardcoded ["2", "5"] fallback since the backend uses UUIDs
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  // UPDATED: Now asynchronously sends the request to the backend
  const handleToggleFavorite = async (id: string) => {
    const isCurrentlyFavorite = favorites.includes(id);

    // 1. Optimistically update the UI instantly
    setFavorites((prev) =>
      isCurrentlyFavorite ? prev.filter((fav) => fav !== id) : [...prev, id]
    );

    // 2. Send the actual request to Spring Boot
    try {
      if (isCurrentlyFavorite) {
        await favoriteService.remove(id);
      } else {
        await favoriteService.add(id);
      }
    } catch (error) {
      console.error("Failed to update favorite status", error);
      // 3. Revert the UI state if the backend request fails
      setFavorites((prev) =>
        isCurrentlyFavorite ? [...prev, id] : prev.filter((fav) => fav !== id)
      );
    }
  };

  const context: RootContextType = {
    favorites,
    onToggleFavorite: handleToggleFavorite,
  };

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <MobileHeader />
        <main className="flex-1 overflow-y-auto">
          <Outlet context={context} />
        </main>
      </div>
      <MobileBottomNav />
      <WelcomeDialog />
      <ViewModeIndicator />
      <Toaster />
    </div>
  );
}

export function useRootContext() {
  return useOutletContext<RootContextType>();
}