import "../shared/main.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HotelResults } from "./App";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <HotelResults />
    </StrictMode>,
);
