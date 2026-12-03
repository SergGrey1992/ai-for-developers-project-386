import { Route, Routes } from "react-router-dom";

import { BookingPage } from "./pages/BookingPage";
import { LandingPage } from "./pages/LandingPage";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/booking" element={<BookingPage />} />
    </Routes>
  );
}
