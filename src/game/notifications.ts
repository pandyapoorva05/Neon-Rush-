export interface StageNotification {
  id: number;
  stageIndex: number;
  stageCode: string;
  stageName: string;
}

export type EventNotificationCategory =
  | 'near-miss'
  | 'ulti'
  | 'milestone'
  | 'unlock'
  | 'circuit'
  | 'achievement';

export interface EventNotification {
  id: number;
  category: EventNotificationCategory;
  label: string;
  color: string;
}

export interface NotificationSnapshot {
  stageNotification: StageNotification | null;
  eventNotification: EventNotification | null;
}

type SnapshotListener = (snapshot: NotificationSnapshot) => void;

const STAGE_DURATION_MS = 2000;
const DEFAULT_EVENT_DURATION_MS = 1400;

export class GameplayNotificationManager {
  private activeRunKey = 'run-0';
  private previousStageIndex: number | null = null;
  private announcedEventKeys = new Set<string>();

  private nextId = 1;
  private stageNotification: StageNotification | null = null;
  private eventNotification: EventNotification | null = null;

  private stageTimer: ReturnType<typeof setTimeout> | null = null;
  private eventTimer: ReturnType<typeof setTimeout> | null = null;
  private listeners = new Set<SnapshotListener>();

  subscribe(listener: SnapshotListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getSnapshot(): NotificationSnapshot {
    return {
      stageNotification: this.stageNotification,
      eventNotification: this.eventNotification,
    };
  }

  getPreviousStageIndex(): number | null {
    return this.previousStageIndex;
  }

  private emit(): void {
    const snap = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  private clearStageTimer(): void {
    if (this.stageTimer !== null) {
      clearTimeout(this.stageTimer);
      this.stageTimer = null;
    }
  }

  private clearEventTimer(): void {
    if (this.eventTimer !== null) {
      clearTimeout(this.eventTimer);
      this.eventTimer = null;
    }
  }

  /**
   * Reset all notifications, timers, and transition history for a new run or teardown.
   */
  reset(runKey = 'run-0'): void {
    this.clearStageTimer();
    this.clearEventTimer();
    this.activeRunKey = runKey;
    this.previousStageIndex = null;
    this.announcedEventKeys.clear();

    const changed = this.stageNotification !== null || this.eventNotification !== null;
    this.stageNotification = null;
    this.eventNotification = null;

    if (changed) {
      this.emit();
    }
  }

  dismissStageNotification(): void {
    this.clearStageTimer();
    if (this.stageNotification !== null) {
      this.stageNotification = null;
      this.emit();
    }
  }

  dismissEventNotification(): void {
    this.clearEventTimer();
    if (this.eventNotification !== null) {
      this.eventNotification = null;
      this.emit();
    }
  }

  /**
   * Trigger a stage notification ONLY on an actual stage transition (currentStage !== previousStage).
   * Prevents duplicate notifications across frames, pauses, strict-mode mounts, or condition polling.
   */
  notifyStageTransition(
    currentStageIndex: number,
    stageName: string,
    durationMs = STAGE_DURATION_MS
  ): boolean {
    if (currentStageIndex === this.previousStageIndex) {
      return false;
    }

    const stageEventKey = `stage:${this.activeRunKey}:${currentStageIndex}`;
    if (this.announcedEventKeys.has(stageEventKey)) {
      this.previousStageIndex = currentStageIndex;
      return false;
    }

    this.previousStageIndex = currentStageIndex;
    this.announcedEventKeys.add(stageEventKey);

    this.clearStageTimer();
    const id = this.nextId++;
    const stageCode = `STAGE ${String(currentStageIndex).padStart(2, '0')}`;

    this.stageNotification = {
      id,
      stageIndex: currentStageIndex,
      stageCode,
      stageName,
    };
    this.emit();

    this.stageTimer = setTimeout(() => {
      if (this.stageNotification?.id === id) {
        this.stageNotification = null;
        this.stageTimer = null;
        this.emit();
      }
    }, durationMs);

    return true;
  }

  /**
   * Trigger a single non-stacking gameplay telemetry/event notification.
   * When dedupKey is provided, the same transition event cannot fire twice in the same run.
   */
  notifyEvent(params: {
    category: EventNotificationCategory;
    label: string;
    color?: string;
    dedupKey?: string;
    durationMs?: number;
  }): boolean {
    if (params.dedupKey) {
      const scopedKey = `${this.activeRunKey}:${params.dedupKey}`;
      if (this.announcedEventKeys.has(scopedKey)) {
        return false;
      }
      this.announcedEventKeys.add(scopedKey);
    }

    this.clearEventTimer();
    const id = this.nextId++;
    const duration = params.durationMs ?? DEFAULT_EVENT_DURATION_MS;

    this.eventNotification = {
      id,
      category: params.category,
      label: params.label,
      color: params.color ?? '#C9FF00',
    };
    this.emit();

    this.eventTimer = setTimeout(() => {
      if (this.eventNotification?.id === id) {
        this.eventNotification = null;
        this.eventTimer = null;
        this.emit();
      }
    }, duration);

    return true;
  }
}

export const notificationManager = new GameplayNotificationManager();
