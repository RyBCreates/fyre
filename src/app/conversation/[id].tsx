import AsyncStorage from "@react-native-async-storage/async-storage";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { Message } from "@/types/Message";


const messages: Message[] = [
  {
    id: "message-1",
    conversationId: "1",
    senderId: "user-2",
    text: "Hey, it is me Claudia!",
  },
  {
    id: "message-2",
    conversationId: "1",
    senderId: "user-1",
    text: "Hey! Want to go running tomorrow?",
  },
  {
    id: "message-3",
    conversationId: "2",
    senderId: "user-3",
    text: "Want to go run later?",
  },
];

export default function Conversation() {
  const [allMessages, setAllMessages] = useState<Message[]>(messages);

  const [message, setMessage] = useState("");

  const [isLoadingMessages, setIsLoadingMessages] = useState(true);

  const { id } = useLocalSearchParams<{ id: string }>();

  const conversationMessages = allMessages.filter(
    (message) => message.conversationId === id,
  );

  const handleSendMessage = async () => {
    if (isLoadingMessages) {
      return;
    }
    try {
      const trimmedMessage = message.trim();

      if (trimmedMessage === "" || !id) {
        return;
      }
      const newMessage: Message = {
        id: String(Date.now()),
        conversationId: id,
        senderId: "user-1",
        text: trimmedMessage,
      };

      const updatedMessages = [...allMessages, newMessage];

      await AsyncStorage.setItem(
        "fyreMessages",
        JSON.stringify(updatedMessages),
      );

      setAllMessages(updatedMessages);
      setMessage("");
    } catch (error) {
      console.error("There was an error saving the messages", error);
    }
  };

  useEffect(() => {
    const loadMessages = async () => {
      try {
        const savedMessages = await AsyncStorage.getItem("fyreMessages");

        if (savedMessages !== null) {
          const parsedMessages: unknown = JSON.parse(savedMessages);

          if (Array.isArray(parsedMessages)) {
            setAllMessages(parsedMessages as Message[]);
          }
        }
      } catch (error) {
        console.error("Error loading saved messages:", error);
      } finally {
        setIsLoadingMessages(false);
      }
    };

    loadMessages();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <Text>Conversation ID: {id}</Text>
        {conversationMessages.length === 0 && <Text>No New Messages</Text>}
        {conversationMessages.map((message) => {
          const isMine = message.senderId === "user-1";
          return (
            <View
              key={message.id}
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
                {message.text}
              </Text>
            </View>
          );
        })}
      </ScrollView>
      <View style={styles.messageInputContainer}>
        <TextInput
          style={styles.messageInput}
          placeholder="Send a message..."
          value={message}
          onChangeText={setMessage}
        ></TextInput>
        <Pressable onPress={handleSendMessage} disabled={isLoadingMessages}>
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
    alignItems: "center",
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
  messageInputContainer: { flexDirection: "row", gap: 10, width: "90%" },
  messageInput: {
    backgroundColor: "#fff",
    flex: 1,
    borderRadius: 20,
    padding: 10,
  },
  sendIcon: { backgroundColor: "#fff", borderRadius: 25, padding: 20 },
});
