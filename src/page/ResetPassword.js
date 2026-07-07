import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { isResetLink, completeResetLink } from '../firebase';
import { resetPassword } from '../api';
import './ResetPassword.css';

function ResetPassword() {
  const navigate = useNavigate();
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [idToken, setIdToken] = useState(null);
  const verifying = useRef(false);

  // 메일의 인증 링크로 들어온 경우: Firebase 인증을 완료하고 토큰 확보
  useEffect(() => {
    if (verifying.current) return;
    verifying.current = true;
    if (isResetLink()) {
      completeResetLink()
        .then(setIdToken)
        .catch((err) => {
          alert(`이메일 인증에 실패했습니다: ${err.message}`);
          navigate('/find-password');
        });
    } else {
      alert('메일의 인증 링크를 통해 접속해야 합니다.');
      navigate('/find-password');
    }
  }, [navigate]);

  const handleSubmit = async () => {
    if (!newPw || !confirmPw) {
      alert('비밀번호를 모두 입력해주세요.');
      return;
    }
    if (newPw !== confirmPw) {
      alert('비밀번호가 일치하지 않습니다.');
      return;
    }
    if (!idToken) {
      alert('이메일 인증이 아직 완료되지 않았습니다. 잠시 후 다시 시도해주세요.');
      return;
    }
    try {
      await resetPassword(idToken, newPw);
      alert('비밀번호가 변경되었습니다.');
      navigate('/Login');
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="resetpw-container">
      <img src="/login.png" alt="background" className="resetpw-bg" />

      <div className="resetpw-card">
        <h2 className="resetpw-title">비밀번호 변경</h2>

        <div className="resetpw-form">
          <span className="resetpw-label">새 비밀번호 입력</span>
          <input
            type="password"
            className="resetpw-input"
            placeholder="비밀번호 입력"
            value={newPw}
            onChange={(e) => setNewPw(e.target.value)}
          />

          <span className="resetpw-label">비밀번호 확인</span>
          <input
            type="password"
            className="resetpw-input"
            placeholder="비밀번호 입력"
            value={confirmPw}
            onChange={(e) => setConfirmPw(e.target.value)}
          />

          <button className="resetpw-button" onClick={handleSubmit}>
            변경하기
          </button>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
