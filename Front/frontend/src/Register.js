import React, { useState } from 'react';
import axios from 'axios';

function Register(props) {
    const [formData, setFormData] = useState({
        parent_name: '',
        password: '',
        phone_number: '',
        about_me: '',
        class_field: ''
    });

    function handleChange(event) {
        var name = event.target.name;
        var value = event.target.value;
        setFormData({ ...formData, [name]: value });
    }

    function handleSubmit(event) {
        event.preventDefault();
        axios.post('http://127.0.0.1:8000/register/', formData, {
            headers: { 'Content-Type': 'application/json' },
        })
            .then(function(response) {
                props.goTo('login');
            })
            .catch(function(error) {
                console.error(error);
                alert('Registration failed!');
            });
    }

    return (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', width: '300px' }}>
            <h2>Parent Committee Information System Registration</h2>
            <input name="parent_name" placeholder="Name" onChange={handleChange} />
            <input name="password" type="password" placeholder="Password" onChange={handleChange} />
            <input name="phone_number" placeholder="Phone Number" onChange={handleChange} />
            <input name="about_me" placeholder="Something About You" onChange={handleChange} />
            <input name="class_field" placeholder="Class" onChange={handleChange} />
            <button type="submit">Register</button>
            <button onClick={function(){ props.goTo('login'); }}>Already registered? Login</button>
        </form>
    );
}

export default Register;
