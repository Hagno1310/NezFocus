import type { AndroidNativeProps } from '@react-native-community/datetimepicker';

type Picker = typeof import('@react-native-community/datetimepicker');

// S-TASK-03 `date-picker` / `time-picker`: the Android dialogs. Loaded on first use — the package
// looks its native module up at import (getEnforcing), so a dev client built before it was added
// would crash at launch; there the dialog just does not open (false).
export function openAndroidPicker(options: AndroidNativeProps): boolean {
  try {
    const { DateTimePickerAndroid } =
      require('@react-native-community/datetimepicker') as Picker;
    DateTimePickerAndroid.open(options);
    return true;
  } catch {
    return false;
  }
}
