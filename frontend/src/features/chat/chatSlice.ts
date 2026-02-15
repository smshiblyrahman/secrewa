import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ChatItem {
  id: string;
  chatType: string;
  name?: string;
  lastMessageAt?: string;
  otherUserId?: string;
  otherUserDisplayName?: string;
}

interface ChatState {
  list: ChatItem[];
  activeChatId: string | null;
  loading: boolean;
}

const initialState: ChatState = {
  list: [],
  activeChatId: null,
  loading: false,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setChats: (state, action: PayloadAction<ChatItem[]>) => {
      state.list = action.payload;
    },
    setActiveChat: (state, action: PayloadAction<string | null>) => {
      state.activeChatId = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    addOrUpdateChat: (state, action: PayloadAction<ChatItem>) => {
      const idx = state.list.findIndex((c) => c.id === action.payload.id);
      if (idx >= 0) {
        state.list[idx] = { ...state.list[idx], ...action.payload };
      } else {
        state.list.unshift(action.payload);
      }
    },
  },
});

export const { setChats, setActiveChat, setLoading, addOrUpdateChat } = chatSlice.actions;
export default chatSlice.reducer;
