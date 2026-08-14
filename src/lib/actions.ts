import { ActionRecord, ActionStatus } from '../types';

const STORAGE_KEY = 'xrose.actionTracker.v1';

export function loadActions(storage: Storage = window.localStorage): ActionRecord[] {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as ActionRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveActions(actions: ActionRecord[], storage: Storage = window.localStorage): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(actions));
}

export function updateActionStatus(
  actions: ActionRecord[],
  id: string,
  status: ActionStatus,
  reviewerComments: string,
): ActionRecord[] {
  return actions.map((action) =>
    action.id === id
      ? {
          ...action,
          status,
          reviewerComments,
        }
      : action,
  );
}
