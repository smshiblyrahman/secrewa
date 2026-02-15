import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Message {
  messageId: string;
  chatId: string;
  senderId: string;
  messageType: string;
  encryptedContent: string;
  status: string;
  sentAt: string;
  tempId?: string;
  senderName?: string;
}

interface MessageState {
  byChatId: Record<string, Message[]>;
  typing: Record<string, string[]>; // chatId -> user names
}

const initialState: MessageState = {
  byChatId: {},
  typing: {},
};

const messageSlice = createSlice({
  name: 'message',
  initialState,
  reducers: {
    setMessages: (state, action: PayloadAction<{ chatId: string; messages: Message[] }>) => {
      state.byChatId[action.payload.chatId] = action.payload.messages;
    },
    appendMessage: (state, action: PayloadAction<{ chatId: string; message: Message }>) => {
      const { chatId, message } = action.payload;
      if (!state.byChatId[chatId]) state.byChatId[chatId] = [];
      const exists = state.byChatId[chatId].some((m) => m.messageId === message.messageId);
      if (!exists) state.byChatId[chatId].push(message);
    },
    replaceTempMessage: (
      state,
      action: PayloadAction<{ chatId: string; tempId: string; messageId: string }>,
    ) => {
      const { chatId, tempId, messageId } = action.payload;
      const list = state.byChatId[chatId];
      if (!list) return;
      const idx = list.findIndex((m) => m.tempId === tempId);
      if (idx >= 0) {
        list[idx] = { ...list[idx], messageId, status: 'sent' };
      }
    },
    setTyping: (state, action: PayloadAction<{ chatId: string; userId: string; userName?: string }>) => {
      const { chatId, userId, userName } = action.payload;
      if (!state.typing[chatId]) state.typing[chatId] = [];
      const names = state.typing[chatId];
      if (!names.includes(userName || userId)) names.push(userName || userId);
    },
    removeTyping: (state, action: PayloadAction<{ chatId: string; userId: string }>) => {
      const { chatId } = action.payload;
      if (state.typing[chatId]) state.typing[chatId] = [];
    },
  },
});

export const { setMessages, appendMessage, replaceTempMessage, setTyping, removeTyping } =
  messageSlice.actions;
export default messageSlice.reducer;
