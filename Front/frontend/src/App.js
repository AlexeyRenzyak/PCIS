import React, { useState } from 'react';
import Register from './Register';
import Login from './Login';
import Profile from './Profile';
import WeekSchedule from './WeekSchedule';
import LanguageSwitch from "./LanguageSwitch";
import EventView from './EventView';
import ParticipantsView from './ParticipantsView';
import EventSearch from './EventSearch';
import EventEdit from './EventEdit';
import ParticipantsEdit from './ParticipantsEdit';
import VotingPage from './VotingPage';
import FundrisingPage from './FundrisingPage';





function App() {
  const [page, setPage] = useState('login');
  const [scheduleData, setScheduleData] = useState({ className: null, isObserver: false });
  const [eventId, setEventId] = useState(null);
  const [yourRole, setYourRole] = useState('');
  const [eventEditMode, setEventEditMode] = useState('create');
  const [currentEventId, setCurrentEventId] = useState(null);



  function goTo(pageName, value) {
    setPage(pageName);
    if (pageName === 'schedule' && value) {
      setScheduleData(value);
    }

    if ((pageName === 'event' || pageName === 'participants') && value) {
      setEventId(value);
    }


    if (pageName === 'eventedit' && value) {
      setEventEditMode(value.mode);
      setCurrentEventId(value.eventId ? value.eventId : null);
    }

    if (pageName === 'participantsedit' && value) {
      setCurrentEventId(value);
    }

    if (pageName === 'voting' && value) {
      setCurrentEventId(value);
    }

    if (pageName === 'fundrising' && value) {
      setCurrentEventId(value);
    }

  }

  return (
      <div style={{ padding: '20px' }}>


        {page === 'register' ? <Register goTo={goTo}/> : null}
        {page === 'login' ? <Login goTo={goTo} /> : null}
        {page === 'profile' ? <Profile goTo={goTo}/> : null}
        {page === 'schedule' ? <WeekSchedule goTo={goTo} className={scheduleData.className} isObserver={scheduleData.isObserver} /> : null}
        {page === 'event' ? <EventView goTo={goTo} eventId={eventId} /> : null}
        {page === 'participants' ? <ParticipantsView goTo={goTo} eventId={eventId} yourRole={yourRole} /> : null}
        {page === 'eventsearch' ? <EventSearch goTo={goTo} className={scheduleData.className} /> : null}
        {page === 'eventedit' ? <EventEdit goTo={goTo} mode={eventEditMode} eventId={currentEventId} /> : null}
        {page === 'participantsedit' ? <ParticipantsEdit goTo={goTo} eventId={currentEventId} /> : null}
        {page === 'voting' ? <VotingPage goTo={goTo} eventId={currentEventId} /> : null}
        {page === 'fundrising' ? <FundrisingPage goTo={goTo} eventId={currentEventId} /> : null}





        <div style={{margin:50 }}><LanguageSwitch /></div>


      </div>
  );
}

export default App;
