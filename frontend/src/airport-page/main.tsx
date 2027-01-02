import React from "react";
import ReactDOM from "react-dom/client";
import AirportPage from "./AirportPage";
import "../aircraft-page/page.css";
import "./airport.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AirportPage />
  </React.StrictMode>
);
