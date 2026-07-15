import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Task, TaskStatus } from '../types/task';
import { TaskCard } from './TaskCard';

export function BoardColumn({ title, status, tasks }: { title: string; status: TaskStatus; tasks: Task[] }) {
  const columnTasks = tasks.filter((t) => t.status === status);

  return (
    <View style={styles.column}>
      <Text style={styles.heading}>
        {title} ({columnTasks.length})
      </Text>
      <ScrollView>
        {columnTasks.map((task) => (
          <TaskCard key={task._id} task={task} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  column: { width: 220, marginRight: 12 },
  heading: { color: '#e5e7eb', fontSize: 13, fontWeight: '700', marginBottom: 8 },
});
