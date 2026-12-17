import { BrowserRouter, Routes, Route } from "react-router";

import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Prediction from "./pages/Prediction";
import History from "./pages/History";
import About from "./pages/About";

import DatasetUpload from "./pages/DatasetUpload";
function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/prediction"
          element={<Prediction />}
        />

        <Route
          path="/history"
          element={<History />}
        />

        <Route
          path="/about"
          element={<About />}
        />

       <Route
    path="/dataset-upload"
    element={<DatasetUpload />}
/>
      </Routes>

    </BrowserRouter>
  );
}

export default App;