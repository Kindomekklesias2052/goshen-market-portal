import { describe, expect, it } from 'vitest';
import {
  createVerifiedModuleSeal,
  decryptAesGcmPayload,
  encryptAesGcmPayload,
  verifySequentialModuleSeals,
  type ModuleCompletionSeal,
} from './academyCrypto';

describe('Goshen Encrypted Academy & Anti-Shortcut Seal Chain', () => {
  it('encrypts and decrypts lesson & certificate payloads via AES-256-GCM and rejects tampering', async () => {
    const secretLesson = 'Module 3: Courts of Heaven Spiritual Legislation';
    const envelope = await encryptAesGcmPayload(secretLesson, 'MOD-2-SEAL-HASH');
    expect(envelope.startsWith('ENC1.')).toBe(true);
    expect(envelope.includes(secretLesson)).toBe(false);

    // Wrong seal key fails decryption
    const wrongKeyAttempt = await decryptAesGcmPayload(envelope, 'FORGED-SEAL-KEY');
    expect(wrongKeyAttempt).toBeNull();

    // Authentic seal key decrypts cleanly
    const decrypted = await decryptAesGcmPayload(envelope, 'MOD-2-SEAL-HASH');
    expect(decrypted).toBe(secretLesson);
  });

  it('blocks shortcuts (insufficient study time, un-scrolled/un-listened lessons, wrong checkpoint, or skipped modules)', () => {
    // 1. Rejects fast click-skipping below minRequiredSeconds
    const tooFast = createVerifiedModuleSeal({
      existingSeals: [],
      moduleNumber: 1,
      minRequiredSeconds: 20,
      activeSeconds: 4,
      scrolledToBottom: true,
      listenedAudio: false,
      checkpointAnswer: 'B',
      expectedCheckpointKey: 'B',
    });
    expect(tooFast).toBeNull();

    // 2. Rejects neither scrolled nor listened
    const noReadOrListen = createVerifiedModuleSeal({
      existingSeals: [],
      moduleNumber: 1,
      minRequiredSeconds: 20,
      activeSeconds: 25,
      scrolledToBottom: false,
      listenedAudio: false,
      checkpointAnswer: 'B',
      expectedCheckpointKey: 'B',
    });
    expect(noReadOrListen).toBeNull();

    // 3. Rejects wrong comprehension checkpoint answer
    const wrongAnswer = createVerifiedModuleSeal({
      existingSeals: [],
      moduleNumber: 1,
      minRequiredSeconds: 20,
      activeSeconds: 25,
      scrolledToBottom: true,
      listenedAudio: false,
      checkpointAnswer: 'A',
      expectedCheckpointKey: 'B',
    });
    expect(wrongAnswer).toBeNull();

    // 4. Accepts genuine Module 1 completion
    const seal1 = createVerifiedModuleSeal({
      existingSeals: [],
      moduleNumber: 1,
      minRequiredSeconds: 20,
      activeSeconds: 24,
      scrolledToBottom: true,
      listenedAudio: false,
      checkpointAnswer: 'B',
      expectedCheckpointKey: 'B',
    });
    expect(seal1).not.toBeNull();

    // 5. Rejects skipping Module 2 directly to Module 3
    const skippedMod3 = createVerifiedModuleSeal({
      existingSeals: [seal1!],
      moduleNumber: 3,
      minRequiredSeconds: 20,
      activeSeconds: 30,
      scrolledToBottom: false,
      listenedAudio: true,
      checkpointAnswer: 'C',
      expectedCheckpointKey: 'C',
    });
    expect(skippedMod3).toBeNull();

    // 6. Accepts Module 2 via automated Audio Listening completion
    const seal2 = createVerifiedModuleSeal({
      existingSeals: [seal1!],
      moduleNumber: 2,
      minRequiredSeconds: 20,
      activeSeconds: 26,
      scrolledToBottom: false,
      listenedAudio: true,
      checkpointAnswer: 'B',
      expectedCheckpointKey: 'B',
    });
    expect(seal2).not.toBeNull();

    // 7. Sequential chain verifier validates consecutive seals and stops at any tampered seal
    const seals: ModuleCompletionSeal[] = [seal1!, seal2!];
    const verified = verifySequentialModuleSeals(
      seals,
      { 1: 20, 2: 20, 3: 20 },
      { 1: 'B', 2: 'B', 3: 'C' },
    );
    expect(verified).toEqual([1, 2]);
  });
});
