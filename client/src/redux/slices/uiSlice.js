import { createSlice } from "@reduxjs/toolkit";

const uiSlice = createSlice({
  name: "ui",
  initialState: { darkMode: localStorage.getItem("studyai_theme") === "dark" },
  reducers: {
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
      localStorage.setItem("studyai_theme", state.darkMode ? "dark" : "light");
      document.documentElement.classList.toggle("dark", state.darkMode);
    }
  }
});

if (uiSlice.getInitialState().darkMode) document.documentElement.classList.add("dark");

export const { toggleDarkMode } = uiSlice.actions;
export default uiSlice.reducer;
