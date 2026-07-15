import { useEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTaskStore } from '../../src/store/taskStore';
import { fetchTasks } from '../../src/api/tasks';
import { connectSocket } from '../../src/sockets/socket';
import { BoardColumn } from '../../src/components/BoardColumn';

const DEV_COLUMNS: { title: string; status: any }[] = [
  { title: 'New', status: 'New' },
  { title: 'In Progress', status: 'In Progress' },
  { title: 'On Hold', status: 'On Hold' },
  { title: 'In Test', status: 'In Test' },
];

export default function DevBoardScreen() {
  const tasks = useTaskStore((s) => s.tasks);
  const setTasks = useTaskStore((s) => s.setTasks);

  useEffect(() => {
    connectSocket().catch(() => {});
    fetchTasks().then(setTasks);
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView horizontal contentContainerStyle={styles.row}>
        {DEV_COLUMNS.map((col) => (
          <BoardColumn key={col.status} title={col.title} status={col.status} tasks={tasks} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111827', paddingTop: 60, paddingHorizontal: 12 },
  row: { paddingBottom: 24 },
});
