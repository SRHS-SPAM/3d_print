import React from 'react';
import './mainPage.css';
import { useNavigate } from 'react-router-dom';
import { getUser, startPrinter, finishPrinter, statusForMain } from '../api';

function MainPage({ printers, refresh }) {
  const navigate = useNavigate();
  const me = getUser();

  const handleUseClick = async (printer, state, isMine, isMyReservation) => {
    try {
      if (state === 'in_use' && isMine) {
        await finishPrinter(printer.id); // 사용 마치기
      } else if (state === 'available' || (state === 'reserved' && isMyReservation)) {
        await startPrinter(printer.id); // 사용하기 (우선권 포함)
      }
      refresh();
    } catch (err) {
      alert(err.message);
      refresh();
    }
  };

  const getImage = (state) => {
    if (state === 'available') return '/Available.png';
    if (state === 'reserved') return '/Bookable.png';
    if (state === 'unavailable') return '/Unavailable.png';
    return '/In_Use.png';
  };

  return (
    <>
      <div className="main-title">
        <img src="/main.png" alt="M" className="m-image" />
        <div className="title-font">우리 학교 3D 프린터를<br /> 한 곳에서.</div>
      </div>

      <div className="main-container">
        <div className="title-row">
          <p className="title-font">프린터 상태 표시</p>
          <button type="button" className="res-button" onClick={() => navigate('/Reservation')}>
            예약 바로 가기 &gt;
          </button>
        </div>

        <div className="status-container">
          <p>2층 소프트웨어 3D프린터</p>
          <hr/>
          <div className="image-container-new">
            {printers.map((printer) => {
              const state = statusForMain(printer);
              const isMine = printer.current_user && me && printer.current_user.id === me.id;
              const isMyReservation =
                printer.reservation && me && printer.reservation.user.id === me.id;

              // 버튼 텍스트/활성 여부 (상태확인 화면 규칙)
              let buttonText = '사용 불가';
              let enabled = false;
              if (state === 'available') {
                buttonText = '사용하기';
                enabled = true;
              } else if (state === 'in_use' && isMine) {
                buttonText = '사용 마치기';
                enabled = true;
              } else if (state === 'reserved' && isMyReservation) {
                buttonText = '사용하기'; // 10분 우선권: 예약자 본인만
                enabled = true;
              }

              // 사각형 안 표시: 사용중 -> 사용자 / 우선권 예약 -> 예약자
              let overlayUser = null;
              if (state === 'in_use' && printer.current_user) {
                overlayUser = printer.current_user;
              } else if (state === 'reserved' && printer.reservation) {
                overlayUser = printer.reservation.user;
              }

              return (
                <div key={printer.id} className="printer-card">
                  <p className="printer-name">{printer.name}</p>
                  <div className="printer-img-wrap">
                    <img
                      src={getImage(state)}
                      alt={state}
                      className="status-img-new"
                    />
                    {overlayUser && (
                      <div className="printer-user-overlay">
                        {overlayUser.student_number} {overlayUser.name}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleUseClick(printer, state, isMine, isMyReservation)}
                    disabled={!enabled}
                    className={`status-button-new ${enabled ? 'available' : 'unavailable'}`}
                  >
                    {buttonText}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

export default MainPage;
