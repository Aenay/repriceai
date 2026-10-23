import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import NewEstimate from "./pages/NewEstimate";
import EstimateDetail from "./pages/EstimateDetail";
import History from "./pages/History";

const guard = (el) => <ProtectedRoute>{el}</ProtectedRoute>;

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/*"
          element={
            <>
              <Navbar />
              <main>
                <Routes>
                  <Route path="/" element={guard(<NewEstimate />)} />
                  <Route path="/estimate/:id" element={guard(<EstimateDetail />)} />
                  <Route path="/history" element={guard(<History />)} />
                  <Route path="*" element={
                    <div style={{ textAlign: "center", padding: "120px 24px" }}>
                      <h1 style={{ fontSize: "5rem", fontWeight: 900, background: "var(--grad-primary)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>404</h1>
                      <p style={{ color: "var(--clr-text-secondary)", marginTop: 12 }}>Page not found.</p>
                    </div>
                  } />
                </Routes>
              </main>
            </>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
