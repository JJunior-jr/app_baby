
import { ActiveSessionPill } from './components/ActiveSessionPill';
import React, { useEffect, useMemo, Suspense, lazy } from 'react';
import { StatusBar } from './components/StatusBar';
import { BottomNav, TabType } from './components/BottomNav';
import { ToastHost } from './components/ToastHost';
import { remindersService } from './services/reminders';
import { useAppStore } from './services/store';
import { sharingService } from './services/sharingService';
import { isDaytimeInBrazil } from './services/brazilTime';
import { ActivationChecklistItem, FocusAreaId } from './services/onboarding';
import { resolveBabyProfile } from './utils/babyName';
import { LogOut, Shield } from 'lucide-react';

// Dynamic Screen Imports (Code Splitting for Mobile PWA/TWA Performance)
const HomeScreen = lazy(() => import('./components/HomeScreen').then((m) => ({ default: m.HomeScreen })));
const DiaryScreen = lazy(() => import('./components/DiaryScreen').then((m) => ({ default: m.DiaryScreen })));
const RoutinesScreen = lazy(() => import('./components/RoutinesScreen').then((m) => ({ default: m.RoutinesScreen })));
const InsightsScreen = lazy(() => import('./components/InsightsScreen').then((m) => ({ default: m.InsightsScreen })));
const HealthScreen = lazy(() => import('./components/HealthScreen').then((m) => ({ default: m.HealthScreen })));
const AlbumsView = lazy(() => import('./components/AlbumsView').then((m) => ({ default: m.AlbumsView })));
const DailySummaryGuestScreen = lazy(() => import('./components/DailySummaryGuestScreen').then((m) => ({ default: m.DailySummaryGuestScreen })));

// Dynamic Modal & Heavy Component Imports
const ActivityBottomSheet = lazy(() => import('./components/modals/ActivityBottomSheet').then((m) => ({ default: m.ActivityBottomSheet })));
const BreastfeedingModal = lazy(() => import('./components/modals/BreastfeedingModal').then((m) => ({ default: m.BreastfeedingModal })));
const DiaperModal = lazy(() => import('./components/modals/DiaperModal').then((m) => ({ default: m.DiaperModal })));
const SleepModal = lazy(() => import('./components/modals/SleepModal').then((m) => ({ default: m.SleepModal })));
const MealModal = lazy(() => import('./components/modals/MealModal').then((m) => ({ default: m.MealModal })));
const FilterModal = lazy(() => import('./components/modals/FilterModal').then((m) => ({ default: m.FilterModal })));
const ManageActivitiesModal = lazy(() => import('./components/modals/ManageActivitiesModal').then((m) => ({ default: m.ManageActivitiesModal })));
const NewActivityModal = lazy(() => import('./components/modals/NewActivityModal').then((m) => ({ default: m.NewActivityModal })));
const AuthModal = lazy(() => import('./components/modals/AuthModal').then((m) => ({ default: m.AuthModal })));
const DockerVpsGuideModal = lazy(() => import('./components/modals/DockerVpsGuideModal').then((m) => ({ default: m.DockerVpsGuideModal })));
const CalendarSyncModal = lazy(() => import('./components/modals/CalendarSyncModal').then((m) => ({ default: m.CalendarSyncModal })));
const PermissionsDiagnosticsModal = lazy(() => import('./components/modals/PermissionsDiagnosticsModal').then((m) => ({ default: m.PermissionsDiagnosticsModal })));
const FeedbackPromptModal = lazy(() => import('./components/modals/FeedbackPromptModal').then((m) => ({ default: m.FeedbackPromptModal })));
const FeedbackManagementModal = lazy(() => import('./components/modals/FeedbackManagementModal').then((m) => ({ default: m.FeedbackManagementModal })));
const OfflineSyncModal = lazy(() => import('./components/modals/OfflineSyncModal').then((m) => ({ default: m.OfflineSyncModal })));
const NotificationCenterModal = lazy(() => import('./components/modals/NotificationCenterModal').then((m) => ({ default: m.NotificationCenterModal })));
const ThemeModal = lazy(() => import('./components/modals/ThemeModal').then((m) => ({ default: m.ThemeModal })));
const EditActivityModal = lazy(() => import('./components/modals/EditActivityModal').then((m) => ({ default: m.EditActivityModal })));
const FamilySharingModal = lazy(() => import('./components/modals/FamilySharingModal').then((m) => ({ default: m.FamilySharingModal })));
const GuestTokenModal = lazy(() => import('./components/modals/GuestTokenModal').then((m) => ({ default: m.GuestTokenModal })));
const SettingsSidebar = lazy(() => import('./components/SettingsSidebar').then((m) => ({ default: m.SettingsSidebar })));
const OnboardingFlow = lazy(() => import('./components/OnboardingFlow').then((m) => ({ default: m.OnboardingFlow })));
const ActivationChecklistModal = lazy(() => import('./components/ActivationChecklistCard').then((m) => ({ default: m.ActivationChecklistModal })));

// Lightweight Loading Spinner Fallback for Smooth View Switching
const ScreenFallback = () => (
  <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-3 min-h-[300px]">
    <div className="w-8 h-8 border-3 border-[var(--color-accent)]/30 border-t-[var(--color-accent)] rounded-full animate-spin" />
    <span className="text-xs font-semibold text-[var(--color-text-secondary)] tracking-wide animate-pulse">
      Carregando...
    </span>
  </div>
);

export default function App() {
  const {
    activeTab,
    selectedDate,
    selectedFilter,
    currentPalette,
    activeModal,
    activities,
    customActivities,
    dailySummary,
    currentUser,
    syncStatus,
    pendingAlarmsCount,
    feedbackTriggerContext,
    themeModalSection,
    editingActivity,
    modalData,
    currentPlanId,
    albums,
    shareTokens,
    guestSession,
    onboardingState,

    setActiveTab,
    setSelectedDate,
    setSelectedFilter,
    setCurrentUser,
    updateUserProfile,
    reopenOnboarding,
    dismissOnboardingChecklist,
    openModal,
    closeModal,
    openThemeModal,
    openEditActivityModal,

    setSubscriptionPlan,
    createPhotoAlbum,
    deletePhotoAlbum,
    addPhotoToAlbum,
    deletePhotoFromAlbum,
    createShareToken,
    updateShareTokenStatus,
    deleteShareToken,
    redeemShareToken,
    exitGuestMode,

    loadData,
    saveBreastfeeding,
    saveFormula,
    saveDiaper,
    saveSleep,
    saveMeal,
    quickTrack,
    deleteActivity,
    updateActivity,
    createCustomActivity,
    deleteCustomActivity,
    checkForFeedbackPrompt,
    initStore,
  } = useAppStore();

  useEffect(() => {
    const cleanup = initStore();
    return cleanup;
  }, [initStore]);

  const guestAllowedTabs = useMemo<TabType[] | undefined>(() => {
    if (!guestSession) return undefined;
    const tabs: TabType[] = [];
    const scopes = guestSession.grantedScopes;
    if (scopes.includes('daily_summary')) tabs.push('resumo');
    if (scopes.includes('album_specific') || scopes.includes('albums_all')) tabs.push('albuns');
    if (scopes.includes('screen_diary')) tabs.push('diario');
    if (scopes.includes('screen_routines')) tabs.push('rotinas');
    if (scopes.includes('screen_insights')) tabs.push('insights');
    if (scopes.includes('screen_health')) tabs.push('saude');
    return tabs;
  }, [guestSession]);

  const permittedGuestAlbums = useMemo(() => {
    if (!guestSession) return [];
    return sharingService.getPermittedAlbumsForGuest(guestSession, albums);
  }, [guestSession, albums]);

  const handleChecklistAction = (stepId: ActivationChecklistItem['id']) => {
    if (stepId === 'profile') {
      reopenOnboarding(0);
    } else if (stepId === 'first_activity') {
      openModal('activitySheet');
    } else if (stepId === 'personalize') {
      openThemeModal('colors');
    } else if (stepId === 'share_sync') {
      openModal('familySharing', { initialTab: 'tokens' });
    }
  };

  const handleFinishOnboarding = (focusAreas: FocusAreaId[]) => {
    const firstGauge = focusAreas.find(
      (f): f is 'sono' | 'amamentacao' | 'fralda' =>
        f === 'sono' || f === 'amamentacao' || f === 'fralda'
    );
    if (firstGauge) {
      try {
        localStorage.setItem('babyjohn_gauge_subview', firstGauge);
        localStorage.setItem('babyjohn_home_view', 'gauge');
      } catch {}
      window.dispatchEvent(new CustomEvent('babyjohn:gauge-subview', { detail: firstGauge }));
      setActiveTab('inicio');
    } else if (focusAreas.includes('rotina')) {
      setActiveTab('rotinas');
    } else {
      setActiveTab('inicio');
    }
  };

  const handleTriggerOnboardingFirstAction = async (
    type: 'sono' | 'amamentacao' | 'fralda' | 'rotina'
  ) => {
    if (type === 'sono') {
      await saveSleep({
        sleepType: isDaytimeInBrazil() ? 'soneca' : 'noturno',
        isInProgress: false,
        notes: 'Primeiro registro pelo guia inicial',
      });
    } else if (type === 'amamentacao') {
      await saveFormula({
        offeredMl: 150,
        leftoverMl: 0,
        consumedMl: 150,
        consumedPercentage: 100,
        milkType: 'formula',
        notes: 'Primeiro registro pelo guia inicial',
      });
    } else if (type === 'fralda') {
      await saveDiaper({
        diaperType: 'xixi',
        notes: 'Primeiro registro pelo guia inicial',
      });
    } else {
      await saveMeal({
        mealType: 'lanche',
        foodName: 'Fruta amassada',
        amount: '90g',
        amountUnit: 'g',
        amountValue: 90,
        notes: 'Primeiro registro pelo guia inicial',
      });
    }
  };

  return (
    <div
      className="min-h-screen h-[100dvh] w-full flex justify-center items-stretch font-sans selection:bg-[var(--color-accent)]/30 selection:text-[var(--color-text-primary)] overflow-hidden transition-colors duration-300 relative"
      style={{
        backgroundColor: currentPalette.dominant,
        color: currentPalette.textPrimary,
      }}
    >
      {/* Mobile Device Frame Container - Solid Minimalist Theme */}
      <main
        className="w-full max-w-[430px] landscape:max-w-xl sm:max-w-md md:max-w-lg lg:max-w-xl h-full max-h-[100dvh] flex flex-col relative shadow-2xl mx-auto overflow-hidden transition-all duration-200 border-x z-10"
        data-purpose="mobile-viewport"
        style={{
          backgroundColor: currentPalette?.dominant || 'var(--color-dominant)',
          borderColor: currentPalette?.border || 'var(--color-border)',
          color: currentPalette?.textPrimary || 'var(--color-text-primary)',
        }}
      >
        {/* App Sync Status Bar */}
        <div className="relative z-20">
          <StatusBar onOpenOfflineSync={() => openModal('offlineSync')} />
          {guestSession && (
            <div className="px-3.5 py-2 bg-[var(--color-secondary)] border-b border-[var(--color-accent)]/40 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <Shield className="w-3.5 h-3.5 text-[var(--color-accent-fg)] shrink-0" />
                <span className="text-[var(--color-card-text)]/80 truncate">
                  Convidado: <strong className="text-[var(--color-card-text)]">{guestSession.tokenLabel}</strong> · {guestSession.tokenCode}
                </span>
              </div>
              <button
                type="button"
                onClick={exitGuestMode}
                className="px-2.5 py-1 rounded-lg bg-[var(--color-dominant)] hover:bg-[var(--color-secondary-elevated)] border border-[var(--color-border)] text-xs font-semibold text-[var(--color-text-primary)] flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <LogOut className="w-3 h-3" />
                <span>Sair</span>
              </button>
            </div>
          )}
        </div>

        {/* Dynamic Screen Tabs Container */}
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative z-10">
          <Suspense fallback={<ScreenFallback />}>
            {!guestSession && activeTab === 'inicio' && (
              <HomeScreen
                currentUser={currentUser}
                activities={activities}
                onOpenAuth={() => openModal('auth')}
                onOpenDockerGuide={() => openModal('dockerGuide')}
                onOpenManageActivities={() => openModal('settingsSidebar')}
                onOpenNewActivity={() => openModal('newActivity')}
                onOpenActivitySheet={() => openModal('activitySheet')}
                onOpenSleepModal={() => openModal('sleep')}
                onOpenBreastfeedingModal={() => openModal('breastfeeding')}
                onOpenDiaperModal={() => openModal('diaper')}
                onOpenMealModal={() => openModal('meal')}
                onQuickTrack={quickTrack}
                onSaveFormula={saveFormula}
                onSaveBreastfeeding={saveBreastfeeding}
                onSaveDiaper={saveDiaper}
                customActivities={customActivities}
                onOpenFeedback={() => openModal('feedbackManagement')}
                onOpenOfflineSync={() => openModal('offlineSync')}
                onOpenNotificationCenter={() => openModal('notificationCenter')}
                onOpenFamilySharing={() => openModal('familySharing', { initialTab: 'albuns' })}
                onboardingState={onboardingState}
                onOpenChecklist={() => openModal('checklist')}
                onActionChecklistStep={handleChecklistAction}
                onDismissChecklist={dismissOnboardingChecklist}
              />
            )}

            {guestSession && activeTab === 'resumo' && (
              <DailySummaryGuestScreen
                guestSession={guestSession}
                activities={activities}
                dailySummary={dailySummary}
                permittedAlbums={permittedGuestAlbums}
                onNavigateTab={setActiveTab}
              />
            )}

            {guestSession && activeTab === 'albuns' && (
              <AlbumsView
                albums={permittedGuestAlbums}
                readOnly
                babyName={guestSession.babyName}
              />
            )}

            {activeTab === 'diario' && (!guestSession || guestSession.grantedScopes.includes('screen_diary')) && (
              <DiaryScreen
                activities={activities}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                selectedFilter={selectedFilter}
                onSelectFilter={setSelectedFilter}
                onOpenFilterModal={() => openModal('filter')}
                onOpenActivitySheet={() => openModal('activitySheet')}
                onDeleteActivity={deleteActivity}
                onUpdateActivity={updateActivity}
                onEditActivity={openEditActivityModal}
                dailySummary={dailySummary}
                onOpenCalendarSync={() => openModal('calendarSync')}
                readOnly={Boolean(guestSession)}
                onOpenSharing={() => openModal('familySharing', { initialTab: 'tokens' })}
              />
            )}

            {activeTab === 'rotinas' && (!guestSession || guestSession.grantedScopes.includes('screen_routines')) && (
              <RoutinesScreen
                onOpenCalendarSync={() => openModal('calendarSync')}
                onOpenDiagnostics={() => openModal('diagnostics')}
                onOpenFeedback={() => openModal('feedbackManagement')}
                onOpenOfflineSync={() => openModal('offlineSync')}
                readOnly={Boolean(guestSession)}
              />
            )}

            {activeTab === 'insights' && (!guestSession || guestSession.grantedScopes.includes('screen_insights')) && (
              <InsightsScreen />
            )}

            {activeTab === 'saude' && (!guestSession || guestSession.grantedScopes.includes('screen_health')) && (
              <HealthScreen />
            )}
          </Suspense>
        </div>

        {/* Mobile Bottom Navigation Bar (Persistent across all registration screens) - Floating glass dock */}
        <div className="shrink-0 z-30 w-full px-3 pb-3 pt-1 pointer-events-none">
          <div className="pointer-events-auto w-full max-w-[400px] landscape:max-w-[480px] sm:max-w-[440px] mx-auto">
            <ToastHost />
            <div className="flex justify-center">
              <ActiveSessionPill hidden={activeTab === 'inicio'} onOpen={() => setActiveTab('inicio')} />
            </div>
            <BottomNav
              activeTab={activeTab}
              onTabChange={setActiveTab}
              allowedTabs={guestAllowedTabs}
            />
          </div>
        </div>

        {/* Modals & Bottom Sheets (Wrapped in Suspense fallback={null}) */}
        <Suspense fallback={null}>
          <ActivityBottomSheet
            isOpen={activeModal === 'activitySheet'}
            onClose={closeModal}
            onSelectActivity={(type) => {
              if (type === 'sono') openModal('sleep');
              else if (type === 'amamentacao') openModal('breastfeeding');
              else if (type === 'fralda') openModal('diaper');
              else if (type === 'comeu') openModal('meal');
            }}
            onQuickDiaper={(type) => {
              closeModal();
              void saveDiaper({ diaperType: type });
            }}
          />

          <BreastfeedingModal
            isOpen={activeModal === 'breastfeeding'}
            onClose={closeModal}
            onSave={saveBreastfeeding}
          />

          <DiaperModal
            isOpen={activeModal === 'diaper'}
            onClose={closeModal}
            onSave={saveDiaper}
          />

          <SleepModal
            isOpen={activeModal === 'sleep'}
            onClose={closeModal}
            onSave={saveSleep}
          />

          <MealModal
            isOpen={activeModal === 'meal'}
            onClose={closeModal}
            onSave={saveMeal}
          />

          <FilterModal
            isOpen={activeModal === 'filter'}
            onClose={closeModal}
            selectedFilter={selectedFilter}
            onSelectFilter={setSelectedFilter}
          />

          <ManageActivitiesModal
            isOpen={activeModal === 'manageActivities'}
            onClose={closeModal}
            activities={customActivities}
            onDeleteActivity={deleteCustomActivity}
            onOpenNewActivity={() => openModal('newActivity')}
            onOpenCalendarSync={() => openModal('calendarSync')}
            onOpenDiagnostics={() => openModal('diagnostics')}
            onOpenFeedback={() => openModal('feedbackManagement')}
            onOpenOfflineSync={() => openModal('offlineSync')}
            initialTab="reminders"
            initialSubTab="colors"
            onOpenSidebar={() => openModal('settingsSidebar')}
          />

          <ThemeModal
            isOpen={activeModal === 'theme'}
            section={themeModalSection || 'colors'}
            onClose={closeModal}
          />

          <NewActivityModal
            isOpen={activeModal === 'newActivity'}
            onClose={closeModal}
            onCreate={createCustomActivity}
          />

          <AuthModal
            isOpen={activeModal === 'auth'}
            onClose={closeModal}
            currentUser={currentUser}
            onUserChange={setCurrentUser}
            onUpdateProfile={updateUserProfile}
            onOpenGuestTokenEntry={() => openModal('guestTokenEntry')}
            onOpenOnboarding={() => reopenOnboarding(0)}
          />

          <DockerVpsGuideModal
            isOpen={activeModal === 'dockerGuide'}
            onClose={closeModal}
          />

          <CalendarSyncModal
            isOpen={activeModal === 'calendarSync'}
            onClose={closeModal}
            onTriggerFeedback={() => checkForFeedbackPrompt('calendar')}
          />

          <PermissionsDiagnosticsModal
            isOpen={activeModal === 'diagnostics'}
            onClose={closeModal}
            onOpenCalendarSync={() => openModal('calendarSync')}
          />

          <FeedbackPromptModal
            isOpen={activeModal === 'feedbackPrompt'}
            onClose={closeModal}
            triggerContext={feedbackTriggerContext}
            userName={currentUser?.name || 'Papai/Mamãe'}
            userEmail={currentUser?.email || ''}
            onFeedbackSubmitted={loadData}
          />

          <FeedbackManagementModal
            isOpen={activeModal === 'feedbackManagement'}
            onClose={closeModal}
            onOpenNewFeedback={() => openModal('feedbackPrompt')}
          />

          <OfflineSyncModal
            isOpen={activeModal === 'offlineSync'}
            onClose={closeModal}
            onSyncComplete={loadData}
          />

          <NotificationCenterModal
            isOpen={activeModal === 'notificationCenter'}
            onClose={closeModal}
          />

          <EditActivityModal
            isOpen={activeModal === 'editActivity'}
            onClose={closeModal}
            activity={editingActivity}
            onSave={(id, updates) => updateActivity(id, updates)}
          />

          <FamilySharingModal
            isOpen={activeModal === 'familySharing'}
            onClose={closeModal}
            initialTab={modalData?.initialTab || 'albuns'}
            preselectedAlbumId={modalData?.albumId || null}
            currentPlanId={currentPlanId}
            albums={albums}
            shareTokens={shareTokens}
            babyName={resolveBabyProfile(currentUser, onboardingState).inlineName}
            authorName={currentUser?.name || 'Papai & Mamãe'}
            onChangePlan={setSubscriptionPlan}
            onCreateAlbum={createPhotoAlbum}
            onDeleteAlbum={deletePhotoAlbum}
            onAddPhoto={addPhotoToAlbum}
            onDeletePhoto={deletePhotoFromAlbum}
            onCreateToken={createShareToken}
            onUpdateTokenStatus={updateShareTokenStatus}
            onDeleteToken={deleteShareToken}
            onPreviewAsGuest={(code) => redeemShareToken(code)}
            onOpenGuestEntry={() => openModal('guestTokenEntry')}
          />

          <GuestTokenModal
            isOpen={activeModal === 'guestTokenEntry'}
            onClose={closeModal}
            availableTokens={shareTokens}
            onRedeemToken={redeemShareToken}
          />

          {/* Lateral Settings Sidebar / Navbar */}
          <SettingsSidebar
            isOpen={activeModal === 'settingsSidebar'}
            onClose={closeModal}
            onNavigateTo={(section) => {
              if (section === 'colors') openThemeModal('colors');
              else if (section === 'typography') openThemeModal('typography');
              else if (section === 'shapes') openThemeModal('shapes');
              else if (section === 'reminders') openModal('manageActivities');
              else if (section === 'calendar') openModal('calendarSync');
              else if (section === 'diagnostics') openModal('diagnostics');
              else if (section === 'notifications') openModal('notificationCenter');
              else if (section === 'sync' || section === 'offline') openModal('offlineSync');
              else if (section === 'feedback' || section === 'suggestions') openModal('feedbackManagement');
              else if (section === 'docker') openModal('dockerGuide');
              else if (section === 'familySharing') openModal('familySharing', { initialTab: 'albuns' });
              else if (section === 'guestTokenEntry') openModal('guestTokenEntry');
              else if (section === 'onboarding') reopenOnboarding(0);
            }}
            activeRemindersCount={remindersService.getActiveCount()}
            pendingAlarmsCount={pendingAlarmsCount}
            syncPendingCount={syncStatus.pendingCount}
            isOnline={syncStatus.isOnline}
            isSyncing={syncStatus.isSyncing}
          />

          <ActivationChecklistModal
            isOpen={activeModal === 'checklist'}
            onClose={closeModal}
            onboardingState={onboardingState}
            activities={activities}
            onActionStep={handleChecklistAction}
            onDismiss={dismissOnboardingChecklist}
          />

          <OnboardingFlow
            isOpen={!guestSession && onboardingState.status === 'pending'}
            currentUser={currentUser}
            onUpdateProfile={updateUserProfile}
            onTriggerFirstAction={handleTriggerOnboardingFirstAction}
            onFinish={handleFinishOnboarding}
            onSkip={() => setActiveTab('inicio')}
          />
        </Suspense>
      </main>
    </div>
  );
}


