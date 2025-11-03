import React, {useRef, useState} from 'react';
import axios from 'axios';

function Register(props) {
    const passwordConfirmRef = useRef(null);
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
        if (formData.parent_name.length === 0) {
            alert("Please enter your name");
            return;
        }
        if (formData.phone_number.length === 0) {
            alert("Please enter your phone number");
            return;
        }
        if (formData.about_me.length === 0) {
            alert("Please enter brief information about you");
            return;
        }
        if (formData.class_field.length === 0) {
            alert("Please enter your child's class");
            return;
        }
        if (formData.password.length < 8) {
            alert("Password must be at least 8 characters long");
            return;
        }
        if (formData.password !== passwordConfirmRef.current.value) {
            alert("Password and password confirmation are different!");
            return;
        }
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
        <form class="centered_element" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', width: '800px' }}>
            <h1>Parent Committee Information System Registration</h1>
            <input name="parent_name" placeholder="Name" onChange={handleChange} />
            <input name="password" type="password" placeholder="Password" onChange={handleChange} />
            <input name="passwordconfirm" ref={passwordConfirmRef} type="password" placeholder="Confirm Password" />
            <input name="phone_number" placeholder="Phone Number" onChange={handleChange} />
            <input name="about_me" placeholder="Something About You" onChange={handleChange} />
            <input name="class_field" placeholder="Class" onChange={handleChange} />
            <button type="submit">Register</button>
            <button onClick={function(){ props.goTo('login'); }}>Already registered? Login</button>
        </form>
    );
}

export default Register;
