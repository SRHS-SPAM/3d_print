// Firebase 이메일 링크 인증 (비밀번호 찾기 전용)
//
// 설정 방법: .env에 Firebase 웹 앱 config 값을 채운다.
//   REACT_APP_FIREBASE_API_KEY=...
//   REACT_APP_FIREBASE_AUTH_DOMAIN=<프로젝트>.firebaseapp.com
//   REACT_APP_FIREBASE_PROJECT_ID=<프로젝트ID>
//   REACT_APP_FIREBASE_APP_ID=...
// Firebase 콘솔에서 Authentication -> Sign-in method -> "이메일/비밀번호" 안의
// "이메일 링크(비밀번호가 없는 로그인)" 를 사용 설정해야 한다.

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
  signOut,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
};

export const firebaseReady = !!firebaseConfig.apiKey;

let auth = null;
if (firebaseReady) {
  auth = getAuth(initializeApp(firebaseConfig));
}

const EMAIL_KEY = 'resetEmail';

// 1단계: 인증 메일 발송 (메일의 링크가 /reset-password 로 되돌아온다)
export async function sendResetLink(email) {
  if (!firebaseReady) {
    throw new Error('Firebase 설정이 아직 없습니다. (.env의 REACT_APP_FIREBASE_* 값을 채워주세요)');
  }
  await sendSignInLinkToEmail(auth, email, {
  url: `${window.location.origin}/login/reset-password`,  
  handleCodeInApp: true,
  });
  localStorage.setItem(EMAIL_KEY, email);
}

// 2단계: 현재 URL이 인증 링크로 돌아온 것인지 확인
export function isResetLink() {
  return firebaseReady && isSignInWithEmailLink(auth, window.location.href);
}

// 3단계: 링크 인증 완료 -> 이메일 소유가 증명된 ID 토큰 반환
export async function completeResetLink() {
  let email = localStorage.getItem(EMAIL_KEY);
  if (!email) {
    email = window.prompt('확인을 위해 인증받은 이메일을 다시 입력해주세요.');
  }
  const credential = await signInWithEmailLink(auth, email, window.location.href);
  const idToken = await credential.user.getIdToken();
  await signOut(auth); // 세션은 필요 없음 (토큰만 백엔드에 전달)
  localStorage.removeItem(EMAIL_KEY);
  return idToken;
}
