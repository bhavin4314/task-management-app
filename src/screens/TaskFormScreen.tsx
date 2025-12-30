import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { RootStackParamList } from '../types/navigationTypes';
import { colors } from '../theme/colors';
import FormInput from '../components/FormInput';
import FormDropdown from '../components/FormDropdown';
import FormDatePicker from '../components/FormDatePicker';
import { taskService } from '../services/taskService';
import { useAuth } from '../hooks/useAuth';
import { useLoading } from '../context/LoadingContext';
import { Task, TaskPriority, TaskStatus } from '../types/task';
import { Toast } from 'toastify-react-native';

const schema = yup.object().shape({
  title: yup.string().required('Title is required'),
  description: yup.string().required('Description is required'),
  status: yup.mixed<TaskStatus>().oneOf(['todo', 'in_progress', 'completed'] as const).required('Status is required'),
  priority: yup.mixed<TaskPriority>().oneOf(['low', 'medium', 'high'] as const).required('Priority is required'),
  dueDate: yup.string().required('Due date is required'),
});

interface FormData {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
}

const statusOptions = [
  { label: 'Todo', value: 'todo' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Completed', value: 'completed' },
];

const priorityOptions = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
];

const TaskFormScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, 'TaskForm'>>();
  const { user } = useAuth();
  const { setIsLoading } = useLoading();
  const taskId = route.params?.taskId;

  const isEditing = !!taskId;
  const [task, setTask] = useState<Task | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      title: '',
      description: '',
      status: 'todo' as TaskStatus,
      priority: 'medium' as TaskPriority,
      dueDate: '',
    },
    mode: 'onChange',
  });

  useEffect(() => {
    const fetchTask = async () => {
      if (isEditing && taskId) {
        setIsLoading(true);
        try {
          const taskData = await taskService.getTaskById(taskId);
          if (taskData) {
            setTask(taskData);
            reset({
              title: taskData.title,
              description: taskData.description,
              status: taskData.status,
              priority: taskData.priority,
              dueDate: taskData.dueDate,
            });
          }
        } catch (error) {
          console.error('Error fetching task:', error);
          Toast.error('Failed to fetch task');
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchTask();
  }, [isEditing, taskId, reset]);

  const onSubmit = async (data: FormData) => {
    if (!user) return;

    setIsSaving(true);
    try {
      if (isEditing && taskId) {
        await taskService.updateTask(taskId, data);
      } else {
        await taskService.addTask({
          ...data,
          userId: user.uid,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }
      navigation.goBack();
    } catch (error) {
      console.error('Error saving task:', error);
      Toast.error('Failed to save task');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.headerTitle}>{isEditing ? 'Edit Task' : 'New Task'}</Text>

      <FormInput
        name="title"
        control={control}
        label="Task Title"
        placeholder="Enter task title"
        error={errors.title?.message}
      />

      <FormInput
        name="description"
        control={control}
        label="Description"
        placeholder="Enter task description"
        multiline
        numberOfLines={4}
        textAlignVertical="top"
        style={styles.textArea}
        error={errors.description?.message}
      />

      <FormDropdown
        name="status"
        control={control}
        label="Status"
        options={statusOptions}
        error={errors.status?.message}
      />

      <View style={styles.row}>
        <View style={styles.flex1}>
          <FormDropdown
            name="priority"
            control={control}
            label="Priority"
            options={priorityOptions}
            error={errors.priority?.message}
          />
        </View>
        <View style={styles.spacer} />
        <View style={styles.flex1}>
          <FormDatePicker
            name="dueDate"
            control={control}
            label="Due Date"
            error={errors.dueDate?.message}
          />
        </View>
      </View>

      <TouchableOpacity
        style={[styles.submitButton, (!isValid || isSaving) && styles.disabledButton]}
        onPress={handleSubmit(onSubmit)}
        disabled={!isValid || isSaving}
      >
        {isSaving ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={styles.submitButtonText}>
            {isEditing ? 'Update Task' : 'Create Task'}
          </Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 24,
  },
  textArea: {
    height: 100,
    paddingTop: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  flex1: {
    flex: 1,
  },
  spacer: {
    width: 16,
  },
  submitButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  disabledButton: {
    backgroundColor: colors.textSecondary,
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default TaskFormScreen;
