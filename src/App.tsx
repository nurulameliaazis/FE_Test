import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/login";
import Dashboard from "./pages/dashboard";
import Layout from "./components/layout";
import LaporanHarian from "./pages/laporan";
import MasterGerbang from "./pages/master-gerbang";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Login page */}
        <Route path="/" element={<Login />} />

        {/* Protected area: Dashboard + layout */}
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/laporan" element={<LaporanHarian />} />
          <Route path="/master-gerbang" element={<MasterGerbang />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
