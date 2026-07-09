import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Link,
  useLocation,
  useNavigate
} from 'react-router-dom';

import LoginPage from './page/loginPage';
import RegisterPage from './page/registerPage';
import MainPage from './page/mainPage';
import ReservationPage from './page/reservationPage';
import MyPage from './page/myPage';
import Setting from './page/setting';
import EmailChange from './page/EmailChange';
import PasswordChange from './page/PasswordChange';
import Notification from './page/Notification';
import FindPassword from './page/FindPassword';
import VerifyEmail from './page/VerifyEmail';
import ResetPassword from './page/ResetPassword';

import * as api from './api';
import './App.css';


function Logout({ setIsLoggedIn }) {

  const navigate = useNavigate();

  useEffect(() => {

    api.clearAuth();
    setIsLoggedIn(false);

    navigate('/login', { replace:true });

  }, [navigate,setIsLoggedIn]);


  return null;
}



function AppContent(){

  const [isLoggedIn,setIsLoggedIn] =
    useState(() => Boolean(localStorage.getItem("access")));
  console.log(
     "APP START",
     window.location.pathname,
     localStorage.getItem("access")
   );

  const [authChecked,setAuthChecked] =
    useState(false);

  const [printers,setPrinters] =
    useState([]);


  const location = useLocation();

  const notifiedIds = useRef(new Set());



  // 로그인 유지 확인
  useEffect(()=>{

    const token = localStorage.getItem("access");


    console.log(
      "LOGIN RESTORE CHECK:",
      token
    );

    if(token){
      setIsLoggedIn(true);
    }else{
      setIsLoggedIn(false);
    }


    setAuthChecked(true);


    console.log("LOGIN STATE:", Boolean(token));

  },[]);




  const loadPrinters = useCallback(async()=>{

    try{

      const data = await api.fetchPrinters();

      setPrinters(data);

    }
    catch(e){

    }

  },[]);




  useEffect(()=>{

    if(!authChecked)
      return;


    loadPrinters();


    const timer=setInterval(
      loadPrinters,
      3000
    );


    return ()=>clearInterval(timer);


  },[
    authChecked,
    loadPrinters
  ]);




  // 알림
  useEffect(()=>{

    if(!isLoggedIn)
      return;


    const poll = async()=>{

      try{

        const list =
          await api.fetchNotifications();


        for(const n of list){

          if(
            !n.is_read &&
            !notifiedIds.current.has(n.id)
          ){

            notifiedIds.current.add(n.id);

            alert(n.message);

            api.readNotification(n.id)
              .catch(()=>{});

          }

        }

      }
      catch(e){}

    };


    poll();


    const timer=setInterval(
      poll,
      5000
    );


    return ()=>clearInterval(timer);


  },[isLoggedIn]);





  const isAuthPage=[
    '/login',
    '/register',
    '/find-password',
    '/verify-email',
    '/reset-password'
  ].includes(location.pathname);



  const hideFooterOnly=[
    '/settings',
    '/email-change',
    '/password-change',
    '/notification'
  ].includes(location.pathname);




  const requireLogin=(element)=>{

    if(!authChecked)
      return null;


    return isLoggedIn
      ? element
      : <Navigate to="/login" replace />;

  };



  if(!authChecked){

    return null;

  }




  return (

    <div className="App">


      {
      !isAuthPage &&

      <header className="global-header">

        <div className="header-container">


          <div className="header-left-group">

            <Link to="/Home" className="menu-item">
              홈
            </Link>


            <Link to="/Reservation" className="menu-item">
              예약
            </Link>


            <Link to="/mypage" className="menu-item">
              마이페이지
            </Link>


          </div>



          <div className="header-center-group">

            <img
              src="/spam.svg"
              className="spam-img"
              alt="spam"
            />


            <img
              src="/srh.svg"
              className="srh-img"
              alt="srh"
            />

          </div>



          <div className="header-right-group">

            <Link to="/logout" className="menu-item">
              로그아웃
            </Link>

          </div>


        </div>

      </header>

      }



      <main className={
        isAuthPage
        ? "auth-content"
        : "main-content"
      }>


        <Routes>


          <Route
            path="/"
            element={
              isLoggedIn
              ? <Navigate to="/m" replace/>
              : <Navigate to="/m/login" replace/>
            }
          />

	  <Route
  	    path="/m/"
  	    element={
    	      !authChecked
      	        ? null
      	        : isLoggedIn
                  ? <MainPage
                      printers={printers}
                      refresh={loadPrinters}
                    />
                  : <Navigate to="/m/login" replace/>
           }
         />

	   <Route
  	     path="/m"
  	     element={
   	       !authChecked
      	         ? null
      	         : isLoggedIn
        	   ? <MainPage
            	       printers={printers}
            	       refresh={loadPrinters}
                     />
                   : <Navigate to="/login" replace/>
           }
         />


          <Route
            path="/Home"
            element={
              requireLogin(
                <MainPage
                  printers={printers}
                  refresh={loadPrinters}
                />
              )
            }
          />



          <Route
            path="/Reservation"
            element={
              requireLogin(
                <ReservationPage
                  printers={printers}
                  refresh={loadPrinters}
                />
              )
            }
          />



          <Route
            path="/mypage"
            element={
              requireLogin(
                <MyPage printers={printers}/>
              )
            }
          />



          <Route
            path="/login"
            element={
	      !authChecked
	      ? null
              : isLoggedIn
                ? <Navigate to="/Home" replace/>
                : <LoginPage
                    setIsLoggedIn={setIsLoggedIn}
                  />
            }
          />



          <Route
            path="/register"
            element={<RegisterPage/>}
          />


          <Route
            path="/settings"
            element={requireLogin(<Setting/>)}
          />


          <Route
            path="/logout"
            element={
              <Logout
                setIsLoggedIn={setIsLoggedIn}
              />
            }
          />


          <Route
            path="/email-change"
            element={requireLogin(<EmailChange/>)}
          />


          <Route
            path="/password-change"
            element={requireLogin(<PasswordChange/>)}
          />


          <Route
            path="/notification"
            element={requireLogin(<Notification/>)}
          />


          <Route
            path="/find-password"
            element={<FindPassword/>}
          />


          <Route
            path="/verify-email"
            element={<VerifyEmail/>}
          />


          <Route
            path="/reset-password"
            element={<ResetPassword/>}
          />


        </Routes>


      </main>



      {
      !isAuthPage &&
      !hideFooterOnly &&

      <footer className="footer">

        <p>
          서울로봇고등학교 3D 프린터 관리 시스템
        </p>

        <p>
          SPAM 동아리에서 제작
        </p>

      </footer>

      }


    </div>

  );

}




function App(){

  return (

    <Router>

      <AppContent/>

    </Router>

  );

}



export default App;
