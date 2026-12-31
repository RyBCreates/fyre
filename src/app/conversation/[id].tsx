import { AuthContext } from "@/context/AuthContext";
import { useMessages } from "@/hooks/useMessages";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useLocalSearchParams } from "expo-router";
import { useContext, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Conversation() {
  const { id: conversationId } = useLocalSearchParams<{ id: string }>();

  return (
    <ConversationContent key={conversationId} conversationId={conversationId} />
  );
}

function ConversationContent({ conversationId }: { conversationId: string }) {
  const [message, setMessage] = useState("");

  const auth = useContext(AuthContext);

  const currentUser = auth?.currentUser;
  const {
    messages,
    isGettingMessages,
    messagesLoadError,
    isSendingMessage,
    isLoadingOlderMessages,
    loadOlderMessages,
    sendNewMessage,
  } = useMessages(conversationId, currentUser?.userId);

  const canSendMessage =
    !isGettingMessages &&
    !isSendingMessage &&
    !messagesLoadError &&
    !!currentUser &&
    message.trim().length > 0;

  if (auth === null) {
    throw new Error("Auth Provider is missing");
  }

  const handleSendMessage = async () => {
    if (!canSendMessage) {
      return;
    }
    try {
      await sendNewMessage(message);
      setMessage("");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unable to send message";

      Alert.alert("Message Failed", errorMessage);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {isGettingMessages && <ActivityIndicator></ActivityIndicator>}
      {!isGettingMessages && messagesLoadError && (
        <Text>Error loading messages.</Text>
      )}
      {!isGettingMessages && !messagesLoadError && messages.length === 0 && (
        <Text>No New Messages</Text>
      )}

      <FlatList
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        data={messages}
        inverted
        onEndReached={loadOlderMessages}
        onEndReachedThreshold={0.3}
        ListFooterComponent={
          isLoadingOlderMessages ? <ActivityIndicator /> : undefined
        }
        keyExtractor={(item) => item.messageId}
        renderItem={({ item }) => {
          const isMine = item.senderId === currentUser?.userId;
          return (
            <View>
              <View
                style={[
                  styles.messageBubble,
                  isMine ? styles.sentMessage : styles.receivedMessage,
                ]}
              >
                <Text
                  style={
                    isMine ? styles.sentMessageText : styles.receivedMessageText
                  }
                >
                  {item.content}
                </Text>
              </View>
              {isMine && (
                <Text style={styles.messageStatus}>
                  {item.readAt ? `Read: ${item.readAt}` : "Sent"}
                </Text>
              )}
            </View>
          );
        }}
      />
      <View style={styles.messageInputContainer}>
        <TextInput
          style={styles.messageInput}
          placeholder="Send a message..."
          placeholderTextColor={"#303030"}
          value={message}
          onChangeText={setMessage}
          editable={!isSendingMessage}
        ></TextInput>
        <Pressable onPress={handleSendMessage} disabled={!canSendMessage}>
          <Ionicons
            style={styles.sendIcon}
            name="send-outline"
            size={20}
          ></Ionicons>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FF6B35",
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 20,
  },
  scrollView: {
    flex: 1,
    width: "100%",
  },
  scrollContent: {
    gap: 16,
    paddingBottom: 20,
  },
  messageBubble: {
    borderRadius: 25,
    paddingVertical: 8,
    paddingHorizontal: 12,
    maxWidth: "80%",
  },
  sentMessage: {
    backgroundColor: "#1381ffc8",
    alignSelf: "flex-end",
  },
  receivedMessage: {
    backgroundColor: "#525252c8",
    alignSelf: "flex-start",
  },
  sentMessageText: {
    color: "#FFFFFF",
  },
  receivedMessageText: {
    color: "#FFFFFF",
  },
  messageStatus: {
    alignSelf: "flex-end",
    fontSize: 12,
    marginTop: 2,
  },
  messageInputContainer: { flexDirection: "row", gap: 10, width: "90%" },
  messageInput: {
    backgroundColor: "#fff",
    flex: 1,
    borderRadius: 20,
    padding: 10,
  },
  sendIcon: { backgroundColor: "#fff", borderRadius: 25, padding: 20 },
});
