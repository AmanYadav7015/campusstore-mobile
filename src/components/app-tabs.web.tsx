import { Tabs, TabList, TabTrigger, TabSlot, TabTriggerSlotProps, TabListProps } from 'expo-router/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CampusColors as C } from '@/constants/campus';

// Web version of the tab bar: a phone-style bottom bar (native uses NativeTabs).
export default function AppTabs() {
  return (
    <Tabs style={styles.root}>
      <TabSlot style={styles.slot} />
      <TabList asChild>
        <BottomBar>
          <TabTrigger name="home" href="/" asChild>
            <TabButton icon="🏠">Home</TabButton>
          </TabTrigger>
          <TabTrigger name="explore" href="/explore" asChild>
            <TabButton icon="🧭">Explore</TabButton>
          </TabTrigger>
        </BottomBar>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = TabTriggerSlotProps & { icon: string };

export function TabButton({ children, isFocused, icon, ref, ...props }: TabButtonProps) {
  return (
    <Pressable {...props} style={({ pressed }) => [styles.tabButton, pressed && styles.pressed]}>
      <Text style={[styles.tabIcon, !isFocused && styles.dimmed]}>{icon}</Text>
      <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>{children}</Text>
      <View style={[styles.indicator, isFocused && styles.indicatorActive]} />
    </Pressable>
  );
}

export function BottomBar(props: TabListProps) {
  return <View {...props} style={styles.bar} />;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  slot: {
    flex: 1,
  },
  bar: {
    flexDirection: 'row',
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingTop: 6,
    paddingBottom: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  tabIcon: {
    fontSize: 20,
  },
  dimmed: {
    opacity: 0.45,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: C.textMuted,
    marginTop: 2,
  },
  tabLabelActive: {
    color: C.primary,
    fontWeight: '800',
  },
  indicator: {
    width: 24,
    height: 3,
    borderRadius: 2,
    marginTop: 4,
    backgroundColor: 'transparent',
  },
  indicatorActive: {
    backgroundColor: C.primary,
  },
});
