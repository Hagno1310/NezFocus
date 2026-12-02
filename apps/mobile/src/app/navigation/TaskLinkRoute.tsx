import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { requestTaskScreen } from '../../domain/tasks/taskNav';
import type { RootStackParamList } from './RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'TaskLink'>;

// SRS 3.1 App Link `/tasks/<id>`: S-TASK-02 in the Home stack, which tells `lost-access` itself.
export function TaskLinkRoute({ navigation, route }: Props) {
  const { taskId } = route.params;
  useEffect(() => {
    // Back to the app first: the request then pushes S-TASK-02 over whatever Home shows.
    navigation.popTo('Main');
    requestTaskScreen({ screen: 'detail', taskId });
  }, [navigation, taskId]);
  return null;
}
