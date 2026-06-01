import React from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { RouterProvider } from "react-router-dom";
import AuthProviders from "./components/AuthProviders";
import { store } from "./redux/store";
import { router } from "./router";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <AuthProviders>
        <RouterProvider router={router} />
      </AuthProviders>
    </Provider>
  </React.StrictMode>
);
