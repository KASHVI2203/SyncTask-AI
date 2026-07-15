import { useEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTaskStore } from '../../src/store/taskStore';
import { fetchTasks } from '../../src/api/tasks';
import { connectSocket } from '../../src/sockets/socket';
import { BoardColumn } from '../../src/components/BoardColumn';

const QA_COLUMNS: { title: string; status: any }[] = [
  { title: 'In Progress', status: 'QA In Progress' },
  { title: 'Ready for Prod', status: 'Ready for Prod' },
  { title: 'Blocker', status: 'Blocker' },
  { title: 'Reopen', status: 'Reopen' },
];

export default function QAQueueScreen() {
  const tasks = useTaskStore((s) => s.tasks);
  const setTasks = useTaskStore((s) => s.setTasks);

  useEffect(() => {
    connectSocket().catch(() => {});
    fetchTasks().then(setTasks);
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView horizontal contentContainerStyle={styles.row}>
        {QA_COLUMNS.map((col) => (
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
