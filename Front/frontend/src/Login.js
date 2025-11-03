import React, { useState } from 'react';
import axios from 'axios';

function Login(props) {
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
                alert('Login failed!');
            });
    }

    return (
        <form onSubmit={handleSubmit} class="centered_element" style={{ display: 'flex', flexDirection: 'column', width: '800px' }}>
            <h1>Parent Committee Information System Login</h1>
            <div style={{ marginBottom: '10px' }}>
                Welcome to the brand-new parent committee management app. Make your school affairs easier!
            </div>
            <input
                placeholder="Username"
                value={username}
                onChange={function(e) { setUsername(e.target.value); }}
            />
            <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={function(e) { setPassword(e.target.value); }}
            />
            <button type="submit">Login</button>
            <button onClick={function(){ props.goTo('register'); }}>Not registered yet? Register</button>
        </form>
    );
}

export default Login;
