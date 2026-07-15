import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Role, Task, TaskStatus } from '../types/task';
import { emitUpdateStatus } from '../sockets/socket';

// Mirrors backend/src/services/taskStateMachine.js — keep in sync.
const TRANSITIONS: Record<TaskStatus, Partial<Record<Role, TaskStatus[]>>> = {
  New: { dev: ['In Progress'] },
  'In Progress': { dev: ['On Hold', 'In Test'] },
  'On Hold': { dev: ['In Progress'] },
  'In Test': { dev: ['In Progress', 'QA In Progress'] }, // "QA In Progress" = handoff to QA
  'QA In Progress': { qa: ['Ready for Prod', 'Blocker', 'Reopen'] },
  'Ready for Prod': {},
  Blocker: {},
  Reopen: {},
};

export function StatusActionSheet({ task, role }: { task: Task; role: Role }) {
  const nextStatuses = TRANSITIONS[task.status]?.[role] || [];

  if (nextStatuses.length === 0) return null;

  async function handlePress(newStatus: TaskStatus) {
    try {
      await emitUpdateStatus(task._id, newStatus);
    } catch (err: any) {
      Alert.alert('Transition failed', err.message);
    }
  }

  return (
    <View style={styles.row}>
      {nextStatuses.map((status) => (
        <Pressable key={status} style={styles.button} onPress={() => handlePress(status)}>
          <Text style={styles.buttonText}>
            {status === 'QA In Progress' ? 'Send to QA' : status}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  button: { backgroundColor: '#2563eb', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 6 },
  buttonText: { color: '#f9fafb', fontSize: 13, fontWeight: '600' },
});
