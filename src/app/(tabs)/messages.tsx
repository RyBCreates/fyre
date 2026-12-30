import { useConversations } from "@/hooks/useConversations";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Messages() {
  const { conversations, isGettingConversations, conversationsLoadError } =
    useConversations();

  const router = useRouter();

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
          {isGettingConversations && <ActivityIndicator></ActivityIndicator>}
          {conversationsLoadError && (
            <View>
              <Text style={styles.conversationsErrorText}>
                Error Loading Conversations
              </Text>
            </View>
          )}
          {!conversationsLoadError &&
            !isGettingConversations &&
            conversations.length === 0 && (
              <View>
                <Text style={styles.noConversationsText}>
                  You don't have any conversations yet, send a message to any of
                  your friends!
                </Text>
                <Pressable
                  style={styles.startConversationButton}
                  onPress={() => router.push("/friends")}
                >
                  <Text style={styles.startConversationButtonText}>
                    Start Conversation
                  </Text>
                </Pressable>
              </View>
            )}
          {!isGettingConversations &&
            !conversationsLoadError &&
            conversations.length > 0 && (
              <View style={styles.recentConversations}>
                {conversations.map((conversation) => (
                  <View
                    key={conversation.conversationId}
                    style={styles.conversation}
                  >
                    <Pressable
                      style={styles.conversationButton}
                      onPress={() =>
                        router.push({
                          pathname: "/conversation/[id]",
                          params: { id: conversation.conversationId },
                        })
                      }
                    >
                      <View style={styles.conversationContent}>
                        <View style={styles.conversationInfo}>
                          <Text style={styles.conversationName}>
                            {conversation.title ??
                              conversation.displayName ??
                              "Conversation"}
                          </Text>
                          {conversation.unreadCount > 0 && (
                            <Text style={styles.conversationUnreadCount}>
                              {conversation.unreadCount}
                            </Text>
                          )}
                        </View>
                        <Text style={styles.recentMessage} numberOfLines={1}>
                          {conversation.lastMessage ??
                            "No messages, say hello!"}
                        </Text>
                      </View>
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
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
  conversationsErrorText: {
    fontSize: 24,
    paddingHorizontal: 10,
    textAlign: "center",
  },
  noConversationsText: { fontSize: 18, paddingHorizontal: 10 },
  startConversationButton: {
    backgroundColor: "#FFF",
    width: "90%",
    alignSelf: "center",
    padding: 10,
    borderRadius: 10,
    marginTop: 10,
    borderWidth: 1,
  },
  startConversationButtonText: {
    textAlign: "center",
    fontSize: 24,
    fontWeight: 500,
  },
  recentConversations: {
    backgroundColor: "#ffffff30",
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
  conversationContent: { gap: 10 },
  conversationInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  conversationName: { fontSize: 22 },
  conversationUnreadCount: {
    fontSize: 18,
    backgroundColor: "#000",
    color: "#FFF",
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 25,
  },
  recentMessage: {
    fontSize: 14,
    overflow: "hidden",
    width: "100%",
  },
});
