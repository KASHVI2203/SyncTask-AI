import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Task } from '../types/task';
import { emitToggleSubtask } from '../sockets/socket';

export function SubtaskChecklist({ task }: { task: Task }) {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Subtasks</Text>
      {task.subtasks.map((subtask) => (
        <Pressable
          key={subtask._id}
          style={styles.row}
          onPress={() => emitToggleSubtask(task._id, subtask._id, !subtask.done)}
        >
          <Text style={styles.checkbox}>{subtask.done ? '[x]' : '[ ]'}</Text>
          <Text style={[styles.label, subtask.done && styles.labelDone]}>{subtask.title}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 16 },
  heading: { color: '#e5e7eb', fontSize: 13, fontWeight: '700', marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  checkbox: { color: '#9ca3af', width: 32, fontFamily: 'monospace' },
  label: { color: '#f9fafb', fontSize: 14 },
  labelDone: { color: '#6b7280', textDecorationLine: 'line-through' },
});
