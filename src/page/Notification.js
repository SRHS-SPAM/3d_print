import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Notification.css';

function Notification() {
  const navigate = useNavigate();
  // 알림 설정은 localStorage에 저장 -> App의 알림 alert가 이 값을 따름
  const [alarmOn, setAlarmOn] = useState(localStorage.getItem('alarmOn') !== 'false');

  const toggleAlarm = () => {
    const next = !alarmOn;
    setAlarmOn(next);
    localStorage.setItem('alarmOn', String(next));
  };

  return (
    <div className="noti-page">

      {/* 사이드바 */}
      <div className="setting-sidebar">
        <div className="setting-title">
          <img src="/setting.png" alt="설정" className="setting-icon-img" />  {/* ← 이미지로 교체 */}
          <span className="setting-title-text">설정</span>
        </div>
        <nav className="setting-nav">
          <div className="setting-nav-item" onClick={() => navigate('/settings')}>계정</div>
          <div className="setting-nav-item active">알림</div>
        </nav>
      </div>

      {/* 콘텐츠 */}
      <div className="noti-content">
        <h2 className="noti-section-title">알림</h2>
        <hr className="email-divider" />

        <h2 className="noti-sub-title">알림 키기/끄기</h2>
        <div className="setting-item danger">
          <span className="noti-label">알림 키기/끄기</span>
          <div
            className={`toggle ${alarmOn ? 'on' : ''}`}
            onClick={toggleAlarm}
          >
            <div className="toggle-circle" />
          </div>
        </div>


      </div>
    </div>
  );
}

export default Notification;