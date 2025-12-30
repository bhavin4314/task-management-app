import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigationTypes';
import TaskItem from '../components/TaskItem';
import { colors } from '../theme/colors';
import { useAuth } from '../hooks/useAuth';
import { taskService } from '../services/taskService';
import { Task } from '../types/task';
import { useLoading } from '../context/LoadingContext';
import { FilterType } from '../types/filter';
import { getDateRange } from '../utils/dateUtils';
import FilterBar from '../components/FilterBar';

const TasksScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user } = useAuth();
  const { setIsLoading } = useLoading();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<FilterType>('today');

  useEffect(() => {
    if (!user) return;

    setIsLoading(true);
    const unsubscribe = taskService.getTasks(user.uid).onSnapshot(
      (querySnapshot) => {
        const tasksData: Task[] = [];
        querySnapshot.forEach((doc) => {
          tasksData.push({ id: doc.id, ...doc.data() } as Task);
        });

        tasksData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setTasks(tasksData);
        setIsLoading(false);
      },
      (error) => {
        console.error('Error fetching tasks:', error);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user, setIsLoading]);

  const filteredTasks = useMemo(() => {
    const { startDate, endDate } = getDateRange(filter);

    return tasks.filter(task => {
      const taskDate = new Date(task.createdAt);
      return taskDate >= startDate && taskDate < endDate;
    });
  }, [filter, tasks]);

  const renderItem = ({ item }: { item: Task }) => (
    <TaskItem
      task={item}
      onPress={() => navigation.navigate('TaskDetail', { taskId: item.id })}
    />
  );

  return (
    <View style={styles.container}>
      <FilterBar activeFilter={filter} onFilterChange={setFilter} />

      <FlatList
        data={filteredTasks}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No tasks found for this period.</Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('TaskForm', {})}
        activeOpacity={0.8}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: 80,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    backgroundColor: colors.primary,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  fabText: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: '300',
    marginTop: -4,
  },
});

export default TasksScreen;