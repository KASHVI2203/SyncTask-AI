import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useTaskStore } from '../../src/store/taskStore';
import { useAuthStore } from '../../src/store/authStore';
import { SubtaskChecklist } from '../../src/components/SubtaskChecklist';
import { StatusActionSheet } from '../../src/components/StatusActionSheet';

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const task = useTaskStore((s) => s.tasks.find((t) => t._id === id));
  const role = useAuthStore((s) => s.user?.role);

  if (!task || !role) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Task not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingTop: 60 }}>
      <Text style={styles.title}>{task.title}</Text>
      <Text style={styles.meta}>
        Status: {task.status} · Team: {task.team}
      </Text>
      {!!task.description && <Text style={styles.description}>{task.description}</Text>}

      <SubtaskChecklist task={task} />
      <StatusActionSheet task={task} role={role} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111827' },
  title: { color: '#f9fafb', fontSize: 20, fontWeight: '800' },
  meta: { color: '#9ca3af', fontSize: 13, marginTop: 4 },
  description: { color: '#d1d5db', fontSize: 14, marginTop: 12 },
});
