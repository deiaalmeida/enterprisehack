import { describe, expect, it } from 'vitest';
import { ActionRecord } from '../types';
import { loadActions, saveActions, updateActionStatus } from './actions';

class MemoryStorage implements Storage {
  private values = new Map<string, string>();
  length = 0;
  clear(): void {
    this.values.clear();
    this.length = 0;
  }
  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }
  key(index: number): string | null {
    return Array.from(this.values.keys())[index] ?? null;
  }
  removeItem(key: string): void {
    this.values.delete(key);
    this.length = this.values.size;
  }
  setItem(key: string, value: string): void {
    this.values.set(key, value);
    this.length = this.values.size;
  }
}

const action: ActionRecord = {
  id: 'action-1',
  patternTitle: 'Largest claim concentration: Warehousing',
  supportingEvidence: '12 distinct claims',
  suggestedInvestigation: 'Review aggregate activity.',
  owner: 'Claims Operations Manager',
  priority: 'High',
  dueDate: '2026-08-28',
  status: 'Approved',
  reviewerComments: 'Proceed.',
  createdDate: '2026-08-14T00:00:00.000Z',
};

describe('action persistence', () => {
  it('saves and loads tracker records', () => {
    const storage = new MemoryStorage();

    saveActions([action], storage);

    expect(loadActions(storage)).toEqual([action]);
  });

  it('updates allowed statuses and reviewer comments', () => {
    const updated = updateActionStatus([action], 'action-1', 'In Progress', 'Owner assigned.');

    expect(updated[0]).toMatchObject({
      status: 'In Progress',
      reviewerComments: 'Owner assigned.',
    });
  });
});
