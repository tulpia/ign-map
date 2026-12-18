// Utils
import React, { Suspense } from "react";
import ReactDOM from "react-dom/client";
import { MantineProvider } from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { NuqsAdapter } from "nuqs/adapters/react";
import router from "./utils/router";

// Assets
import "maplibre-gl/dist/maplibre-gl.css";
import "@mantine/core/styles.css";
import "@mantine/carousel/styles.css";
import "@mantine/notifications/styles.css";
import "@fontsource-variable/inter";
import "./theme/swiss.css";
import "./mantine.css";

// Theme
import theme from "./theme";

// Context
import { App } from "./providers/app/App";

// Queries
import { queryClient } from "./api/client";

// Register things for typesafety
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={<div>Loading...</div>}>
        <MantineProvider theme={theme} defaultColorScheme="auto">
          <Notifications position="top-center" />
          <NuqsAdapter>
            <App />
          </NuqsAdapter>
        </MantineProvider>
        <ReactQueryDevtools initialIsOpen={false} />
      </Suspense>
    </QueryClientProvider>
  </React.StrictMode>
);
