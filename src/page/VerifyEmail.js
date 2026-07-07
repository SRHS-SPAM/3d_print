import React, { useState, useEffect } from 'react';
import { sendResetLink } from '../firebase';
import './VerifyEmail.css';

// Firebase 이메일 링크 인증 안내 페이지.
// 실제 인증은 학생이 메일 속 링크를 누르면 /reset-password 에서 완료된다.
function VerifyEmail() {
  const [timer, setTimer] = useState(600);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!isActive || timer <= 0) return;
    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isActive, timer]);

  const formatTime = (seconds) => {
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleResend = async () => {
    const email = localStorage.getItem('resetEmail');
    if (!email) {
      alert('이메일 정보가 없습니다. 비밀번호 찾기부터 다시 진행해주세요.');
      return;
    }
    try {
      await sendResetLink(email);
      setTimer(600);
      setIsActive(true);
      alert('인증 메일이 재발송되었습니다.');
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="verify-container">
      <img src="/login.png" alt="background" className="verify-bg" />

      <div className="verify-card">
        <h2 className="verify-title">비밀번호 찾기</h2>

        <button className="verify-resend-btn" onClick={handleResend}>
          재발송
        </button>

        <div className="verify-label">이메일 인증</div>
        <div className="verify-input-row">
          <input
            type="text"
            className="verify-input"
            value="메일함의 인증 링크를 눌러주세요"
            readOnly
          />
          <span className={`verify-timer ${timer <= 60 ? 'red' : ''}`}>
            {formatTime(timer)}
          </span>
        </div>
        <hr/>

        <button
          className="verify-confirm-btn inactive"
          onClick={() => alert('메일함에서 인증 링크를 누르면 비밀번호 변경 화면으로 이동합니다.')}
        >
          확인
        </button>

        <div className="verify-help">인증 메일을 받지 못하셨나요? 재발송을 눌러주세요.</div>
      </div>
    </div>
  );
}

export default VerifyEmail;
