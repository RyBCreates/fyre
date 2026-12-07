import type { DifficultyFilter } from "@/types/DifficultyFilter";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import SearchBar from "./SearchBar";

type FilterMenuProps = {
  searchQuery: string;
  setSearchQuery: (text: string) => void;
  handleDifficultyChange: (difficulty: DifficultyFilter) => void;
  difficultyFilter: DifficultyFilter;
};

export default function FilterMenu({
  searchQuery,
  setSearchQuery,
  handleDifficultyChange,
  difficultyFilter,
}: FilterMenuProps) {
  return (
    <View style={styles.container}>
      <View style={styles.filterMenu}>
        <SearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
        <View style={styles.difficultySelectorContainer}>
          <Text style={styles.difficultySelectorTitle}>Filter Options:</Text>
          <View style={styles.difficultySelector}>
            <Pressable
              style={[
                styles.difficultyButton,
                {
                  borderColor:
                    difficultyFilter === "all" ? "#000" : "transparent",
                },
              ]}
              onPress={() => handleDifficultyChange("all")}
            >
              <Text>All</Text>
            </Pressable>
            <Pressable
              style={[
                styles.difficultyButton,
                {
                  backgroundColor: "#DCFCE7",
                  borderColor:
                    difficultyFilter === "beginner" ? "#166534" : "transparent",
                },
              ]}
              onPress={() => handleDifficultyChange("beginner")}
            >
              <Text style={{ color: "#166534" }}>Beginner</Text>
            </Pressable>
            <Pressable
              style={[
                styles.difficultyButton,
                {
                  backgroundColor: "#FEF3C7",
                  borderColor:
                    difficultyFilter === "intermediate"
                      ? "#92400E"
                      : "transparent",
                },
              ]}
              onPress={() => handleDifficultyChange("intermediate")}
            >
              <Text style={{ color: "#92400E" }}>Intermediate</Text>
            </Pressable>
            <Pressable
              style={[
                styles.difficultyButton,
                {
                  backgroundColor: "#FEE2E2",
                  borderColor:
                    difficultyFilter === "advanced" ? "#991B1B" : "transparent",
                },
              ]}
              onPress={() => handleDifficultyChange("advanced")}
            >
              <Text style={{ color: "#991B1B" }}>Advanced</Text>
            </Pressable>
          </View>
        </View>
        <View style={styles.distanceFilter}>
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Distance</Text>
            <View style={styles.distanceInputs}>
              <TextInput
                style={styles.input}
                keyboardType="decimal-pad"
                placeholder="Min Distance"
                placeholderTextColor="#666666"
                //   value={minRunDistance}
                //   onChangeText={setMinRunDistance}
              />
              <TextInput
                style={styles.input}
                keyboardType="decimal-pad"
                placeholder="Max Distance"
                placeholderTextColor="#666666"
                //   value={maxRunDistance}
                //   onChangeText={setMaxRunDistance}
              />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignItems: "center",
  },
  filterMenu: { width: "90%", gap: 10, alignItems: "center" },
  difficultySelectorContainer: { width: "100%", alignItems: "center", gap: 10 },
  difficultySelectorTitle: { fontWeight: "bold", alignSelf: "flex-start" },
  difficultySelector: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
  },
  difficultyButton: {
    backgroundColor: "#FFF",
    padding: 8,
    borderRadius: 25,
    minWidth: 50,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  distanceFilter: { width: "100%" },
  inputContainer: {
    width: "100%",
    gap: 6,
  },
  inputLabel: { fontSize: 16, fontWeight: "bold" },
  distanceInputs: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
    alignSelf: "center",
  },
  input: {
    backgroundColor: "#FFF",
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 48,
    flex: 1,
    minWidth: 0,
  },
});
