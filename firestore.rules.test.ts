import { readFileSync } from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';

const ADMIN_EMAIL = 'heramvshroti5@gmail.com';
const CITIZEN_UID = 'citizen_uid_1';
const CITIZEN_EMAIL = 'citizen1@example.com';
const OTHER_UID = 'citizen_uid_2';
const OTHER_EMAIL = 'citizen2@example.com';

async function runDirtyDozenSuite() {
  const testEnv: RulesTestEnvironment = await initializeTestEnvironment({
    projectId: 'project-narmada-security-test',
    firestore: {
      rules: readFileSync('firestore.rules', 'utf8'),
    },
  });

  const validReportPayload = (uid: string, email: string) => ({
    userId: uid,
    reporter: 'Aarav Tiwari',
    reporterEmail: email,
    zoneId: 'gwarighat',
    zoneName: 'Gwarighat (Main Stretch)',
    issueType: 'Untreated Drain Discharge',
    severity: 'High',
    notes: 'Untreated discharge noticed near lower stone steps.',
    status: 'Active',
    seenByAdmin: false,
    hasEvidence: false,
    hasWasteScan: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    // Seed a valid report for User 2 bypassing rules
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();
      await setDoc(doc(db, 'reports', 'rep_other'), {
        ...validReportPayload(OTHER_UID, OTHER_EMAIL),
      });
    });

    const unauthDb = testEnv.unauthenticatedContext().firestore();
    const unverifiedAdminSpoofDb = testEnv
      .authenticatedContext('spoof_admin', {
        email: ADMIN_EMAIL,
        email_verified: false,
      })
      .firestore();
    const citizenDb = testEnv
      .authenticatedContext(CITIZEN_UID, {
        email: CITIZEN_EMAIL,
        email_verified: true,
      })
      .firestore();
    const adminDb = testEnv
      .authenticatedContext('admin_uid', {
        email: ADMIN_EMAIL,
        email_verified: true,
      })
      .firestore();

    // 1. Unauthenticated Read/Write
    await assertFails(getDoc(doc(unauthDb, 'reports', 'rep_other')));
    await assertFails(
      setDoc(
        doc(unauthDb, 'reports', 'rep_unauth'),
        validReportPayload(CITIZEN_UID, CITIZEN_EMAIL),
      ),
    );

    // 2. Unverified Email Admin Spoof
    await assertFails(getDocs(collection(unverifiedAdminSpoofDb, 'reports')));

    // 3. Self-Assigned Admin Role
    await assertFails(
      setDoc(doc(citizenDb, 'users', CITIZEN_UID), {
        uid: CITIZEN_UID,
        displayName: 'Citizen One',
        email: CITIZEN_EMAIL,
        role: 'admin',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );

    // 4. UID Spoofing on Report Create
    await assertFails(
      setDoc(
        doc(citizenDb, 'reports', 'rep_uid_spoof'),
        validReportPayload(OTHER_UID, CITIZEN_EMAIL),
      ),
    );

    // 5. Email Spoofing on Report Create
    await assertFails(
      setDoc(
        doc(citizenDb, 'reports', 'rep_email_spoof'),
        validReportPayload(CITIZEN_UID, OTHER_EMAIL),
      ),
    );

    // 6. State Shortcutting on Report Create
    await assertFails(
      setDoc(doc(citizenDb, 'reports', 'rep_shortcut'), {
        ...validReportPayload(CITIZEN_UID, CITIZEN_EMAIL),
        status: 'Verified',
        seenByAdmin: true,
      }),
    );

    // 7. Shadow / Ghost Field Injection
    await assertFails(
      setDoc(doc(citizenDb, 'reports', 'rep_ghost'), {
        ...validReportPayload(CITIZEN_UID, CITIZEN_EMAIL),
        ghostAdminOverride: true,
      }),
    );

    // 8. Cross-User PII Blanket Read & Unscoped List
    await assertFails(getDoc(doc(citizenDb, 'reports', 'rep_other')));
    await assertFails(getDocs(collection(citizenDb, 'reports')));

    // Valid own report create succeeds
    await assertSucceeds(
      setDoc(
        doc(citizenDb, 'reports', 'rep_own'),
        validReportPayload(CITIZEN_UID, CITIZEN_EMAIL),
      ),
    );
    await assertSucceeds(
      getDocs(
        query(collection(citizenDb, 'reports'), where('userId', '==', CITIZEN_UID)),
      ),
    );

    // 9. Non-Admin Report Escalation
    await assertFails(
      updateDoc(doc(citizenDb, 'reports', 'rep_own'), {
        seenByAdmin: true,
        status: 'Resolved',
        updatedAt: serverTimestamp(),
      }),
    );

    // 10. ID Poisoning & Resource Exhaustion
    await assertFails(
      setDoc(
        doc(citizenDb, 'reports', 'bad$id!'),
        validReportPayload(CITIZEN_UID, CITIZEN_EMAIL),
      ),
    );
    await assertFails(
      setDoc(doc(citizenDb, 'reports', 'rep_huge'), {
        ...validReportPayload(CITIZEN_UID, CITIZEN_EMAIL),
        notes: 'x'.repeat(3000),
      }),
    );

    // 11. Orphan Notification / Non-Admin Notification Forgery
    await assertFails(
      setDoc(doc(citizenDb, 'notifications', 'notif_forged'), {
        recipientUid: CITIZEN_UID,
        recipientEmail: CITIZEN_EMAIL,
        reportId: 'rep_own',
        zoneName: 'Gwarighat',
        issueType: 'Floating Waste',
        titleEn: 'Forged',
        titleHi: 'जाली',
        messageEn: 'Forged message',
        messageHi: 'जाली संदेश',
        kind: 'seen',
        read: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );
    await assertFails(
      setDoc(doc(adminDb, 'notifications', 'notif_orphan'), {
        recipientUid: CITIZEN_UID,
        recipientEmail: CITIZEN_EMAIL,
        reportId: 'non_existent_report',
        zoneName: 'Gwarighat',
        issueType: 'Floating Waste',
        titleEn: 'Orphan',
        titleHi: 'अनाथ',
        messageEn: 'Missing report reference',
        messageHi: 'रिपोर्ट नहीं मिली',
        kind: 'seen',
        read: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );

    // 12. Client Timestamp Tampering
    await assertFails(
      setDoc(doc(citizenDb, 'reports', 'rep_time'), {
        ...validReportPayload(CITIZEN_UID, CITIZEN_EMAIL),
        createdAt: new Date('2020-01-01T00:00:00Z'),
      }),
    );

    // Legitimate Admin Triage + Notification succeeds
    await assertSucceeds(
      updateDoc(doc(adminDb, 'reports', 'rep_own'), {
        seenByAdmin: true,
        seenAt: 'Today, 10:15',
        status: 'Verified',
        updatedAt: serverTimestamp(),
      }),
    );
    await assertSucceeds(
      setDoc(doc(adminDb, 'notifications', 'notif_valid'), {
        recipientUid: CITIZEN_UID,
        recipientEmail: CITIZEN_EMAIL,
        reportId: 'rep_own',
        zoneName: 'Gwarighat (Main Stretch)',
        issueType: 'Untreated Drain Discharge',
        titleEn: 'Your Report Has Been Issued',
        titleHi: 'आपकी रिपोर्ट जारी कर दी गई है',
        messageEn: 'Admin verified your Gwarighat report.',
        messageHi: 'एडमिन ने आपकी ग्वारीघाट रिपोर्ट सत्यापित की।',
        kind: 'verified',
        read: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    );
  } finally {
    await testEnv.cleanup();
  }
}

runDirtyDozenSuite();
