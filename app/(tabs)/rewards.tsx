import { BadgeCard } from '@/components/rewards/badge-card';
import { BadgeDetailModal } from '@/components/rewards/badge-detail-modal';
import { LevelProgressBar } from '@/components/rewards/level-progress-bar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useRewards } from '@/context/rewards-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { Badge } from '@/types/reward';
import { RewardCategory } from '@/types/reward';
import React, { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

type TabType = 'all' | RewardCategory;

export default function RewardsScreen() {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];
    const { badges } = useRewards();
    const [selectedTab, setSelectedTab] = useState<TabType>('all');
    const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);

    const tabs: { id: TabType; label: string; icon: string }[] = [
        { id: 'all', label: 'All', icon: 'square.grid.2x2.fill' },
        { id: RewardCategory.MILESTONES, label: 'Milestones', icon: 'flag.fill' },
        { id: RewardCategory.STEPS, label: 'Steps', icon: 'figure.walk' },
        { id: RewardCategory.WORKOUTS, label: 'Workouts', icon: 'dumbbell.fill' },
        { id: RewardCategory.CONSISTENCY, label: 'Streaks', icon: 'flame.fill' },
    ];

    const filteredBadges =
        selectedTab === 'all'
            ? badges
            : badges.filter((badge) => badge.category === selectedTab);

    const unlockedCount = filteredBadges.filter((b) => b.earnedAt).length;
    const totalCount = filteredBadges.length;

    return (
        <ThemedView style={styles.container}>
            {/* Header */}
            <ThemedView style={styles.header}>
                <ThemedText type="title" style={styles.title}>
                    Rewards
                </ThemedText>
                <ThemedText style={styles.subtitle}>
                    Unlock badges and trophies by completing challenges!
                </ThemedText>
            </ThemedView>

            {/* Level Progress */}
            <LevelProgressBar />

            {/* Stats Summary */}
            <View style={styles.statsRow}>
                <View style={styles.statBox}>
                    <IconSymbol name="trophy.fill" size={24} color="#FFD700" />
                    <ThemedText type="defaultSemiBold" style={styles.statNumber}>
                        {unlockedCount}
                    </ThemedText>
                    <ThemedText style={styles.statLabel}>Unlocked</ThemedText>
                </View>
                <View style={styles.statBox}>
                    <IconSymbol name="lock.fill" size={24} color="#999" />
                    <ThemedText type="defaultSemiBold" style={styles.statNumber}>
                        {totalCount - unlockedCount}
                    </ThemedText>
                    <ThemedText style={styles.statLabel}>Locked</ThemedText>
                </View>
                <View style={styles.statBox}>
                    <IconSymbol name="percent" size={24} color={colors.tint} />
                    <ThemedText type="defaultSemiBold" style={styles.statNumber}>
                        {totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0}%
                    </ThemedText>
                    <ThemedText style={styles.statLabel}>Complete</ThemedText>
                </View>
            </View>

            {/* Category Tabs */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.tabsContainer}
                contentContainerStyle={styles.tabsContent}>
                {tabs.map((tab) => (
                    <TouchableOpacity
                        key={tab.id}
                        style={[
                            styles.tab,
                            selectedTab === tab.id && {
                                backgroundColor: colors.tint,
                            },
                        ]}
                        onPress={() => setSelectedTab(tab.id)}>
                        <IconSymbol
                            name={tab.icon as any}
                            size={18}
                            color={selectedTab === tab.id ? '#fff' : colors.text}
                        />
                        <ThemedText
                            style={[
                                styles.tabText,
                                selectedTab === tab.id && styles.tabTextActive,
                            ]}>
                            {tab.label}
                        </ThemedText>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Badges Grid */}
            <FlatList
                data={filteredBadges}
                keyExtractor={(item) => item.id}
                numColumns={2}
                columnWrapperStyle={styles.row}
                contentContainerStyle={styles.gridContent}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                    <View style={styles.badgeWrapper}>
                        <BadgeCard badge={item} onPress={() => setSelectedBadge(item)} />
                    </View>
                )}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <IconSymbol name="tray.fill" size={60} color="#999" />
                        <ThemedText type="subtitle" style={styles.emptyTitle}>
                            No Badges Found
                        </ThemedText>
                        <ThemedText style={styles.emptyDescription}>
                            Complete challenges to unlock badges in this category!
                        </ThemedText>
                    </View>
                }
            />

            {/* Badge Detail Modal */}
            <BadgeDetailModal
                visible={!!selectedBadge}
                badge={selectedBadge}
                onClose={() => setSelectedBadge(null)}
            />
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        padding: 20,
        paddingTop: 60,
    },
    title: {
        marginBottom: 8,
    },
    subtitle: {
        opacity: 0.7,
        fontSize: 14,
    },
    statsRow: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        marginVertical: 16,
        gap: 12,
    },
    statBox: {
        flex: 1,
        alignItems: 'center',
        gap: 4,
    },
    statNumber: {
        fontSize: 20,
    },
    statLabel: {
        fontSize: 12,
        opacity: 0.6,
    },
    tabsContainer: {
        maxHeight: 50,
    },
    tabsContent: {
        paddingHorizontal: 20,
        gap: 10,
        paddingBottom: 10,
    },
    tab: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.05)',
    },
    tabText: {
        fontSize: 14,
        fontWeight: '600',
        opacity: 0.6,
    },
    tabTextActive: {
        opacity: 1,
        color: '#fff',
    },
    gridContent: {
        padding: 20,
        paddingTop: 10,
    },
    row: {
        gap: 12,
        marginBottom: 12,
    },
    badgeWrapper: {
        flex: 1,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        paddingHorizontal: 40,
    },
    emptyTitle: {
        marginTop: 16,
        marginBottom: 8,
    },
    emptyDescription: {
        fontSize: 14,
        opacity: 0.7,
        textAlign: 'center',
        lineHeight: 20,
    },
});
