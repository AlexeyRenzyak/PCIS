import React, { useState } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';

function Login(props) {
    var tObj = useTranslation();
    var t = tObj.t;

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    function handleSubmit(event) {
        event.preventDefault();
        axios.post('http://127.0.0.1:8000/token/', {
            username: username,
            password: password
        })
            .then(function(response) {
                localStorage.setItem('access', response.data.access);
                localStorage.setItem('refresh', response.data.refresh);
                props.goTo('profile');
            })
            .catch(function(error) {
                console.error(error);
                alert(t('lw'));
            });
    }

    return (
        <form onSubmit={handleSubmit} class="centered_element" style={{ display: 'flex', flexDirection: 'column', width: '800px' }}>
            <h1>{t('pcislogin')}</h1>
            <div style={{ marginBottom: '10px' }}>
                {t('welcome')}
            </div>
            <input
                placeholder={t('username')}
                value={username}
                onChange={function(e) { setUsername(e.target.value); }}
            />
            <input
                type="password"
                placeholder={t('password')}
                value={password}
                onChange={function(e) { setPassword(e.target.value); }}
            />
            <div style={{ display: 'flex', justifyContent: 'center', gap: '30px'}}>
            <button type="submit">{t('login')}</button>
            <button onClick={function(){ props.goTo('register'); }}>{t('nry')}</button>
            </div>

        </form>
    );
}

export default Login;
