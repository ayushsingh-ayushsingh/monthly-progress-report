import HomePage from "@/components/pages/home";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { MyReport } from "./components/pages/myReport";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/my-report/:month" element={<MyReport />} />
      </Routes>
    </BrowserRouter>
  );
}
