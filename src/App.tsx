import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import { Toaster } from "@/components/ui/sonner";
import { ensureAnonSession } from "@/lib/supabase/session";
import { LandingPage } from "@/pages/LandingPage";
import { WelcomePage } from "@/pages/welcome/WelcomePage";
import { CreateHousePage } from "@/pages/welcome/CreateHousePage";
import { JoinHousePage } from "@/pages/welcome/JoinHousePage";
import { JoinByLinkPage } from "@/pages/join/JoinByLinkPage";
import { HouseLayout } from "@/pages/house/HouseLayout";
import { TasksPage } from "@/pages/house/TasksPage";
import { CalendarPage } from "@/pages/house/CalendarPage";
import { ShoppingListPage } from "@/pages/house/ShoppingListPage";
import { ZonesPage } from "@/pages/house/ZonesPage";
import { RewardsPage } from "@/pages/house/RewardsPage";
import { DataPage } from "@/pages/house/DataPage";
import { ProfilePage } from "@/pages/house/ProfilePage";
import { InvitePage } from "@/pages/house/InvitePage";

export default function App() {
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    ensureAnonSession().finally(() => setAuthReady(true));
  }, []);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Cargando…</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Toaster position="top-center" />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/start" element={<WelcomePage />} />
        <Route path="/start/create" element={<CreateHousePage />} />
        <Route path="/start/join" element={<JoinHousePage />} />
        <Route path="/join/:code" element={<JoinByLinkPage />} />
        <Route path="/house/:code" element={<HouseLayout />}>
          <Route index element={<TasksPage />} />
          <Route path="shopping" element={<ShoppingListPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="zones" element={<ZonesPage />} />
          <Route path="rewards" element={<RewardsPage />} />
          <Route path="stats" element={<DataPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="invite" element={<InvitePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
