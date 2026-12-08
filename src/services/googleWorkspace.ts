import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { HOPPHAT_COMPANY } from '../data/hopphatData';
import type { MachineModel, WorkspaceUserProfile } from '../types/techops';

export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/documents',
  'https://www.googleapis.com/auth/presentations',
] as const;

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of WORKSPACE_SCOPES) {
  provider.addScope(scope);
}

let isSigningIn = false;
// Access token is kept strictly in memory (never localStorage/sessionStorage).
let cachedAccessToken: string | null = null;

export function toWorkspaceProfile(user: User): WorkspaceUserProfile {
  return {
    displayName: user.displayName,
    email: user.email,
    photoURL: user.photoURL,
  };
}

export function initWorkspaceAuth(
  onAuthSuccess?: (user: WorkspaceUserProfile, token: string) => void,
  onAuthFailure?: () => void,
) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(toWorkspaceProfile(user), cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
}

export async function signInWorkspaceGoogle(): Promise<{
  profile: WorkspaceUserProfile;
  accessToken: string;
}> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Không nhận được mã truy cập từ tài khoản Google.');
    }
    cachedAccessToken = credential.accessToken;
    return {
      profile: toWorkspaceProfile(result.user),
      accessToken: cachedAccessToken,
    };
  } finally {
    isSigningIn = false;
  }
}

export function getWorkspaceAccessToken(): string | null {
  return cachedAccessToken;
}

export async function signOutWorkspace(): Promise<void> {
  await auth.signOut();
  cachedAccessToken = null;
}

export interface CreatedGoogleDocResult {
  documentId: string;
  title: string;
  url: string;
}

export async function createTechOpsGoogleDoc(
  accessToken: string,
  payload: { title: string; bodyText: string },
): Promise<CreatedGoogleDocResult> {
  const createRes = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title: payload.title }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Không thể tạo Google Docs (${createRes.status}): ${errText.slice(0, 140)}`);
  }

  const created = (await createRes.json()) as {
    documentId: string;
    title: string;
  };

  const fullContent = [
    `${HOPPHAT_COMPANY.name.toUpperCase()}`,
    `Trụ sở: ${HOPPHAT_COMPANY.address}`,
    `MST: ${HOPPHAT_COMPANY.taxCode} | Hotline 24/7: ${HOPPHAT_COMPANY.hotline}`,
    '------------------------------------------------------------',
    payload.title,
    '',
    payload.bodyText,
  ].join('\n');

  const updateRes = await fetch(
    `https://docs.googleapis.com/v1/documents/${created.documentId}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            insertText: {
              location: { index: 1 },
              text: fullContent,
            },
          },
        ],
      }),
    },
  );

  if (!updateRes.ok) {
    const errText = await updateRes.text();
    throw new Error(`Đã tạo file nhưng ghi nội dung lỗi (${updateRes.status}): ${errText.slice(0, 140)}`);
  }

  return {
    documentId: created.documentId,
    title: created.title,
    url: `https://docs.google.com/document/d/${created.documentId}/edit`,
  };
}

export interface CreatedGoogleSlidesResult {
  presentationId: string;
  title: string;
  url: string;
}

export async function createMachineSpecSlides(
  accessToken: string,
  machine: MachineModel,
): Promise<CreatedGoogleSlidesResult> {
  const deckTitle = `Hồ sơ kỹ thuật ${machine.code} — Hợp Phát`;
  const createRes = await fetch('https://slides.googleapis.com/v1/presentations', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title: deckTitle }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Không thể tạo Google Slides (${createRes.status}): ${errText.slice(0, 140)}`);
  }

  const created = (await createRes.json()) as {
    presentationId: string;
    title: string;
    slides?: Array<{ objectId: string }>;
  };

  const firstSlideId = created.slides?.[0]?.objectId;
  const specLines = machine.specs.map((s) => `• ${s.label}: ${s.value}`).join('\n');
  const slideBoxId = `hp_spec_box_${Date.now()}`;

  if (firstSlideId) {
    const batchRes = await fetch(
      `https://slides.googleapis.com/v1/presentations/${created.presentationId}:batchUpdate`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: [
            {
              createShape: {
                objectId: slideBoxId,
                shapeType: 'TEXT_BOX',
                elementProperties: {
                  pageObjectId: firstSlideId,
                  size: {
                    height: { magnitude: 320, unit: 'PT' },
                    width: { magnitude: 620, unit: 'PT' },
                  },
                  transform: {
                    scaleX: 1,
                    scaleY: 1,
                    translateX: 50,
                    translateY: 48,
                    unit: 'PT',
                  },
                },
              },
            },
            {
              insertText: {
                objectId: slideBoxId,
                text: [
                  `${machine.name} (${machine.code})`,
                  `${machine.lineGroup} — ${HOPPHAT_COMPANY.name}`,
                  '',
                  machine.summary,
                  '',
                  'THÔNG SỐ KỸ THUẬT:',
                  specLines,
                  '',
                  `Chu kỳ bảo dưỡng: ${machine.maintenanceIntervalHours}`,
                  `Hotline Kỹ thuật 24/7: ${HOPPHAT_COMPANY.hotline}`,
                ].join('\n'),
              },
            },
          ],
        }),
      },
    );

    if (!batchRes.ok) {
      const errText = await batchRes.text();
      throw new Error(`Đã tạo Slide nhưng cập nhật nội dung lỗi (${batchRes.status}): ${errText.slice(0, 140)}`);
    }
  }

  return {
    presentationId: created.presentationId,
    title: created.title,
    url: `https://docs.google.com/presentation/d/${created.presentationId}/edit`,
  };
}
