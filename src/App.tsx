import { Suspense, lazy } from "react";
import LandingPage from "./pages/LandingPage";

// Ornamental animated background, same as the live desk landing.
const GradientWaves = lazy(() => import("./components/GradientWaves"));
const AmbientDrops = lazy(() => import("./components/AmbientDrops"));

export default function App() {
  return (
    <div className="flex flex-col min-h-screen">
      <Suspense fallback={null}>
        <GradientWaves />
        <AmbientDrops />
      </Suspense>
      <main className="relative z-10 flex-1">
        <LandingPage />
      </main>
    </div>
  );
}
