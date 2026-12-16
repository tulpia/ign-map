import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import theme from "./theme";
import "leaflet/dist/leaflet.css";
import "@mantine/core/styles.css";
import "@fontsource-variable/inter";
import "./theme/swiss.css";
import { MantineProvider } from "@mantine/core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <MantineProvider theme={theme} defaultColorScheme="auto">
        <App />
      </MantineProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
