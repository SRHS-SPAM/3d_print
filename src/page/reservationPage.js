import React from 'react';
import './reservationPage.css';
import { createReservation, statusForReserve } from '../api';

function ReservationPage({ printers, refresh }) {
  const handleReserve = async (printer, state) => {
    if (state !== 'in_use') return; // 사용중인 프린터만 예약 가능
    try {
      await createReservation(printer.id);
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

  const getButtonText = (state) => {
    if (state === 'in_use') return '예약하기';
    if (state === 'reserved') return '예약됨';
    return '예약 불가'; // 비어있음/사용불가 -> 예약 불가
  };

  const getButtonClass = (state) => {
    if (state === 'in_use') return 'available';
    if (state === 'reserved') return 'reserved';
    return 'unavailable';
  };

  return (
    <>
      <div className="res-title">
        <img src="/res.png" alt="R" className="r-image" />
        <p className="title-font res-font">모든 예약은 이곳에서 하세요.</p>
        <hr/>
      </div>
      <div className="main-container">
        <div className="title-row">
          <p className="title-font">예약</p>
        </div>
        <div className="status-container">
          <p>2층 소프트웨어 3D프린터</p>
          <hr/>
          <div className="image-container-new">
            {printers.map((printer) => {
              const state = statusForReserve(printer);

              // 사각형 안 표시: 예약됨 -> 예약자 / 사용중 -> 사용자
              let overlayUser = null;
              if (state === 'reserved' && printer.reservation) {
                overlayUser = printer.reservation.user;
              } else if (state === 'in_use' && printer.current_user) {
                overlayUser = printer.current_user;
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
                    onClick={() => handleReserve(printer, state)}
                    disabled={state !== 'in_use'} /* 사용중일 때만 예약 가능 */
                    className={`status-button-new ${getButtonClass(state)}`}
                  >
                    {getButtonText(state)}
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

export default ReservationPage;
