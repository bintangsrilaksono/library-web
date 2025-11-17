// src/features/ui/uiSlice.ts
import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

interface UIState {
  search: string;
  category: string | null;
}

const initialState: UIState = { search: "", category: null };

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
    },
    setCategory(state, action: PayloadAction<string | null>) {
      state.category = action.payload;
    },
  },
});

export const { setSearch, setCategory } = uiSlice.actions;
export default uiSlice.reducer;
