import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUser, fetchMe, fetchMyLogs, saveAuth } from '../api';
import './myPage.css';

// "2026.05.08/17:00" 형태로 표시
const fmt = (iso) => {
  if (!iso) return '-';
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}/${p(d.getHours())}:${p(d.getMinutes())}`;
};

function MyPage({ printers }) {
  const navigate = useNavigate();
  const [me, setMe] = useState(getUser());
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    fetchMe()
      .then((data) => {
        setMe(data);
        saveAuth({ user: data });
      })
      .catch(() => {});
    fetchMyLogs()
      .then(setLogs)
      .catch(() => {});
  }, []);

  // 내가 사용중인 프린터
  const myPrinter = printers.find(
    (p) => p.current_user && me && p.current_user.id === me.id
  );

  return (
    <div className="mypage-container">
      {/* 상단 배너 */}
      <div className="my-title">
        <img src="/mypage.png" alt="My Page" className="my-header" />
        <div className="title-font my-font">마이페이지</div>
        <button
          type="button"
          className="setting-button"
          onClick={() => navigate('/settings')}
        >
          <img src="/setting.png" alt="설정" className="setting-icon" />
        </button>
      </div>

      {/* 프로필 영역 */}
      <div className="profile">
        <div className="profile-card">
          <img src="/profile.png" alt="Profile" className="profile-image" />
          <div className="profile-info">
            <div className="profile-name">{me ? me.name : ''}</div>
            <div className="profile-grade">
              서울로봇고등학교 {me && me.grade ? `${me.grade}학년` : ''}
            </div>
          </div>
        </div>
      </div>

      {/* 사용중인 프린터 */}
      <div className="printer-info">
        <div className="title-font my-font">사용중인 프린터</div>
        <img
          src={myPrinter ? '/In_Use.png' : '/Available.png'}
          alt="Printer"
          className="printer-image"
        />
        <div className="printer-name-wrapper">
          <img src="/name.png" alt="Printer" className="printer-image-bg" />
          <div className="printer-status">
            {myPrinter ? (
              <>2층 소프트웨어과<br/>{myPrinter.name}</>
            ) : (
              <>사용중인<br/>프린터 없음</>
            )}
          </div>
        </div>
      </div>

      {/* 내 기록 보기 (최근 일주일) */}
      <div className="record">
        <div className="title-font my-font">내 기록 보기</div>
        <hr className="section-divider" />

        <div style={{ display: 'flex', flex: 1, height: '100%' }}>

          {/* 프린터 번호 열 */}
          <div style={{ flex: 1, borderRight: '1px solid #000000' }}>
            <div className="line" style={{ padding: '10px 0', textAlign: 'center' }}>프린터 번호</div>
            {logs.map((log) => (
              <div key={log.id} style={{ padding: '10px 0', textAlign: 'center' }}>{log.printer_name}</div>
            ))}
          </div>

          {/* 시작 시간 열 */}
          <div style={{ flex: 1, borderRight: '1px solid #000000' }}>
            <div className="line" style={{ padding: '10px 0', textAlign: 'center' }}>시작 시간</div>
            {logs.map((log) => (
              <div key={log.id} style={{ padding: '10px 0', textAlign: 'center' }}>{fmt(log.started_at)}</div>
            ))}
          </div>

          {/* 종료 시간 열 */}
          <div style={{ flex: 1 }}>
            <div className="line" style={{ padding: '10px 0', textAlign: 'center' }}>종료 시간</div>
            {logs.map((log) => (
              <div key={log.id} style={{ padding: '10px 0', textAlign: 'center' }}>{log.ended_at ? fmt(log.ended_at) : '사용중'}</div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}

export default MyPage;
