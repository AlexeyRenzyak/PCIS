import React, { useState } from 'react';
import Register from './Register';
import Login from './Login';
import Profile from './Profile';

function App() {
  const [page, setPage] = useState('login');

  function goTo(pageName) {
    setPage(pageName);
  }

  return (
      <div style={{ padding: '20px' }}>


        {page === 'register' ? <Register goTo={goTo}/> : null}
        {page === 'login' ? <Login goTo={goTo} /> : null}
        {page === 'profile' ? <Profile goTo={goTo}/> : null}
      </div>
  );
}

export default App;
