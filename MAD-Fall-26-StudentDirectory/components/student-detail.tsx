// components/student-detail.tsx
import { useEffect, useState } from "react";
import {
    Alert,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { useStudents } from "../context/students-context";
import { Student } from "../data/students";
import { showAlert } from "../services/alert";
import { api } from "../services/api";

interface StudentDetailProps {
  student: Student;
}

export default function StudentDetail({ student }: StudentDetailProps) {
  // Week 5: dispatch is available from the global context
  const { dispatch } = useStudents();

  const [current, setCurrent] = useState<Student>(student);

  useEffect(() => {
    let cancelled = false;

    api
      .get<Student>(`/students/${student.id}`)
      .then(({ data }) => {
        if (!cancelled) setCurrent(data);
      })
      .catch((err) => {
        console.error(err);
      });

    return () => {
      cancelled = true;
    };
  }, [student.id]);

  // 2: edit bio
  const [isEditing, setIsEditing] = useState(false);
  const [bioDraft, setBioDraft] = useState(current.bio);

  const saveBio = async () => {
    try {
      const { data } = await api.patch<Student>(`/students/${student.id}`, {
        bio: bioDraft,
      });
      dispatch({ type: "UPDATE_STUDENT", payload: data });
      setCurrent(data);
      setIsEditing(false);
    } catch {
      showAlert("Error", "Could not update bio. Is the server running?");
    }
  };

  const removeStudent = async () => {
    try {
      await api.delete(`/students/${student.id}`);
      dispatch({ type: "REMOVE_STUDENT", payload: student.id });
    } catch {
      showAlert("Error", "Could not remove student. Is the server running?");
    }
  };

  // Ask for confirmation, then remove the student from the global list.
  // Alert.alert does nothing in the web browser, so on web we use the
  // browser's own confirm dialog instead.
  const handleRemove = () => {
    const message = `Remove ${student.name} from the directory?`;

    if (Platform.OS === "web") {
      if (window.confirm(message)) {
        removeStudent();
      }
      return;
    }

    Alert.alert("Remove Student", message, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: removeStudent },
    ]);
  };

  return (
    <View style={styles.card}>
      {/* Header row: name + department */}
      <Text style={styles.name}>{current.name}</Text>
      <Text style={styles.department}>{current.department}</Text>
      <Text style={styles.idBadge}>ID: {current.studentId}</Text>

      <View style={styles.divider} />

      {/* Bio */}
      <Text style={styles.sectionLabel}>About</Text>
      {isEditing ? (
        <View style={{ marginBottom: 14 }}>
          <TextInput
            style={styles.bioInput}
            value={bioDraft}
            onChangeText={setBioDraft}
            multiline
          />
          <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
            <Pressable style={styles.saveButton} onPress={saveBio}>
              <Text style={styles.saveText}>Save</Text>
            </Pressable>
            <Pressable
              style={styles.cancelButton}
              onPress={() => {
                setBioDraft(current.bio);
                setIsEditing(false);
              }}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <>
          <Text style={styles.bio}>{current.bio}</Text>
          <Pressable
            onPress={() => {
              setBioDraft(current.bio);
              setIsEditing(true);
            }}
          >
            <Text style={styles.editLink}>Edit Bio</Text>
          </Pressable>
        </>
      )}

      {/* Skills */}
      <Text style={styles.sectionLabel}>Skills</Text>
      <View style={styles.skillsRow}>
        {current.skills.map((skill, index) => (
          <View key={index} style={styles.skillBadge}>
            <Text style={styles.skillText}>{skill}</Text>
          </View>
        ))}
      </View>

      {/* Week 5: remove this student from the directory */}
      <Pressable style={styles.removeButton} onPress={handleRemove}>
        <Text style={styles.removeText}>Remove from Directory</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    margin: 12,
    padding: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  name: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0D1F4E",
    marginBottom: 2,
  },
  department: {
    fontSize: 13,
    color: "#0D9488",
    marginBottom: 6,
  },
  idBadge: {
    fontSize: 11,
    color: "#0D9488",
    backgroundColor: "#E1F5EE",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 14,
  },
  bioInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    color: "#334155",
    minHeight: 70,
    textAlignVertical: "top",
  },
  saveButton: {
    backgroundColor: "#0D9488",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  saveText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  cancelButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  cancelText: {
    color: "#64748B",
    fontSize: 13,
    fontWeight: "600",
  },
  editLink: {
    fontSize: 12,
    color: "#0D9488",
    fontWeight: "600",
    marginBottom: 14,
  },
  divider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginBottom: 14,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
  },
  bio: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 20,
    marginBottom: 14,
  },
  skillsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  skillBadge: {
    backgroundColor: "#EFF6FF",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: "#BFDBFE",
  },
  skillText: {
    fontSize: 12,
    color: "#1D4ED8",
    fontWeight: "500",
  },
  removeButton: {
    marginTop: 16,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#EF4444",
  },
  removeText: {
    color: "#EF4444",
    fontSize: 13,
    fontWeight: "600",
  },
});
