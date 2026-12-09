import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

function getAdminApp(): App {
  const existing = getApps();
  if (existing.length > 0) return existing[0];

  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY;

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      "Missing Firebase Admin env vars: FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, FIREBASE_ADMIN_PRIVATE_KEY"
    );
  }

  return initializeApp({
    credential: cert({
      projectId,
      clientEmail,
      privateKey: privateKey.replace(/\\n/g, "\n"),
    }),
  });
}

// 화면 코드와 API 코드가 이 파일을 각자 따로 불러와도 같은 연결을 쓰도록 전역에 둔다.
// (파일 안 변수에만 두면 두 번째 사본이 settings()를 또 불러 "already been initialized" 오류가 난다)
const globalForDb = globalThis as unknown as { __ptrackDb?: Firestore };

export function getDb(): Firestore {
  if (!globalForDb.__ptrackDb) {
    const db = getFirestore(getAdminApp());
    try {
      // 서버리스에서 첫 접속이 빠르도록 gRPC 대신 REST로 연결 (실시간 구독은 안 씀)
      db.settings({ preferRest: true });
    } catch {
      // 다른 사본이 이미 이 Firestore를 쓰기 시작했으면 설정은 그쪽에서 끝난 상태
    }
    globalForDb.__ptrackDb = db;
  }
  return globalForDb.__ptrackDb;
}
