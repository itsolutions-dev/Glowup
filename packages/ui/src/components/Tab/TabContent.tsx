import React from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { useTheme } from "../../providers/ThemeProvider";

export interface TabContentProps {
  /** Position of the child to show; the others are not mounted. */
  activeTab: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const TabContent = ({
  activeTab,
  children,
  style,
  testID,
}: TabContentProps) => {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.background },
        style,
      ]}
      testID={testID}
    >
      {React.Children.map(children, (child, index) => {
        if (index !== activeTab) return null;

        return <View style={styles.contentFrame}>{child}</View>;
      })}
    </View>
  );
};

export default TabContent;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentFrame: {
    flex: 1,
    padding: 16,
  },
});
