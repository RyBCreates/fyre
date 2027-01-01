export type Conversation = {
  conversationId: string;
  conversationType: "direct" | "group";
  title: string | null;
  otherUserId: string | null;
  displayName: string | null;
  createdAt: string;
  lastMessage: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
};

export type DirectConversation = {
  conversationId: string;
  conversationType: "direct";
  createdAt: string;
};

export type Message = {
  messageId: string;
  conversationId: string;
  senderId: string;
  content: string;
  timeSent: string;
  readAt: string | null;
};

export type PaginatedMessages = {
  messages: Message[];
  hasMore: boolean;
  nextCursor: string | null;
};

export type MessageReadEvent = {
  conversationId: string;
  readerId: string;
  receipts: {
    messageId: string;
    readAt: string;
  }[];
};