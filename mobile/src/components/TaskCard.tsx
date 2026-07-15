import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import type { Task } from '../types/task';

export function TaskCard({ task }: { task: Task }) {
  const router = useRouter();
  const doneCount = task.subtasks.filter((s) => s.done).length;

  return (
    <Pressable style={styles.card} onPress={() => router.push(`/task/${task._id}`)}>
      <Text style={styles.title}>{task.title}</Text>
      {task.subtasks.length > 0 && (
        <Text style={styles.progress}>
          ✓ {doneCount}/{task.subtasks.length}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1f2937',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  title: { color: '#f9fafb', fontSize: 14, fontWeight: '600' },
  progress: { color: '#9ca3af', fontSize: 12, marginTop: 4 },
});
