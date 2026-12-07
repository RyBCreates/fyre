import type { Message } from "@/types/Message";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type ConversationPreview = {
  id: string;
  name: string;
};

const conversations: ConversationPreview[] = [
  { id: "1", name: "Claudia" },
  { id: "2", name: "Eric" },
  { id: "3", name: "Austin" },
  {
    id: "4",
    name: "Michelle",
  },
];

export default function Messages() {
  const router = useRouter();
  const [savedMessages, setSavedMessages] = useState<Message[]>([]);

  useFocusEffect(
    useCallback(() => {
      const loadMessages = async () => {
        try {
          const allMessages = await AsyncStorage.getItem("fyreMessages");
          if (allMessages !== null) {
            const parsedMessages: Message[] = JSON.parse(allMessages);
            setSavedMessages(parsedMessages);
          }
        } catch (error) {
          console.error("Error loading your saved messages", error);
        }
      };
      loadMessages();
    }, []),
  );

  const getLatestMessage = (id: string) => {
    const filteredMessages = savedMessages.filter((message) => {
      return message.conversationId === id;
    });
    const latestMessage = filteredMessages.at(-1);
    if (latestMessage === undefined) {
      return "No messages, say hello!";
    }
    if (latestMessage.senderId === "user-1") {
      return `You: ${latestMessage.text}`;
    } else {
      return latestMessage.text;
    }
  };

  const getLatestMessageIndex = (id: string) => {
    const lastIndex = savedMessages.findLastIndex((message) => {
      return message.conversationId === id;
    });
    return lastIndex;
  };

  const sortedConversations = [...conversations].sort((a, b) => {
    const indexA = getLatestMessageIndex(a.id);
    const indexB = getLatestMessageIndex(b.id);
    return indexB - indexA;
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={{ width: "100%" }}>
          <View>
            <Text style={styles.sectionTitle}>Recent Conversations</Text>
          </View>
          <View style={styles.recentConversations}>
            {sortedConversations.map((conversation) => (
              <View key={conversation.id} style={styles.conversation}>
                <Pressable
                  style={styles.conversationButton}
                  onPress={() =>
                    router.push({
                      pathname: "/conversation/[id]",
                      params: { id: conversation.id },
                    })
                  }
                >
                  <View style={styles.conversationInfo}>
                    <Text style={styles.conversationName}>
                      {conversation.name}
                    </Text>
                    <Text style={styles.recentMessage} numberOfLines={1}>
                      {getLatestMessage(conversation.id)}
                    </Text>
                  </View>
                </Pressable>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FF6B35",
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: 12,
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
  sectionTitle: {
    fontSize: 32,
    width: "90%",
    fontWeight: "bold",
    alignSelf: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    marginBottom: 10,
  },
  recentConversations: {
    backgroundColor: "#00000030",
    width: "90%",
    alignSelf: "center",
  },
  conversation: {
    borderColor: "#000",
    width: "100%",
    borderWidth: 1,
    padding: 10,
  },
  conversationButton: {},
  conversationInfo: {
    gap: 10,
  },
  conversationName: { fontSize: 22 },
  recentMessage: {
    fontSize: 14,
    backgroundColor: "red",
    overflow: "hidden",
    width: "100%",
  },
});
