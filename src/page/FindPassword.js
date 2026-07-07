import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { sendResetLink } from '../firebase';
import './FindPassword.css';

function FindPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async () => {
    if (!email || !name) {
        alert('이메일과 이름을 모두 입력해주세요.');
        return;
    }
    setSending(true);
    try {
      await sendResetLink(email.trim());
      alert('인증 메일을 보냈습니다. 메일함에서 인증 링크를 눌러주세요.');
      navigate('/verify-email');  // ← 인증 안내 페이지로 이동
    } catch (err) {
      alert(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="findpw-container">
      <img src="/login.png" alt="background" className="findpw-bg" />

      <div className="findpw-card">
        <h2 className="findpw-title">비밀번호 찾기</h2>

        <div className="findpw-form">
          <span className="findpw-label">이메일</span>
          <input
            type="email"
            className="findpw-input"
            placeholder="이메일 입력"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <span className="findpw-label">이름</span>
          <input
            type="text"
            className="findpw-input"
            placeholder="이름 입력"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <button className="findpw-button" onClick={handleSubmit} disabled={sending}>
            {sending ? '전송 중...' : '확인'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default FindPassword;